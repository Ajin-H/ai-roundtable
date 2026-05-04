'use client'

import { useState, useEffect, FormEvent } from 'react'
import type { Agent, Provider } from '@/lib/types'
import { PROVIDER_MODELS } from '@/lib/types'

const PRESET_COLORS = [
  { color: '#3B82F6', icon: 'analytics' },
  { color: '#EF4444', icon: 'gavel' },
  { color: '#8B5CF6', icon: 'auto_awesome' },
  { color: '#10B981', icon: 'biotech' },
  { color: '#F59E0B', icon: 'bolt' },
  { color: '#EC4899', icon: 'favorite' },
  { color: '#6B7280', icon: 'balance' },
]

interface AgentFormProps {
  agent?: Agent | null
  onSave: (data: Omit<Agent, 'id' | 'order'>) => void
  onClose: () => void
}

export function AgentForm({ agent, onSave, onClose }: AgentFormProps) {
  const [name, setName] = useState(agent?.name ?? '')
  const [color, setColor] = useState(agent?.color ?? PRESET_COLORS[0].color)
  const [icon, setIcon] = useState(agent?.icon ?? PRESET_COLORS[0].icon)
  const [description, setDescription] = useState(agent?.description ?? '')
  const [systemPrompt, setSystemPrompt] = useState(agent?.systemPrompt ?? '')
  const [provider, setProvider] = useState<Provider>(agent?.provider ?? 'deepseek')
  const [model, setModel] = useState(agent?.model ?? 'deepseek-v4-flash')
  const [customModel, setCustomModel] = useState(false)

  useEffect(() => {
    if (!customModel && PROVIDER_MODELS[provider]?.length) {
      setModel(PROVIDER_MODELS[provider][0])
    }
  }, [provider, customModel])

  const handleColorSelect = (c: string, icn: string) => {
    setColor(c)
    setIcon(icn)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSave({
      name: name.trim(),
      color,
      icon,
      description: description.trim(),
      systemPrompt: systemPrompt.trim(),
      provider: provider as Agent['provider'],
      model: model.trim(),
      enabled: agent?.enabled ?? true,
    })
    onClose()
  }

  const handleProviderChange = (val: string) => {
    setProvider(val as Provider)
    setCustomModel(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
      <div className="glass-panel rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto mx-4">
        <div className="flex items-center justify-between p-6 border-b border-white/40">
          <h2 className="text-h2 text-on-surface">
            {agent ? '编辑 Agent' : '新建 Agent'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/40 transition-colors"
          >
            <span className="material-symbols-outlined text-on-surface-variant">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          {/* Name */}
          <div>
            <label className="font-label-md text-on-surface-variant mb-1 block">名称</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Agent 名称"
              className="custom-input px-4 py-3 rounded-xl w-full text-body-md"
              required
            />
          </div>

          {/* Color + Icon */}
          <div>
            <label className="font-label-md text-on-surface-variant mb-2 block">
              头像颜色 & 图标
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESET_COLORS.map((pc) => (
                <button
                  key={pc.color}
                  type="button"
                  onClick={() => handleColorSelect(pc.color, pc.icon)}
                  className={`w-8 h-8 rounded-full transition-transform ${
                    color === pc.color ? 'ring-2 ring-offset-2 scale-110' : ''
                  }`}
                  style={{ backgroundColor: pc.color }}
                />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg"
                style={{ backgroundColor: color }}
              >
                <span className="material-symbols-outlined text-white">{icon}</span>
              </div>
              <input
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="图标名（Material Symbol）"
                className="custom-input px-3 py-2 rounded-xl flex-1 text-caption"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="font-label-md text-on-surface-variant mb-1 block">
              角色描述（一句话）
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="从逻辑和数据角度分析问题"
              className="custom-input px-4 py-3 rounded-xl w-full text-body-md"
            />
          </div>

          {/* System Prompt */}
          <div>
            <label className="font-label-md text-on-surface-variant mb-1 block">
              系统提示词
            </label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="你是一个严谨的分析师..."
              rows={4}
              className="custom-input px-4 py-3 rounded-xl w-full text-body-md resize-none"
            />
          </div>

          {/* Provider + Model */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-label-md text-on-surface-variant mb-1 block">
                AI 供应商
              </label>
              <select
                value={provider}
                onChange={(e) => handleProviderChange(e.target.value)}
                className="custom-input px-4 py-3 rounded-xl w-full text-body-md"
              >
                <option value="deepseek">DeepSeek</option>
                <option value="qianwen">千问</option>
                <option value="openai">OpenAI</option>
              </select>
            </div>
            <div>
              <label className="font-label-md text-on-surface-variant mb-1 block">
                模型名称
              </label>
              {customModel ? (
                <input
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="输入模型名..."
                  className="custom-input px-4 py-3 rounded-xl w-full text-body-md"
                  autoFocus
                />
              ) : (
                <select
                  value={model}
                  onChange={(e) => {
                    if (e.target.value === '__custom__') {
                      setCustomModel(true)
                      setModel('')
                    } else {
                      setModel(e.target.value)
                    }
                  }}
                  className="custom-input px-4 py-3 rounded-xl w-full text-body-md"
                >
                  {PROVIDER_MODELS[provider]?.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                  <option value="__custom__">自定义...</option>
                </select>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 rounded-xl bg-white/40 hover:bg-white/60 border border-white/60
                         font-label-md text-on-surface transition-all"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl vibrant-gradient text-on-primary font-bold
                         shadow-lg shadow-primary/20 hover:scale-[0.98] transition-transform"
            >
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
