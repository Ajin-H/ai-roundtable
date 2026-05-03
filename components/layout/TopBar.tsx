'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '讨论' },
  { href: '/agents', label: '智能体' },
  { href: '/archive', label: '历史' },
]

export function TopBar() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 w-full flex justify-between items-center px-8 py-4 backdrop-blur-2xl border-b border-outline-variant/30 bg-white/40">
      <div className="flex items-center gap-8">
        <Link
          href="/"
          className="text-2xl font-display text-primary tracking-tight uppercase"
        >
          AI圆桌
        </Link>
        <nav className="hidden md:flex gap-6">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'font-label-md transition-colors relative',
                pathname === tab.href
                  ? 'text-primary after:content-[""] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-0.5 after:bg-primary after:rounded-full'
                  : 'text-on-surface-variant hover:text-primary'
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 text-on-surface-variant hover:bg-white/50 transition-all duration-300 rounded-full relative">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute top-2 right-2 w-2 h-2 bg-secondary rounded-full" />
        </button>
        <button className="flex items-center gap-2 p-1 pr-4 rounded-full bg-white/50 hover:bg-white/80 transition-all border border-outline-variant/30">
          <span className="material-symbols-outlined text-3xl text-primary">account_circle</span>
          <span className="text-sm font-label-md text-on-surface">管理员</span>
        </button>
      </div>
    </header>
  )
}
