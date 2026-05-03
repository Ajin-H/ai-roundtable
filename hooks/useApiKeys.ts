'use client'

import { useState, useCallback, useEffect } from 'react'
import type { ApiKeys, Provider } from '@/lib/types'
import { getApiKeys, setApiKeys } from '@/lib/storage'

function obfuscate(str: string): string {
  if (typeof window === 'undefined') return str
  return btoa(str)
}

function deobfuscate(str: string): string {
  if (typeof window === 'undefined') return str
  try {
    return atob(str)
  } catch {
    return str
  }
}

export function useApiKeys() {
  const [keys, setKeysState] = useState<ApiKeys>({
    deepseek: '',
    qianwen: '',
    openai: '',
    tavily: '',
  })

  useEffect(() => {
    const stored = getApiKeys()
    setKeysState({
      deepseek: deobfuscate(stored.deepseek),
      qianwen: deobfuscate(stored.qianwen),
      openai: deobfuscate(stored.openai),
      tavily: deobfuscate(stored.tavily),
    })
  }, [])

  const updateKey = useCallback(
    (provider: Provider, value: string) => {
      const updated = { ...keys, [provider]: value }
      setKeysState(updated)
      const toStore = {
        deepseek: obfuscate(updated.deepseek),
        qianwen: obfuscate(updated.qianwen),
        openai: obfuscate(updated.openai),
        tavily: obfuscate(updated.tavily),
      }
      setApiKeys(toStore)
    },
    [keys]
  )

  const hasKey = useCallback(
    (provider: Exclude<Provider, 'tavily'>): boolean => {
      return keys[provider].length > 0
    },
    [keys]
  )

  return { keys, updateKey, hasKey }
}
