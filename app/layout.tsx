import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import { MeshBg } from '@/components/layout/MeshBg'
import { PasswordGate } from '@/components/layout/PasswordGate'

const jakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: 'AI圆桌',
  description: '多角色 AI 圆桌讨论助手',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body className={jakartaSans.className}>
        <MeshBg />
        <PasswordGate>{children}</PasswordGate>
      </body>
    </html>
  )
}
