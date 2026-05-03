'use client'

import { useState, useCallback, useEffect } from 'react'
import type { Conversation, Message } from '@/lib/types'
import {
  getConversations,
  setConversations,
  getActiveConversationId,
  setActiveConversationId,
} from '@/lib/storage'
import { generateId, generateTitle } from '@/lib/utils'

export function useConversation() {
  const [conversations, setConversationsState] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setConversationsState(getConversations())
    setActiveId(getActiveConversationId())
    setLoaded(true)
  }, [])

  const saveConversations = useCallback((updated: Conversation[]) => {
    setConversationsState(updated)
    setConversations(updated)
  }, [])

  const createConversation = useCallback(
    (userMessage: string) => {
      const now = new Date().toISOString()
      const conv: Conversation = {
        id: generateId(),
        title: generateTitle(userMessage),
        messages: [],
        createdAt: now,
        updatedAt: now,
      }
      const updated = [conv, ...conversations]
      saveConversations(updated)
      setActiveId(conv.id)
      setActiveConversationId(conv.id)
      return conv
    },
    [conversations, saveConversations]
  )

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null

  const addMessage = useCallback(
    (message: Message) => {
      if (!activeId) return
      const now = new Date().toISOString()
      const updated = conversations.map((c) => {
        if (c.id !== activeId) return c
        return {
          ...c,
          messages: [...c.messages, message],
          updatedAt: now,
        }
      })
      saveConversations(updated)
    },
    [activeId, conversations, saveConversations]
  )

  const updateMessage = useCallback(
    (messageId: string, updates: Partial<Message>) => {
      if (!activeId) return
      const updated = conversations.map((c) => {
        if (c.id !== activeId) return c
        return {
          ...c,
          messages: c.messages.map((m) =>
            m.id === messageId ? { ...m, ...updates } : m
          ),
          updatedAt: new Date().toISOString(),
        }
      })
      saveConversations(updated)
    },
    [activeId, conversations, saveConversations]
  )

  const deleteConversation = useCallback(
    (id: string) => {
      const updated = conversations.filter((c) => c.id !== id)
      saveConversations(updated)
      if (activeId === id) {
        setActiveId(null)
        setActiveConversationId(null)
      }
    },
    [activeId, conversations, saveConversations]
  )

  const switchConversation = useCallback((id: string | null) => {
    setActiveId(id)
    setActiveConversationId(id)
  }, [])

  const getCurrentRound = useCallback((): number => {
    if (!activeConversation) return 1
    const rounds = activeConversation.messages.map((m) => m.round)
    return Math.max(0, ...rounds) + 1
  }, [activeConversation])

  return {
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
}
