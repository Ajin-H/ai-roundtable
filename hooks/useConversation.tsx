'use client'

import { useState, useCallback, useEffect, useRef, createContext, useContext } from 'react'
import type { Conversation, Message } from '@/lib/types'
import {
  getConversations,
  setConversations,
  getActiveConversationId,
  setActiveConversationId,
} from '@/lib/storage'
import { generateId, generateTitle } from '@/lib/utils'

interface ConversationContextValue {
  conversations: Conversation[]
  activeConversation: Conversation | null
  activeId: string | null
  loaded: boolean
  createConversation: (userMessage: string) => Conversation
  addMessage: (message: Message) => void
  updateMessage: (messageId: string, updates: Partial<Message>) => void
  deleteConversation: (id: string) => void
  switchConversation: (id: string | null) => void
  getCurrentRound: () => number
}

const ConversationContext = createContext<ConversationContextValue | null>(null)

export function ConversationProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversationsState] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)
  const activeIdRef = useRef(activeId)
  activeIdRef.current = activeId
  const conversationsRef = useRef(conversations)
  conversationsRef.current = conversations

  useEffect(() => {
    setConversationsState(getConversations())
    setActiveId(getActiveConversationId())
    setLoaded(true)
  }, [])

  const saveConversations = useCallback((updated: Conversation[]) => {
    setConversationsState(updated)
    setConversations(updated)
  }, [])

  const createConversation = useCallback((userMessage: string) => {
    const now = new Date().toISOString()
    const conv: Conversation = {
      id: generateId(),
      title: generateTitle(userMessage),
      messages: [],
      createdAt: now,
      updatedAt: now,
    }
    activeIdRef.current = conv.id
    setConversationsState((prev) => {
      const updated = [conv, ...prev]
      setConversations(updated)
      return updated
    })
    setActiveId(conv.id)
    setActiveConversationId(conv.id)
    return conv
  }, [])

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null

  const addMessage = useCallback((message: Message) => {
    const id = activeIdRef.current
    if (!id) return
    setConversationsState((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== id) return c
        return {
          ...c,
          messages: [...c.messages, message],
          updatedAt: new Date().toISOString(),
        }
      })
      setConversations(updated)
      return updated
    })
  }, [])

  const updateMessage = useCallback((messageId: string, updates: Partial<Message>) => {
    const id = activeIdRef.current
    if (!id) return
    setConversationsState((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== id) return c
        return {
          ...c,
          messages: c.messages.map((m) =>
            m.id === messageId ? { ...m, ...updates } : m
          ),
          updatedAt: new Date().toISOString(),
        }
      })
      setConversations(updated)
      return updated
    })
  }, [])

  const deleteConversation = useCallback((id: string) => {
    if (activeIdRef.current === id) {
      activeIdRef.current = null
      setActiveId(null)
      setActiveConversationId(null)
    }
    setConversationsState((prev) => {
      const updated = prev.filter((c) => c.id !== id)
      setConversations(updated)
      return updated
    })
  }, [])

  const switchConversation = useCallback((id: string | null) => {
    activeIdRef.current = id
    setActiveId(id)
    setActiveConversationId(id)
  }, [])

  const getCurrentRound = useCallback((): number => {
    const conv = conversationsRef.current.find((c) => c.id === activeIdRef.current)
    if (!conv) return 1
    const rounds = conv.messages.map((m) => m.round)
    return Math.max(0, ...rounds) + 1
  }, [])

  const value: ConversationContextValue = {
    conversations,
    activeConversation,
    activeId,
    loaded,
    createConversation,
    addMessage,
    updateMessage,
    deleteConversation,
    switchConversation,
    getCurrentRound,
  }

  return (
    <ConversationContext.Provider value={value}>
      {children}
    </ConversationContext.Provider>
  )
}

export function useConversation(): ConversationContextValue {
  const ctx = useContext(ConversationContext)
  if (!ctx) {
    throw new Error('useConversation must be used within <ConversationProvider>')
  }
  return ctx
}
