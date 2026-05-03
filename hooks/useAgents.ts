'use client'

import { useState, useCallback, useEffect } from 'react'
import type { Agent } from '@/lib/types'
import { getAgents, setAgents, initAgentsIfEmpty } from '@/lib/storage'
import { generateId } from '@/lib/utils'

export function useAgents() {
  const [agents, setAgentsState] = useState<Agent[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    initAgentsIfEmpty()
    setAgentsState(getAgents())
    setLoaded(true)
  }, [])

  const save = useCallback((updated: Agent[]) => {
    setAgentsState(updated)
    setAgents(updated)
  }, [])

  const createAgent = useCallback(
    (agent: Omit<Agent, 'id' | 'order'>) => {
      const updated = [
        ...agents,
        { ...agent, id: generateId(), order: agents.length },
      ]
      save(updated)
      return updated
    },
    [agents, save]
  )

  const updateAgent = useCallback(
    (id: string, data: Partial<Agent>) => {
      const updated = agents.map((a) =>
        a.id === id ? { ...a, ...data } : a
      )
      save(updated)
    },
    [agents, save]
  )

  const deleteAgent = useCallback(
    (id: string) => {
      const updated = agents
        .filter((a) => a.id !== id)
        .map((a, i) => ({ ...a, order: i }))
      save(updated)
    },
    [agents, save]
  )

  const reorderAgents = useCallback(
    (reordered: Agent[]) => {
      const updated = reordered.map((a, i) => ({ ...a, order: i }))
      save(updated)
    },
    [save]
  )

  const toggleAgent = useCallback(
    (id: string) => {
      const agent = agents.find((a) => a.id === id)
      if (agent) updateAgent(id, { enabled: !agent.enabled })
    },
    [agents, updateAgent]
  )

  const getEnabledAgents = useCallback(() => {
    return agents.filter((a) => a.enabled).sort((a, b) => a.order - b.order)
  }, [agents])

  return {
    agents,
    loaded,
    createAgent,
    updateAgent,
    deleteAgent,
    reorderAgents,
    toggleAgent,
    getEnabledAgents,
  }
}
