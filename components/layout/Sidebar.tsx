'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useConversation } from '@/hooks/useConversation'

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const isArena = pathname === '/'
  const { switchConversation } = useConversation()

  const handleNewConversation = () => {
    switchConversation(null)
    router.push('/')
  }

  return (
    <aside className="w-72 h-screen sticky top-0 left-0 flex flex-col gap-6 p-6 glass-sidebar">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center shadow-lg shadow-primary/20">
          <span className="material-symbols-outlined text-white font-black">robot_2</span>
        </div>
        <div>
          <h2 className="text-primary font-bold text-sm uppercase tracking-widest">指挥中心</h2>
          <p className="text-[10px] text-outline uppercase tracking-[0.1em]">精准智能</p>
        </div>
      </div>

      {isArena ? <ArenaSidebar /> : <NavSidebar pathname={pathname} />}

      {/* Bottom section */}
      <div className="mt-auto flex flex-col gap-1 pt-6 border-t border-outline-variant/30">
        <button
          onClick={handleNewConversation}
          className="w-full bg-primary text-on-primary rounded-xl shadow-lg shadow-primary/20 py-3 px-4 font-bold font-label-md text-xs uppercase tracking-widest hover:scale-[0.98] transition-transform"
        >
          新建会话
        </button>
        <Link
          href="#"
          className="text-on-surface-variant hover:text-primary px-4 py-2 font-label-md text-xs transition-colors flex items-center gap-3"
        >
          <span className="material-symbols-outlined text-sm">help</span>
          支持
        </Link>
        <Link
          href="#"
          className="text-on-surface-variant hover:text-primary px-4 py-2 font-label-md text-xs transition-colors flex items-center gap-3"
        >
          <span className="material-symbols-outlined text-sm">description</span>
          文档
        </Link>
      </div>
    </aside>
  )
}

function ArenaSidebar() {
  const { conversations, switchConversation, deleteConversation, activeId } = useConversation()
  const router = useRouter()

  const handleSelect = (id: string) => {
    switchConversation(id)
    router.push('/')
  }

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (window.confirm('确定要删除这条对话记录吗？')) {
      deleteConversation(id)
    }
  }

  return (
    <div className="flex flex-col gap-1 overflow-y-auto flex-1">
      <span className="font-label-md text-on-surface-variant mb-2 opacity-50 px-2 text-xs uppercase tracking-widest">
        最近记录
      </span>
      {conversations.length === 0 ? (
        <div className="px-4 py-3 text-xs text-on-surface-variant/40">
          暂无对话
        </div>
      ) : (
        [...conversations]
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
          .slice(0, 10)
          .map((conv) => (
            <button
              key={conv.id}
              onClick={() => handleSelect(conv.id)}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl font-label-md text-sm transition-all text-left group/item',
                activeId === conv.id
                  ? 'bg-primary/10 text-primary font-bold'
                  : 'text-on-surface-variant hover:bg-white/40 hover:translate-x-1'
              )}
            >
              <span className="material-symbols-outlined text-lg shrink-0">history</span>
              <span className="truncate flex-1">{conv.title}</span>
              <span
                onClick={(e) => handleDelete(e, conv.id)}
                className="material-symbols-outlined text-base shrink-0 opacity-0 group-hover/item:opacity-60 hover:!opacity-100 hover:text-error rounded-full p-0.5 transition-all"
              >
                close
              </span>
            </button>
          ))
      )}
    </div>
  )
}

function NavSidebar({ pathname }: { pathname: string }) {
  const navItems = [
    { href: '/', icon: 'history', label: '历史' },
    { href: '#', icon: 'hub', label: '神经网络' },
    { href: '/api-keys', icon: 'vpn_key', label: 'API 密钥' },
  ]

  return (
    <nav className="flex-1 flex flex-col gap-1">
      {navItems.map((item) => {
        const isActive = item.href !== '#' && pathname === item.href
        return (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              'flex items-center gap-4 px-4 py-3 rounded-lg font-label-md text-sm transition-all',
              isActive
                ? 'vibrant-gradient text-on-primary font-bold shadow-lg shadow-primary/20'
                : 'text-on-surface-variant hover:text-primary hover:bg-white/50'
            )}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
