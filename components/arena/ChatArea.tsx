'use client'

import { useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import type { Agent, Message } from '@/lib/types'
import { useConversation } from '@/hooks/useConversation'
import { useAgents } from '@/hooks/useAgents'
import { useApiKeys } from '@/hooks/useApiKeys'
import { MessageList } from './MessageList'
import { DebateControls } from './DebateControls'
import { InputBar } from './InputBar'
import { generateId } from '@/lib/utils'

export function ChatArea() {
  const router = useRouter()
  const {
    activeConversation,
    loaded: convLoaded,
    createConversation,
    addMessage,
    updateMessage,
  } = useConversation()

  const { agents, loaded: agentsLoaded, getEnabledAgents } = useAgents()
  const { keys } = useApiKeys()

  const [streamingAgentId, setStreamingAgentId] = useState<string | null>(null)
  const [phase, setPhase] = useState<'idle' | 'streaming' | 'waiting-debate' | 'reply'>('idle')
  const [currentRound, setCurrentRound] = useState(1)
  const abortRef = useRef<AbortController | null>(null)

  const messages = activeConversation?.messages ?? []
  const enabledAgents = getEnabledAgents()
  const hasAgents = enabledAgents.length > 0

  const buildSystemPrompt = useCallback(
    (agent: Agent, roundType: 'initial' | 'debate') => {
      const others = enabledAgents
        .filter((a) => a.id !== agent.id)
        .map((a) => `- ${a.name}：${a.description}`)
        .join('\n')

      const roundInstruction =
        roundType === 'initial'
          ? '这是话题的第一轮发言，请基于用户的提问，从你的角色视角给出独立观点。无需回应其他参与者（他们尚未发言或还未涉及此点）。'
          : '这是辩论轮，请仔细阅读前面所有参与者的发言，针对你认可或不认可的观点进行**反驳、补充或追问**，避免重复表态。如需直接对话某人，使用 `@名字`。'

      return `你是「${agent.name}」，参与一场多人 AI 圆桌讨论。
你的角色定位：${agent.description}

【在场的其他参与者】
${others || '无'}

【发言规则】
1. 当前轮次：${roundInstruction}
2. 你可以在发言中通过 \`@对方名字\` 的格式直接回应某位参与者。
3. 必要时可以调用搜索工具获取实时信息（见下方工具说明）。
4. 始终用中文回复，语气符合你的角色定位。
5. 控制每次发言长度在 200 字以内，避免冗长。

【你的具体角色指令】
${agent.systemPrompt}`
    },
    [enabledAgents]
  )

  const buildMessagesForApi = useCallback(
    (agent: Agent, roundType: 'initial' | 'debate', messageList: Message[]) => {
      const system = buildSystemPrompt(agent, roundType)

      const history: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
        { role: 'system', content: system },
      ]

      for (const msg of messageList) {
        if (msg.role === 'user') {
          history.push({ role: 'user', content: msg.content })
        } else if (msg.role === 'agent' && msg.content) {
          history.push({
            role: 'assistant',
            content: `[${msg.agentName}] ${msg.content}`,
          })
        }
      }

      return history
    },
    [buildSystemPrompt]
  )

  const streamAgentResponse = useCallback(
    async (
      agent: Agent,
      messageId: string,
      roundType: 'initial' | 'debate',
      contextMessages: Message[]
    ): Promise<string> => {
      const apiKey = keys[agent.provider]
      if (!apiKey) {
        updateMessage(messageId, {
          content: `⚠ 未配置 ${agent.provider} 的 API 密钥，请前往设置填写`,
        })
        return ''
      }

      const messagesForApi = buildMessagesForApi(agent, roundType, contextMessages)
      abortRef.current = new AbortController()

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: messagesForApi,
            provider: agent.provider,
            model: agent.model,
            apiKey,
            enableSearch: true,
            tavilyKey: keys.tavily || undefined,
          }),
          signal: abortRef.current.signal,
        })

        if (!res.ok) {
          let errorMsg = '请求失败，请检查网络'
          if (res.status === 401 || res.status === 403) errorMsg = 'API 密钥无效，请检查设置'
          else if (res.status === 429) errorMsg = '请求过于频繁，请稍后重试'
          updateMessage(messageId, { content: errorMsg })
          return errorMsg
        }

        const reader = res.body?.getReader()
        if (!reader) {
          updateMessage(messageId, { content: '请求失败，请检查网络' })
          return '请求失败，请检查网络'
        }

        const decoder = new TextDecoder()
        let fullContent = ''
        let capturedSearch = false

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n')

          for (const line of lines) {
            if (line.startsWith('0:')) {
              const text = line.slice(2)
              try {
                const parsed = JSON.parse(text)
                fullContent += parsed
              } catch {
                fullContent += text
              }
            } else if (line.startsWith('1:') && !capturedSearch) {
              capturedSearch = true
              try {
                const query = JSON.parse(line.slice(2))
                updateMessage(messageId, { searchQuery: query })
              } catch {
                // ignore parse error for search query
              }
            }
          }

          updateMessage(messageId, { content: fullContent })
        }
        return fullContent
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          const partial = contextMessages.find(m => m.id === messageId)?.content || ''
          updateMessage(messageId, { content: partial + '\n\n[输出中断，请重试]' })
          return partial
        }
        updateMessage(messageId, { content: '请求失败，请检查网络' })
        return '请求失败，请检查网络'
      }
    },
    [keys, buildMessagesForApi, updateMessage]
  )

  const runAllAgents = useCallback(
    async (roundType: 'initial' | 'debate', userMsg?: Message) => {
      setPhase('streaming')
      // Start with rendered messages + the just-added user message (not yet rendered)
      let messageList = [...messages]
      if (userMsg) {
        messageList = [...messageList, userMsg]
      }

      for (const agent of enabledAgents) {
        setStreamingAgentId(agent.id)

        const msgId = generateId()
        const placeholder: Message = {
          id: msgId,
          role: 'agent',
          agentId: agent.id,
          agentName: agent.name,
          agentColor: agent.color,
          agentIcon: agent.icon,
          content: '',
          round: currentRound,
          roundType,
          createdAt: new Date().toISOString(),
        }
        addMessage(placeholder)
        messageList = [...messageList, placeholder]

        const finalContent = await streamAgentResponse(agent, msgId, roundType, messageList)
        messageList = messageList.map((m) =>
          m.id === msgId ? { ...m, content: finalContent } : m
        )
        setStreamingAgentId(null)
      }

      setPhase('waiting-debate')
      setCurrentRound((r) => r + 1)
    },
    [enabledAgents, currentRound, addMessage, streamAgentResponse, messages]
  )

  const handleSend = useCallback(
    async (text: string) => {
      if (!hasAgents) return

      if (!activeConversation) {
        createConversation(text)
      }

      const userMsg: Message = {
        id: generateId(),
        role: 'user',
        content: text,
        round: 1,
        roundType: 'initial',
        createdAt: new Date().toISOString(),
      }
      addMessage(userMsg)
      setCurrentRound(2)

      await runAllAgents('initial', userMsg)
    },
    [hasAgents, activeConversation, createConversation, addMessage, runAllAgents]
  )

  const handleDebate = useCallback(async () => {
    await runAllAgents('debate')
  }, [runAllAgents])

  const handleReply = useCallback(() => {
    setPhase('reply')
  }, [])

  const handleUserReply = useCallback(
    async (text: string) => {
      const userMsg: Message = {
        id: generateId(),
        role: 'user',
        content: text,
        round: currentRound,
        roundType: 'debate',
        createdAt: new Date().toISOString(),
      }
      addMessage(userMsg)
      await runAllAgents('debate', userMsg)
      setPhase('waiting-debate')
    },
    [addMessage, currentRound, runAllAgents]
  )

  const handleRetry = useCallback(
    (messageId: string) => {
      const msg = messages.find((m) => m.id === messageId)
      if (!msg) return
      const agent = agents.find((a) => a.id === msg.agentId)
      if (!agent) return

      const msgIndex = messages.findIndex((m) => m.id === messageId)
      const contextMessages = messages.slice(0, msgIndex)

      const roundType = msg.roundType
      const rerun = async () => {
        setStreamingAgentId(agent.id)
        await streamAgentResponse(agent, messageId, roundType, contextMessages)
        setStreamingAgentId(null)
      }
      rerun()
    },
    [messages, agents, streamAgentResponse]
  )

  if (!convLoaded || !agentsLoaded) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-on-surface-variant">loading...</div>
      </div>
    )
  }

  const isStreaming = phase === 'streaming'
  const showControls = phase === 'waiting-debate' && !isStreaming && messages.length > 0
  const noKeysSet = !keys.deepseek && !keys.qianwen && !keys.openai

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* First-time banner */}
      {noKeysSet && hasAgents && (
        <div className="px-8 pt-4">
          <div className="max-w-5xl mx-auto">
            <button
              onClick={() => router.push('/api-keys')}
              className="w-full glass-card px-4 py-3 rounded-xl flex items-center gap-2 text-left
                         hover:bg-white/80 transition-all group"
            >
              <span className="material-symbols-outlined text-primary text-sm">info</span>
              <span className="text-sm text-on-surface flex-1">
                已为你预置 3 个智能体，请前往{' '}
                <span className="text-primary font-bold underline underline-offset-2">API 密钥</span>
                {' '}填写 Key 后开始对话 →
              </span>
              <span className="material-symbols-outlined text-on-surface-variant text-sm
                              group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        <div className="max-w-5xl mx-auto">
          <MessageList
            messages={messages}
            streamingMessageId={streamingAgentId}
            onRetry={handleRetry}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="px-8 pb-4">
        <div className="max-w-5xl mx-auto">
          {showControls && (
            <DebateControls
              onDebate={handleDebate}
              onReply={handleReply}
              disabled={isStreaming}
            />
          )}

          {!hasAgents && !isStreaming && (
            <p className="text-caption text-on-surface-variant text-center mb-2">
              请先在「智能体」页面中启用至少一个智能体
            </p>
          )}

          <InputBar
            onSend={phase === 'reply' ? handleUserReply : handleSend}
            disabled={isStreaming}
            placeholder={
              isStreaming
                ? 'Agent 发言中...'
                : phase === 'reply'
                ? '输入你的回复...'
                : '直接输入，开启圆桌...'
            }
          />
        </div>
      </div>
    </div>
  )
}
