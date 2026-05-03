'use client'

import type { Message } from '@/lib/types'
import { formatTime } from '@/lib/utils'
import { SearchIndicator } from './SearchIndicator'

interface AgentMessageProps {
  message: Message
  isStreaming?: boolean
  onRetry?: () => void
}

export function AgentMessage({
  message,
  isStreaming,
  onRetry,
}: AgentMessageProps) {
  const agentColor = message.agentColor || '#6b38d4'
  const showRetry = !isStreaming && onRetry && message.content.includes('[输出中断')

  return (
    <div
      className="flex flex-col gap-3 animate-fadeInUp"
      style={{ borderLeft: `4px solid ${agentColor}`, paddingLeft: '1.5rem' }}
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg"
          style={{
            background: agentColor,
            boxShadow: `0 4px 12px ${agentColor}4d`,
          }}
        >
          <span className="material-symbols-outlined text-white text-sm">
            {message.agentName === '查理·芒格' || message.agentName === '理性分析师'
              ? 'account_balance'
              : message.agentName === '阿尔弗雷德·阿德勒' || message.agentName === '魔鬼代言人'
              ? 'psychology'
              : message.agentName === '安德烈·卡帕西' || message.agentName === '创意思考者'
              ? 'model_training'
              : 'smart_toy'}
          </span>
        </div>
        <div className="flex items-center">
          <span
            className="font-label-md font-bold"
            style={{ color: agentColor }}
          >
            {message.agentName}
          </span>
        </div>
      </div>

      {/* Search indicator */}
      {message.searchQuery && (
        <SearchIndicator query={message.searchQuery} />
      )}

      {/* Bubble */}
      <div
        className="glass-panel p-6 rounded-2xl"
        style={{
          background: `${agentColor}08`,
          borderColor: `${agentColor}20`,
        }}
      >
        <p className="text-body-md leading-relaxed text-on-surface whitespace-pre-wrap">
          {message.content}
          {isStreaming && (
            <span className="inline-block w-[2px] h-[1em] bg-primary animate-pulse ml-1 align-middle" />
          )}
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-center gap-3">
        {!isStreaming && (
          <span className="font-caption text-on-surface-variant">
            {formatTime(message.createdAt)}
          </span>
        )}
        {showRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-1 px-3 py-1 rounded-full bg-white/40 hover:bg-white/60
                       border border-white/60 text-caption text-on-surface transition-all"
          >
            <span className="material-symbols-outlined text-sm">refresh</span>
            重试
          </button>
        )}
      </div>
    </div>
  )
}
