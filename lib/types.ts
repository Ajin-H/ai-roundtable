export interface Agent {
  id: string
  name: string
  color: string
  icon: string
  description: string
  systemPrompt: string
  provider: 'deepseek' | 'qianwen' | 'openai'
  model: string
  enabled: boolean
  order: number
}

export interface Message {
  id: string
  role: 'user' | 'agent'
  agentId?: string
  agentName?: string
  agentColor?: string
  agentIcon?: string
  content: string
  round: number
  roundType: 'initial' | 'debate'
  searchQuery?: string
  createdAt: string
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: string
  updatedAt: string
}

export interface ApiKeys {
  deepseek: string
  qianwen: string
  openai: string
  tavily: string
}

export type Provider = keyof ApiKeys

export const PROVIDER_MODELS: Record<Provider, string[]> = {
  deepseek: ['deepseek-v4-flash', 'deepseek-v4-pro'],
  qianwen: ['qwen-turbo', 'qwen-plus', 'qwen-max', 'qwen-long'],
  openai: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo'],
  tavily: [],
}
