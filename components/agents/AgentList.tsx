'use client'

import type { Agent } from '@/lib/types'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface AgentListProps {
  agents: Agent[]
  onReorder: (agents: Agent[]) => void
  onEdit: (agent: Agent) => void
  onDelete: (id: string) => void
  onToggle: (id: string) => void
}

function SortableAgentCard({
  agent,
  onEdit,
  onDelete,
  onToggle,
}: {
  agent: Agent
  onEdit: (agent: Agent) => void
  onDelete: (id: string) => void
  onToggle: (id: string) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: agent.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="glass-card p-6 rounded-xl group hover:border-primary/50 transition-all duration-500"
    >
      <div className="flex items-center gap-6">
        {/* Drag handle (hidden but functional) */}
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-on-surface-variant opacity-0 group-hover:opacity-40 transition-opacity"
        >
          <span className="material-symbols-outlined text-sm">drag_indicator</span>
        </button>

        {/* Avatar */}
        <div
          className="w-16 h-16 rounded-xl flex items-center justify-center border group-hover:scale-110 transition-transform duration-500 shadow-sm"
          style={{
            backgroundColor: `${agent.color}15`,
            borderColor: `${agent.color}30`,
          }}
        >
          <span
            className="material-symbols-outlined text-3xl"
            style={{ color: agent.color, fontVariationSettings: "'FILL' 1" }}
          >
            {agent.icon}
          </span>
        </div>

        {/* Info */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-h2 text-on-surface">{agent.name}</h3>
            <span className="px-2 py-0.5 rounded-full bg-surface-container-high border border-outline-variant/30 text-[10px] font-bold text-on-surface-variant uppercase tracking-tight">
              {agent.model}
            </span>
          </div>
          <p className="text-on-surface-variant text-sm line-clamp-1">
            {agent.description}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-8 px-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-outline uppercase tracking-widest mb-2">状态</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={agent.enabled}
                onChange={() => onToggle(agent.id)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary-container border border-outline-variant/30" />
            </label>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(agent)}
              className="p-3 rounded-xl bg-white/60 hover:bg-primary-fixed text-on-surface-variant hover:text-on-primary-fixed-variant transition-all border border-outline-variant/30"
            >
              <span className="material-symbols-outlined text-sm">edit</span>
            </button>
            <button
              onClick={() => onDelete(agent.id)}
              className="p-3 rounded-xl bg-white/60 hover:bg-error-container/20 text-on-surface-variant hover:text-error transition-all border border-outline-variant/30"
            >
              <span className="material-symbols-outlined text-sm">delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AgentList({
  agents,
  onReorder,
  onEdit,
  onDelete,
  onToggle,
}: AgentListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = agents.findIndex((a) => a.id === active.id)
    const newIndex = agents.findIndex((a) => a.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return

    const reordered = [...agents]
    const [moved] = reordered.splice(oldIndex, 1)
    reordered.splice(newIndex, 0, moved)
    onReorder(reordered)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={agents.map((a) => a.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-4">
          {agents.map((agent) => (
            <SortableAgentCard
              key={agent.id}
              agent={agent}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggle={onToggle}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
