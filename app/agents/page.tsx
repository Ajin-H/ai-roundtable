'use client'

import { useState } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { AgentList } from '@/components/agents/AgentList'
import { AgentForm } from '@/components/agents/AgentForm'
import { useAgents } from '@/hooks/useAgents'
import type { Agent } from '@/lib/types'

export default function AgentsPage() {
  const {
    agents,
    createAgent,
    updateAgent,
    deleteAgent,
    reorderAgents,
    toggleAgent,
  } = useAgents()

  const [showForm, setShowForm] = useState(false)
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null)

  const handleEdit = (agent: Agent) => {
    setEditingAgent(agent)
    setShowForm(true)
  }

  const handleNew = () => {
    setEditingAgent(null)
    setShowForm(true)
  }

  const handleSave = (data: Omit<Agent, 'id' | 'order'>) => {
    if (editingAgent) {
      updateAgent(editingAgent.id, data)
    } else {
      createAgent(data)
    }
  }

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这个智能体吗？')) {
      deleteAgent(id)
    }
  }

  const sortedAgents = [...agents].sort((a, b) => a.order - b.order)
  const activeCount = agents.filter((a) => a.enabled).length

  return (
    <AppShell>
      <div className="p-12 max-w-[1200px] mx-auto w-full">
        {/* Header */}
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="font-display text-display text-on-surface mb-2">
              智能体管理
            </h1>
            <p className="text-on-surface-variant font-body-md max-w-lg">
              编排你的智能集合，配置专注于不同分析视角的智能体。
            </p>
          </div>
          <button
            onClick={handleNew}
            className="bg-primary text-on-primary font-label-md text-sm uppercase tracking-widest px-6 py-4 rounded-xl
                       flex items-center gap-3 hover:shadow-xl hover:shadow-primary/30 transition-all active:scale-[0.98] shadow-lg shadow-primary/20"
          >
            <span className="material-symbols-outlined">add_circle</span>
            新建智能体
          </button>
        </div>

        {/* Hero banner */}
        <div className="mb-12 rounded-2xl overflow-hidden glass-card h-48 relative bg-gradient-to-br from-primary/5 to-secondary-fixed/20">
          <div className="absolute inset-0 bg-gradient-to-t from-white/60 via-white/10 to-transparent" />
          <div className="absolute bottom-6 left-8">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-secondary-container animate-pulse shadow-sm shadow-secondary-container" />
              <span className="font-caption text-secondary font-bold tracking-widest">系统在线</span>
            </div>
            <p className="text-on-surface font-h1">
              活跃编队：{String(activeCount).padStart(2, '0')} 个
            </p>
          </div>
        </div>

        {/* Agent list */}
        {sortedAgents.length === 0 ? (
          <div className="glass-card p-12 rounded-2xl text-center">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-3">smart_toy</span>
            <p className="text-body-md text-on-surface-variant">
              尚未配置智能体，点击「新建智能体」开始创建。
            </p>
          </div>
        ) : (
          <AgentList
            agents={sortedAgents}
            onReorder={reorderAgents}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggle={toggleAgent}
          />
        )}

        {/* Footer stats */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-xl">
            <span className="text-xs font-bold text-outline uppercase tracking-widest block mb-4">神经负载</span>
            <div className="w-full bg-surface-container-highest h-1.5 rounded-full mb-2 overflow-hidden">
              <div className="bg-primary h-full rounded-full" style={{ width: `${Math.min(activeCount * 25, 100)}%` }} />
            </div>
            <div className="flex justify-between text-[10px] font-label-md text-on-surface-variant">
              <span>已优化</span>
              <span>{activeCount * 25}% 容量</span>
            </div>
          </div>
          <div className="glass-card p-6 rounded-xl">
            <span className="text-xs font-bold text-outline uppercase tracking-widest block mb-2">活跃智能体</span>
            <div className="text-2xl font-h1 text-on-surface">
              {activeCount}
              <span className="text-xs text-secondary-container font-bold ml-1">/ {agents.length}</span>
            </div>
          </div>
          <div className="glass-card p-6 rounded-xl">
            <span className="text-xs font-bold text-outline uppercase tracking-widest block mb-2">系统状态</span>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-on-surface font-bold font-h2 text-sm">运行中</span>
            </div>
          </div>
        </div>

        {/* Form modal */}
        {showForm && (
          <AgentForm
            agent={editingAgent}
            onSave={handleSave}
            onClose={() => {
              setShowForm(false)
              setEditingAgent(null)
            }}
          />
        )}
      </div>
    </AppShell>
  )
}
