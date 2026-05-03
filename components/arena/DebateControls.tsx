'use client'

interface DebateControlsProps {
  onDebate: () => void
  onReply: () => void
  disabled?: boolean
}

export function DebateControls({
  onDebate,
  onReply,
  disabled,
}: DebateControlsProps) {
  return (
    <div className="flex gap-4 justify-center animate-in fade-in zoom-in-95 py-4">
      <button
        onClick={onDebate}
        disabled={disabled}
        className="px-6 py-2 bg-white/40 hover:bg-white/60 border border-white/60 rounded-full
                   flex items-center gap-2 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed
                   hover:scale-[0.98]"
      >
        <span className="material-symbols-outlined text-sm text-primary">forum</span>
        <span className="font-label-md text-on-surface uppercase tracking-wider">
          继续辩论
        </span>
      </button>
      <button
        onClick={onReply}
        disabled={disabled}
        className="px-6 py-2 bg-white/40 hover:bg-white/60 border border-white/60 rounded-full
                   flex items-center gap-2 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed
                   hover:scale-[0.98]"
      >
        <span className="material-symbols-outlined text-sm text-primary">reply</span>
        <span className="font-label-md text-on-surface uppercase tracking-wider">
          我来回复
        </span>
      </button>
    </div>
  )
}
