'use client'

import { useState, useCallback, createContext, useContext, useRef } from 'react'

interface Toast {
  id: string
  message: string
  type: 'error' | 'warning' | 'success'
}

interface ToastContextValue {
  showToast: (message: string, type?: Toast['type']) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const counterRef = useRef(0)

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, type: Toast['type'] = 'error') => {
      const id = String(++counterRef.current)
      setToasts((prev) => [...prev, { id, message, type }])
      setTimeout(() => removeToast(id), 4000)
    },
    [removeToast]
  )

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 items-center pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`
              pointer-events-auto px-5 py-3 rounded-xl shadow-lg backdrop-blur-xl
              border text-sm font-label-md max-w-sm text-center
              animate-in slide-in-from-bottom-2 fade-in duration-300
              ${toast.type === 'error'
                ? 'bg-red-50/90 border-red-200 text-red-700'
                : toast.type === 'warning'
                ? 'bg-amber-50/90 border-amber-200 text-amber-700'
                : 'bg-green-50/90 border-green-200 text-green-700'
              }
            `}
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">
                {toast.type === 'error' ? 'error_outline' : toast.type === 'warning' ? 'warning_amber' : 'check_circle'}
              </span>
              {toast.message}
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within <ToastProvider>')
  }
  return ctx
}
