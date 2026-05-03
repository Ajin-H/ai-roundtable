import type { Provider } from './types'

interface ProviderConfig {
  name: string
  baseURL: string
}

export const PROVIDER_CONFIG: Record<Exclude<Provider, 'tavily'>, ProviderConfig> = {
  deepseek: {
    name: 'DeepSeek',
    baseURL: 'https://api.deepseek.com/v1',
  },
  qianwen: {
    name: '千问',
    baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  },
  openai: {
    name: 'OpenAI',
    baseURL: 'https://api.openai.com/v1',
  },
}

export const PROVIDER_DISPLAY: Record<Provider, string> = {
  deepseek: 'DeepSeek',
  qianwen: '千问',
  openai: 'OpenAI',
  tavily: 'Tavily',
}
