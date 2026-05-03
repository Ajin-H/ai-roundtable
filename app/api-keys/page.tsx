'use client'

import { AppShell } from '@/components/layout/AppShell'
import { ApiKeyForm } from '@/components/api-keys/ApiKeyForm'
import { useApiKeys } from '@/hooks/useApiKeys'

export default function ApiKeysPage() {
  const { keys, updateKey } = useApiKeys()

  const providers = [
    'openai' as const,
    'deepseek' as const,
    'qianwen' as const,
    'tavily' as const,
  ]

  return (
    <AppShell>
      <div className="max-w-4xl w-full mx-auto px-12 py-12 flex flex-col gap-12">
        {/* Header */}
        <section className="flex flex-col gap-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 w-fit">
            <span className="material-symbols-outlined text-primary text-[16px]">security</span>
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest font-label-md">
              安全基础设施
            </span>
          </div>
          <h1 className="font-display text-display text-on-surface">
            API 密钥管理
          </h1>
          <p className="text-on-surface-variant max-w-xl text-body-md leading-relaxed">
            配置你的 API Token，连接各家 AI 供应商与搜索服务。
          </p>
        </section>

        {/* Config cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {providers.map((p) => (
            <ApiKeyForm
              key={p}
              provider={p}
              value={keys[p]}
              onSave={(v) => updateKey(p, v)}
            />
          ))}
        </div>

        {/* Security notice */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
          <div className="md:col-span-3">
            <div className="glass-card p-8 rounded-2xl border-l-4 border-primary bg-gradient-to-r from-primary/5 to-transparent">
              <div className="flex gap-4 items-start">
                <div className="mt-1">
                  <span className="material-symbols-outlined text-primary text-[24px]">encrypted</span>
                </div>
                <div className="flex flex-col gap-2">
                  <h4 className="font-bold text-on-surface uppercase tracking-wider text-sm font-h1">
                    端到端本地存储
                  </h4>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    密钥仅存储在本地浏览器，不会上传到服务器。所有通信在客户端加密后发送到外部 API 端点。
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="relative aspect-video rounded-2xl overflow-hidden glass-card group bg-gradient-to-br from-primary/10 to-secondary-fixed/20">
              <div className="absolute inset-0 bg-gradient-to-t from-white/60 to-transparent" />
              <div className="absolute bottom-4 left-4 flex flex-col">
                <span className="text-[10px] text-primary font-black uppercase tracking-widest">系统可视化</span>
                <span className="text-[8px] text-outline uppercase">核心完整性：100%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
