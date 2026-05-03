'use client'

import { useState } from 'react'
import type { Provider } from '@/lib/types'
import { PROVIDER_DISPLAY } from '@/lib/providers'
import { obscureKey } from '@/lib/utils'

interface ApiKeyFormProps {
  provider: Exclude<Provider, 'tavily'> | 'tavily'
  value: string
  onSave: (value: string) => void
}

const providerIcons: Record<string, string> = {
  deepseek: 'psychology',
  qianwen: 'psychology',
  openai: 'hub',
  tavily: 'travel_explore',
}

export function ApiKeyForm({ provider, value, onSave }: ApiKeyFormProps) {
  const [input, setInput] = useState(value)
  const [saved, setSaved] = useState(false)
  const [testing, setTesting] = useState<'idle' | 'loading' | 'success' | 'fail'>('idle')
  const [testMsg, setTestMsg] = useState('')

  const isActive = value.length > 0

  const handleSave = () => {
    onSave(input.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleTest = async () => {
    const key = input.trim()
    if (!key) return

    setTesting('loading')
    setTestMsg('')

    try {
      const res = await fetch('/api/test-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, apiKey: key }),
      })
      const data = await res.json()
      if (data.ok) {
        setTesting('success')
        setTestMsg('连接成功')
      } else {
        setTesting('fail')
        setTestMsg(data.error || '连接失败')
      }
    } catch {
      setTesting('fail')
      setTestMsg('网络错误')
    }

    setTimeout(() => {
      setTesting('idle')
      setTestMsg('')
    }, 4000)
  }

  return (
    <div className="glass-card p-6 rounded-2xl flex flex-col gap-6 relative overflow-hidden group">
      {/* Top gradient line on hover */}
      <div className="absolute top-0 left-0 h-1 w-full vibrant-gradient opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/10 group-hover:border-primary/30 transition-colors">
            <span className="material-symbols-outlined text-primary">{providerIcons[provider]}</span>
          </div>
          <h3 className="font-bold text-lg text-on-surface">
            {PROVIDER_DISPLAY[provider]}
          </h3>
        </div>
        <span
          className={`text-[10px] font-bold px-2 py-1 rounded-lg uppercase border ${
            isActive
              ? 'bg-green-500/10 text-green-600 border-green-200'
              : 'bg-outline/10 text-outline border-outline/20'
          }`}
        >
          {isActive ? '已启用' : '未设置'}
        </span>
      </div>

      {/* Input section */}
      <div className="flex flex-col gap-2">
        <label className="text-[10px] text-outline uppercase tracking-widest font-bold">
          {provider === 'openai' ? 'API 访问令牌' : provider === 'tavily' ? '搜索 API 密钥' : '秘密令牌'}
        </label>
        <div className="flex flex-col gap-3">
          <input
            type="password"
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              setTesting('idle')
              setTestMsg('')
            }}
            placeholder={
              provider === 'openai'
                ? 'sk-...'
                : provider === 'deepseek'
                ? 'sk-...'
                : provider === 'qianwen'
                ? 'sk-...'
                : 'tvly-...'
            }
            className="custom-input w-full px-4 py-3 rounded-xl text-sm font-mono text-on-surface-variant"
          />
          {isActive && (
            <div className="px-3 py-2 rounded-lg bg-surface-container-low font-mono text-xs text-on-surface-variant">
              {obscureKey(value)}
            </div>
          )}

          {/* Buttons row */}
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={!input.trim()}
              className="flex-1 vibrant-gradient text-white font-bold py-2 rounded-xl
                         hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98] transition-all
                         text-sm uppercase tracking-widest font-label-md
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saved ? '已保存 ✓' : '保存密钥'}
            </button>
            <button
              onClick={handleTest}
              disabled={!input.trim() || testing === 'loading'}
              className="px-4 py-2 rounded-xl bg-white/60 hover:bg-white/80 border border-outline-variant/30
                         transition-all text-sm font-label-md disabled:opacity-50 disabled:cursor-not-allowed
                         active:scale-[0.98] flex items-center gap-1.5"
            >
              {testing === 'loading' ? (
                <>
                  <span className="material-symbols-outlined text-sm animate-spin">refresh</span>
                  测试中
                </>
              ) : testing === 'success' ? (
                <>
                  <span className="material-symbols-outlined text-sm text-green-600">check_circle</span>
                  <span className="text-green-600">成功</span>
                </>
              ) : testing === 'fail' ? (
                <>
                  <span className="material-symbols-outlined text-sm text-error">error</span>
                  <span className="text-error">失败</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">network_check</span>
                  测试连接
                </>
              )}
            </button>
          </div>

          {/* Test result message */}
          {testMsg && (
            <p
              className={`text-xs text-center ${
                testing === 'success' ? 'text-green-600' : 'text-error'
              }`}
            >
              {testMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
