'use client'

interface SearchIndicatorProps {
  query: string
  failed?: boolean
}

export function SearchIndicator({ query, failed }: SearchIndicatorProps) {
  if (failed) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full w-fit bg-orange-100/50 border border-orange-200/50">
        <span className="material-symbols-outlined text-orange-500 text-sm">warning</span>
        <span className="font-caption text-orange-600 font-semibold">
          搜索失败，已使用模型知识回答
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full w-fit bg-blue-100/50 border border-blue-200/50">
      <span className="material-symbols-outlined text-blue-500 text-sm animate-pulse">search</span>
      <span className="font-caption text-blue-600 font-semibold">已搜索：{query}</span>
    </div>
  )
}
