'use client'

import { useState, useEffect, useRef, FormEvent } from 'react'

const MAX_ATTEMPTS = 5
const LOCKOUT_SECONDS = 60

export function PasswordGate({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState(false)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [lockout, setLockout] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (sessionStorage.getItem('roundtable_auth') === 'true') {
      setAuthed(true)
    }
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (lockout <= 0) return
    const timer = setInterval(() => {
      setLockout((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [lockout])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (lockout > 0) return
    if (!password.trim()) {
      setError('请输入访问密码')
      return
    }

    setError('')
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()
      if (data.ok) {
        sessionStorage.setItem('roundtable_auth', 'true')
        setAuthed(true)
      } else {
        const newAttempts = attempts + 1
        setAttempts(newAttempts)
        if (newAttempts >= MAX_ATTEMPTS) {
          setLockout(LOCKOUT_SECONDS)
          setAttempts(0)
          setError(`尝试次数过多，请 ${LOCKOUT_SECONDS} 秒后重试`)
        } else {
          setError(`密码错误，请重试（剩余 ${MAX_ATTEMPTS - newAttempts} 次）`)
        }
        setPassword('')
      }
    } catch {
      setError('网络错误，请检查连接')
    }
  }

  if (authed) return <>{children}</>

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="glass-card p-10 rounded-2xl w-full max-w-sm mx-4">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl vibrant-gradient flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
            <span className="material-symbols-outlined text-white text-3xl">groups</span>
          </div>
          <h1 className="text-h1 text-on-surface mb-2">AI圆桌</h1>
          <p className="text-body-md text-on-surface-variant">请输入访问密码以继续</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="relative">
            <input
              ref={inputRef}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="输入密码"
              className={`custom-input px-4 py-3 pr-12 rounded-xl text-body-md text-center w-full ${
                error ? 'border-error bg-error-container/10' : ''
              }`}
              disabled={lockout > 0}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/40 transition-colors"
              tabIndex={-1}
            >
              <span className="material-symbols-outlined text-on-surface-variant text-xl">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>

          {error && (
            <p className="text-caption text-error text-center">{error}</p>
          )}

          {lockout > 0 && (
            <p className="text-caption text-on-surface-variant text-center">
              锁定倒计时：{lockout}秒
            </p>
          )}

          <button
            type="submit"
            disabled={lockout > 0}
            className={`py-3 rounded-xl font-bold transition-all duration-150 w-full
              ${
                lockout > 0
                  ? 'bg-outline/20 text-on-surface-variant/40 cursor-not-allowed'
                  : 'vibrant-gradient text-on-primary shadow-lg shadow-primary/20 hover:scale-[0.98] cursor-pointer'
              }`}
          >
            确认进入
          </button>
        </form>
      </div>
    </div>
  )
}
