import { useEffect, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners
} from '@dnd-kit/core'
import { STAGES, compareBy } from '../db/index.js'
import Column from './Column.jsx'
import StageSpine from './StageSpine.jsx'
import JobDetail from './JobDetail.jsx'

export default function Workbench({
  jobs,
  activeStage,
  onStageChange,
  sorts,
  onSortChange,
  selected,
  onToggleSelect,
  onOpenJob,
  onCloseInspector,
  inspectorJob,
  onDelete,
  onAdd,
  onDrop,
  activeJob,
  onDragStart,
  onDragEnd,
  onDragCancel,
  inspectorProps,
  onOpenFocus
}) {
  const byStage = useMemo(() => {
    const map = Object.fromEntries(STAGES.map((s) => [s, []]))
    for (const job of jobs) {
      if (map[job.status]) map[job.status].push(job)
    }
    STAGES.forEach((s) => map[s].sort(compareBy(sorts[s])))
    return map
  }, [jobs, sorts])

  const columns = STAGES.filter((s) => activeStage === 'all' || activeStage === s)
  const boardRef = useRef(null)
  const [edges, setEdges] = useState({ left: false, right: false })

  useEffect(() => {
    const el = boardRef.current
    if (!el) return
    function measure() {
      const max = el.scrollWidth - el.clientWidth
      setEdges({ left: el.scrollLeft > 4, right: max > 4 && el.scrollLeft < max - 4 })
    }
    measure()
    el.addEventListener('scroll', measure)
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', measure)
      ro.disconnect()
    }
  }, [columns.length])

  function nudge(dir) {
    boardRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 items-stretch">
        <div className="w-[9.5rem] shrink-0 border-r border-plum-900/8 px-2 py-3 dark:border-white/8">
          <p className="mb-2 px-1 text-[9px] font-bold uppercase tracking-[0.18em] text-plum-900/35 dark:text-cream-100/30">
            Stages
          </p>
          <StageSpine jobs={jobs} activeStage={activeStage} onSelect={onStageChange} total={jobs.length} />
        </div>

        <div
          ref={boardRef}
          className="board-scroll min-w-0 flex-1 overflow-x-auto overflow-y-hidden px-3 py-3"
          onWheel={(e) => {
            if (e.shiftKey && boardRef.current) boardRef.current.scrollLeft += e.deltaY
          }}
        >
          <div className="flex h-full gap-2.5">
            {columns.map((stage) => (
              <Column
                key={stage}
                stage={stage}
                jobs={byStage[stage]}
                sort={sorts[stage]}
                onSortChange={(v) => onSortChange(stage, v)}
                onOpen={onOpenJob}
                onDelete={onDelete}
                onAdd={onAdd}
                collapsed={false}
                onToggleCollapse={() => {}}
                selected={selected}
                onToggleSelect={onToggleSelect}
              />
            ))}
          </div>
        </div>

        {inspectorJob ? (
          <aside className="hidden w-[22rem] shrink-0 border-l border-plum-900/8 lg:block dark:border-white/8" aria-label="Inspector">
            <JobDetail {...inspectorProps} />
          </aside>
        ) : (
          <aside className="hidden w-[13rem] shrink-0 border-l border-plum-900/8 p-4 xl:block dark:border-white/8">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-plum-900/30 dark:text-cream-100/25">
              Inspector
            </p>
          <p className="mt-3 text-[11.5px] leading-relaxed text-plum-900/40 dark:text-cream-100/35">
            Select a card to see contacts, interviews, offers and stage history without leaving the board.
          </p>
          <button type="button" onClick={onOpenFocus} className="mt-4 text-[11px] font-semibold text-mint-500 hover:underline">
            What needs attention? →
          </button>
        </aside>
      )}
      </div>

      {(edges.left || edges.right) ? (
        <div className="flex items-center justify-center gap-2 border-t border-plum-900/8 px-3 py-1.5 dark:border-white/8">
          <button
            type="button"
            onClick={() => nudge(-1)}
            disabled={!edges.left}
            aria-label="Scroll stages left"
            className="rounded-lg border border-plum-900/12 px-1.5 py-0.5 text-[11px] text-plum-900/55 disabled:opacity-30 dark:border-white/12 dark:text-cream-100/55"
          >
            ‹
          </button>
          <div className="flex items-center gap-1" aria-hidden="true">
            {columns.map((s) => (
              <span key={s} className="h-1 w-4 rounded-full bg-plum-900/12 dark:bg-white/12" />
            ))}
          </div>
          <span className="text-[9.5px] text-plum-900/35 dark:text-cream-100/30">
            {columns.length} stages · scroll or shift-scroll
          </span>
          <button
            type="button"
            onClick={() => nudge(1)}
            disabled={!edges.right}
            aria-label="Scroll stages right"
            className="rounded-lg border border-plum-900/12 px-1.5 py-0.5 text-[11px] text-plum-900/55 disabled:opacity-30 dark:border-white/12 dark:text-cream-100/55"
          >
            ›
          </button>
        </div>
      ) : null}
    </div>
  )
}

export function WorkbenchDnd({ sensors, onDragStart, onDragEnd, onDragCancel, activeJob, children }) {
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
    >
      {children}
      <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' }}>
        {activeJob ? (
          <div className="w-64 rotate-1 rounded-xl border border-mint-400 bg-white p-2.5 shadow-2xl dark:bg-plum-800">
            <p className="text-[11.5px] font-semibold">{activeJob.company}</p>
            <p className="text-[10px] text-plum-900/50">{activeJob.role}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
