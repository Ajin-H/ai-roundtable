'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { useConversation } from '@/hooks/useConversation'
import { checkStorageQuota } from '@/lib/storage'
import { formatTime } from '@/lib/utils'

export default function ArchivePage() {
  const router = useRouter()
  const { conversations, deleteConversation, switchConversation } =
    useConversation()
  const [storageInfo, setStorageInfo] = useState<{
    usedBytes: number
    remainingBytes: number
    totalBytes: number
    isLow: boolean
  } | null>(null)

  useEffect(() => {
    checkStorageQuota().then((quota) => {
      if (quota.total === Infinity) {
        setStorageInfo(null)
        return
      }
      setStorageInfo({
        usedBytes: quota.total - quota.remaining,
        remainingBytes: quota.remaining,
        totalBytes: quota.total,
        isLow: quota.isLow,
      })
    })
  }, [])

  function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes}B`
    if (bytes < 1024 * 1024) {
      const kb = bytes / 1024
      return kb < 10 ? `${kb.toFixed(1)}KB` : `${Math.round(kb)}KB`
    }
    const mb = bytes / 1024 / 1024
    return mb < 10 ? `${mb.toFixed(1)}MB` : `${Math.round(mb)}MB`
  }

  const handleOpen = (id: string) => {
    switchConversation(id)
    router.push('/')
  }

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (window.confirm('确定要删除这条对话记录吗？')) {
      deleteConversation(id)
    }
  }

  const sortedConversations = [...conversations].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  )

  return (
    <AppShell>
      <div className="p-8 max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-h1 text-on-surface">历史记录</h1>
              <p className="text-body-md text-on-surface-variant mt-1">
                你的所有圆桌记录
              </p>
            </div>
            {storageInfo && (
              <div
                className={`flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-label-md shrink-0
                  ${storageInfo.isLow
                    ? 'bg-amber-50/80 text-amber-700 border border-amber-200'
                    : 'bg-white/40 text-on-surface-variant border border-outline-variant/30'
                  }`}
              >
                <span className="material-symbols-outlined text-[14px]">
                  {storageInfo.isLow ? 'warning_amber' : 'database'}
                </span>
                <span className="sm:inline">
                  {formatBytes(storageInfo.usedBytes)} / {formatBytes(storageInfo.totalBytes)}
                  {storageInfo.isLow && ' 空间不足'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Conversation list */}
        {sortedConversations.length === 0 ? (
          <div className="glass-card p-12 rounded-2xl text-center">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-3">
              history
            </span>
            <p className="text-body-md text-on-surface-variant">
              还没有对话记录，去「讨论」页面开始一场圆桌吧
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {sortedConversations.map((conv) => {
              const agentCount = new Set(
                conv.messages.filter((m) => m.role === 'agent').map((m) => m.agentId)
              ).size
              const debateRounds = Math.max(
                ...conv.messages.map((m) => m.round),
                0
              )

              return (
                <button
                  key={conv.id}
                  onClick={() => handleOpen(conv.id)}
                  className="glass-card p-6 rounded-xl text-left group hover:border-primary/50 transition-all duration-500"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-h2 text-on-surface group-hover:text-primary transition-colors">
                        {conv.title}
                      </h3>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="font-caption text-on-surface-variant">
                          {formatTime(conv.createdAt)}
                        </span>
                        <span className="text-outline/30">|</span>
                        <span className="font-caption text-on-surface-variant">
                          {agentCount} 个智能体
                        </span>
                        {debateRounds > 0 && (
                          <>
                            <span className="text-outline/30">|</span>
                            <span className="font-caption text-on-surface-variant">
                              {debateRounds} 轮辩论
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleDelete(e, conv.id)}
                      className="p-3 rounded-xl bg-white/60 hover:bg-error-container/20 hover:text-error transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </AppShell>
  )
}
