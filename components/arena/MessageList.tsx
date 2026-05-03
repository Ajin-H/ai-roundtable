'use client'

import { useRef, useEffect } from 'react'
import type { Message } from '@/lib/types'
import { UserMessage } from './UserMessage'
import { AgentMessage } from './AgentMessage'

interface MessageListProps {
  messages: Message[]
  streamingMessageId?: string | null
  onRetry?: (messageId: string) => void
}

export function MessageList({
  messages,
  streamingMessageId,
  onRetry,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-4">
            forum
          </span>
          <p className="text-body-lg text-on-surface-variant/50">
            输入话题，开启圆桌讨论
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {messages.map((msg) =>
        msg.role === 'user' ? (
          <UserMessage key={msg.id} message={msg} />
        ) : (
          <AgentMessage
            key={msg.id}
            message={msg}
            isStreaming={msg.id === streamingMessageId}
            onRetry={onRetry ? () => onRetry(msg.id) : undefined}
          />
        )
      )}
      <div ref={bottomRef} />
    </div>
  )
}
