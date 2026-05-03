'use client'

import type { Message } from '@/lib/types'
import { formatTime } from '@/lib/utils'

interface UserMessageProps {
  message: Message
}

export function UserMessage({ message }: UserMessageProps) {
  return (
    <div className="flex flex-col items-end gap-2 animate-fadeInUp">
      <div className="glass-panel p-4 rounded-2xl rounded-tr-none max-w-[80%] bg-white/60">
        <p className="text-body-md leading-relaxed text-on-surface whitespace-pre-wrap">
          {message.content}
        </p>
      </div>
      <span className="font-caption text-on-surface-variant">
        {formatTime(message.createdAt)}
      </span>
    </div>
  )
}
