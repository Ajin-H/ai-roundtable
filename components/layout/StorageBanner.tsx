'use client'

import { useEffect, useState, useCallback } from 'react'
import { checkStorageQuota, STORAGE_ERROR_EVENT } from '@/lib/storage'
import { useToast } from '@/hooks/useToast'
import Link from 'next/link'

export function StorageBanner() {
  const [isLow, setIsLow] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [remainingBytes, setRemainingBytes] = useState(0)
  const { showToast } = useToast()

  function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes}B`
    if (bytes < 1024 * 1024) {
      const kb = bytes / 1024
      return kb < 10 ? `${kb.toFixed(1)}KB` : `${Math.round(kb)}KB`
    }
    const mb = bytes / 1024 / 1024
    return mb < 10 ? `${mb.toFixed(1)}MB` : `${Math.round(mb)}MB`
  }

  const check = useCallback(async () => {
    const quota = await checkStorageQuota()
    setIsLow(quota.isLow)
    setRemainingBytes(quota.remaining)
  }, [])

  useEffect(() => {
    check()
    const interval = setInterval(check, 30000)
    return () => clearInterval(interval)
  }, [check])

  // Listen for storage write failures and show toast
  useEffect(() => {
    const handler = (e: Event) => {
      const key = (e as CustomEvent).detail
      const keyName = key === 'roundtable_conversations' ? '对话'
        : key === 'roundtable_agents' ? '智能体配置'
        : key === 'roundtable_api_keys' ? 'API Key'
        : '数据'
      showToast(`${keyName} 保存失败，本地存储空间可能已满`, 'error')
    }
    window.addEventListener(STORAGE_ERROR_EVENT, handler)
    return () => window.removeEventListener(STORAGE_ERROR_EVENT, handler)
  }, [showToast])

  if (!isLow || dismissed) return null

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 max-w-md w-[calc(100%-3rem)]">
      <div className="glass-card px-4 py-3 rounded-xl flex items-center gap-2">
        <span className="material-symbols-outlined text-amber-600 text-sm">storage</span>
        <span className="text-sm text-on-surface flex-1">
          本地存储空间不足（剩余 {formatBytes(remainingBytes)}），
          <Link
            href="/archive"
            className="text-primary font-bold underline underline-offset-2"
            onClick={() => setDismissed(true)}
          >
            删除旧对话
          </Link>
          {' '}以释放空间
        </span>
        <button
          onClick={() => setDismissed(true)}
          className="text-on-surface-variant hover:text-on-surface transition-colors"
        >
          <span className="material-symbols-outlined text-sm">close</span>
        </button>
      </div>
    </div>
  )
}
