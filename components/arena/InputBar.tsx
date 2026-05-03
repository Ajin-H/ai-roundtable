'use client'

import { useState, useRef, FormEvent } from 'react'

interface InputBarProps {
  onSend: (message: string) => void
  disabled?: boolean
  placeholder?: string
}

export function InputBar({ onSend, disabled, placeholder }: InputBarProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      {/* Glow */}
      <div className="absolute inset-0 bg-primary/10 blur-2xl rounded-full opacity-20" />

      {/* Input container */}
      <div className="relative glass-panel rounded-2xl p-2 flex items-center bg-white/50">
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={disabled}
          placeholder={placeholder || '直接输入，开启圆桌...'}
          className="flex-1 bg-transparent border-none focus:ring-0 text-on-surface
                     placeholder-on-surface-variant/40 px-4 font-body-md
                     disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || !value.trim()}
          className="bg-primary text-on-primary p-3 rounded-xl shadow-lg shadow-primary/20
                     hover:scale-[0.98] transition-transform
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined">send</span>
        </button>
      </div>
    </form>
  )
}
