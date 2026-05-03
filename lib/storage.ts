import type { Agent, ApiKeys, Conversation } from './types'
import { generateId } from './utils'
import { DEFAULT_AGENTS } from './defaultAgents'

const KEYS = {
  agents: 'roundtable_agents',
  conversations: 'roundtable_conversations',
  apiKeys: 'roundtable_api_keys',
  activeConversation: 'roundtable_active_conversation',
} as const

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error(`Failed to save ${key}:`, e)
  }
}

export function getAgents(): Agent[] {
  return getItem<Agent[]>(KEYS.agents, [])
}

export function setAgents(agents: Agent[]): void {
  setItem(KEYS.agents, agents)
}

export function initAgentsIfEmpty(): void {
  const agents = getAgents()
  if (agents.length === 0) {
    const defaults: Agent[] = DEFAULT_AGENTS.map((preset, i) => ({
      ...preset,
      id: generateId(),
      order: i,
    }))
    setAgents(defaults)
  }
}

export function getConversations(): Conversation[] {
  return getItem<Conversation[]>(KEYS.conversations, [])
}

export function setConversations(conversations: Conversation[]): void {
  setItem(KEYS.conversations, conversations)
}

export function getActiveConversationId(): string | null {
  return getItem<string | null>(KEYS.activeConversation, null)
}

export function setActiveConversationId(id: string | null): void {
  setItem(KEYS.activeConversation, id)
}

export function getApiKeys(): ApiKeys {
  const raw = getItem<Record<string, string>>(KEYS.apiKeys, {})
  return {
    deepseek: raw.deepseek || '',
    qianwen: raw.qianwen || '',
    openai: raw.openai || '',
    tavily: raw.tavily || '',
  }
}

export function setApiKeys(keys: ApiKeys): void {
  setItem(KEYS.apiKeys, keys)
}
