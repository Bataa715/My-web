import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, ChevronDown, Code2, FileText, Lock, Play, RotateCcw, Trophy } from 'lucide-react'
import { UNITS } from '../data/curriculum.js'
import { COURSES } from '../data/courses.js'
import { useStore } from '../state/store.jsx'

const KIND = {
  lesson: { label: 'Хичээл', icon: FileText },
  code: { label: 'Кодын даалгавар', icon: Code2 },
  review: { label: 'Давталт', icon: RotateCcw },
  boss: { label: 'Шалгалт', icon: Trophy },
}

/** The course as a syllabus: courses → modules → lessons, with status and progress. */
export default function CourseMap({ onOpen }) {
  const { state, unlocked, currentLesson } = useStore()
  const [open, setOpen] = useState(() => new Set([currentLesson?.unitId ?? UNITS[0].id]))
  const toggle = (id) =>
    setOpen((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  return (
    <div className="space-y-12">
      {COURSES.map((course) => {
        const units = UNITS.filter((u) => course.units.includes(u.id))
        if (!units.length) return null
        const all = units.flatMap((u) => u.lessons)
        const done = all.filter((l) => state.completed[l.id]).length
        return (
          <section key={course.id} id={`course-${course.id}`}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-ink/40">{course.world}</p>
                <h2 className="mt-1 text-xl font-bold tracking-tight">{course.title}</h2>
              </div>
              <div className="flex items-center gap-3 text-[12px] text-ink/55">
                <span className="h-1.5 w-40 overflow-hidden rounded-full bg-ink/10">
                  <span className="block h-full rounded-full bg-[color:var(--course)]" style={{ width: `${(done / Math.max(1, all.length)) * 100}%` }} />
                </span>
                <span className="tabular-nums">
                  {done} / {all.length}
                </span>
              </div>
            </div>

            <div className="grid gap-3">
              {units.map((unit, ui) => {
                const udone = unit.lessons.filter((l) => state.completed[l.id]).length
                const isOpen = open.has(unit.id)
                const complete = udone === unit.lessons.length
                return (
                  <div key={unit.id} className="overflow-hidden rounded-3xl border border-ink/10 bg-surface/80">
                    <button onClick={() => toggle(unit.id)} aria-expanded={isOpen} className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-ink/[0.03]">
                      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-[13px] font-bold tabular-nums ${complete ? 'bg-emerald-500/15 text-emerald-400' : 'bg-[color-mix(in_srgb,var(--course)_15%,transparent)] text-[color:var(--course)]'}`}>
                        {complete ? <Check className="h-5 w-5" /> : String(ui + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-bold">{unit.title}</span>
                        <span className="block truncate text-[12.5px] text-ink/50">{unit.blurb}</span>
                      </span>
                      <span className="hidden items-center gap-2 text-[12px] tabular-nums text-ink/50 sm:flex">
                        <span className="h-1.5 w-24 overflow-hidden rounded-full bg-ink/10">
                          <span className="block h-full rounded-full bg-[color:var(--course)]" style={{ width: `${(udone / unit.lessons.length) * 100}%` }} />
                        </span>
                        {udone}/{unit.lessons.length}
                      </span>
                      <ChevronDown className={`h-5 w-5 shrink-0 text-ink/40 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <motion.ol initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="divide-y divide-ink/[0.06] border-t border-ink/10">
                        {unit.lessons.map((lesson) => {
                          const rec = state.completed[lesson.id]
                          const status = rec ? 'done' : unlocked.has(lesson.id) ? 'current' : 'locked'
                          const kind = KIND[lesson.kind] ?? KIND.lesson
                          const Icon = status === 'done' ? Check : status === 'locked' ? Lock : Play
                          return (
                            <li key={lesson.id}>
                              <button
                                disabled={status === 'locked'}
                                onClick={() => onOpen({ ...lesson, unit, unitId: unit.id })}
                                className="group flex w-full items-center gap-4 px-5 py-3.5 text-left transition hover:bg-ink/[0.03] disabled:cursor-not-allowed disabled:opacity-45"
                              >
                                <span
                                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                                    status === 'done' ? 'bg-emerald-500 text-white' : status === 'current' ? 'bg-[color:var(--course)] text-white shadow-[0_0_0_4px_color-mix(in_srgb,var(--course)_20%,transparent)]' : 'bg-ink/10 text-ink/50'
                                  }`}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-[14px] font-semibold">{lesson.title}</span>
                                  {lesson.subtitle && <span className="block truncate text-[12px] text-ink/50">{lesson.subtitle}</span>}
                                </span>
                                <span className="hidden items-center gap-1.5 rounded-full border border-ink/10 px-2.5 py-0.5 text-[11px] text-ink/55 sm:inline-flex">
                                  <kind.icon className="h-3.5 w-3.5" /> {kind.label}
                                </span>
                                {rec?.stars > 0 && <span className="text-[12px] tabular-nums text-amber-400">★ {Math.min(3, rec.stars)}</span>}
                              </button>
                            </li>
                          )
                        })}
                      </motion.ol>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
