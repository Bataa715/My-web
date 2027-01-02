import Problems from './components/Problems.jsx'
import CodeLab from './components/CodeLab.jsx'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import CourseMap from './components/CourseMap.jsx'
import { Code2, FileText, Layers, ListTree, NotebookText, Puzzle, Target, TerminalSquare } from 'lucide-react'
import LearningShell from '@/features/tools/LearningShell'
import LessonSession from './components/LessonSession.jsx'
import Practice from './components/Practice.jsx'
import Library from './components/Library.jsx'
import { useStore } from './state/store.jsx'
import { levelFor, ACHIEVEMENTS, PATH, UNITS } from './data/curriculum.js'
import { setSoundEnabled, sfx } from './lib/sound.js'

const TABS = [
  { id: 'map', label: 'Хөтөлбөр', icon: ListTree },
  { id: 'practice', label: 'Дасгал', icon: Target },
  { id: 'problems', label: 'Бодлого', icon: Puzzle },
  { id: 'lab', label: 'Лаб', icon: TerminalSquare },
  { id: 'library', label: 'Дэвтэр', icon: NotebookText },
]

function Toasts({ items }) {
  return (
    <div className="toast-wrap">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            className="toast"
            initial={{ opacity: 0, y: -18, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
          >
            <span className="ti">{t.icon}</span>
            <span>{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default function App() {
  const { state, dispatch, currentLesson, doneCount, totalCount } = useStore()
  const [tab, setTab] = useState('map')
  const [active, setActive] = useState(null) // явж буй хичээл
  const [toasts, setToasts] = useState([])
  const seenAch = useRef(new Set(Object.keys(state.achievements)))
  const seenLevel = useRef(levelFor(state.xp).index)

  // lesson mode: no game sounds
  useEffect(() => setSoundEnabled(false), [])

  const push = (icon, text) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, icon, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600)
  }

  // шинэ тэмдэг
  useEffect(() => {
    for (const id of Object.keys(state.achievements)) {
      if (!seenAch.current.has(id)) {
        seenAch.current.add(id)
        const a = ACHIEVEMENTS.find((x) => x.id === id)
        if (a) push(a.icon, `Тэмдэг нээгдлээ: ${a.title}`)
      }
    }
  }, [state.achievements])

  // түвшин ахих
  useEffect(() => {
    const lvl = levelFor(state.xp)
    if (lvl.index > seenLevel.current) {
      seenLevel.current = lvl.index
      sfx.levelUp()
      push(lvl.badge, `Шинэ түвшин: ${lvl.name}`)
    }
  }, [state.xp])

  // өдрийн зорилт биелэх
  const goalHit = useRef(false)
  useEffect(() => {
    if (state.todayXp >= state.dailyGoal && !goalHit.current) {
      goalHit.current = true
      push('🎯', `Өдрийн зорилт биеллээ — ${state.dailyGoal} XP!`)
    }
    if (state.todayXp === 0) goalHit.current = false
  }, [state.todayXp, state.dailyGoal])

  // Явцаас хамаарсан тэмдгүүд
  useEffect(() => {
    if (state.streak >= 3) dispatch({ type: 'unlock', id: 'streak3' })
    if (state.streak >= 7) dispatch({ type: 'unlock', id: 'streak7' })
    if (state.xp >= 1000) dispatch({ type: 'unlock', id: 'xp1000' })
    if (UNITS[0].lessons.every((l) => state.completed[l.id])) dispatch({ type: 'unlock', id: 'unit1' })
    const u7 = UNITS.find((u) => u.id === 'u7')
    if (u7 && u7.lessons.every((l) => state.completed[l.id])) dispatch({ type: 'unlock', id: 'unit7' })
    const code = PATH.filter((l) => l.kind === 'code')
    if (code.length && code.every((l) => state.completed[l.id])) dispatch({ type: 'unlock', id: 'allcode' })
  }, [state.streak, state.xp, state.completed, dispatch])

  const screens = {
    map: <CourseMap onOpen={setActive} />,
    practice: <Practice onOpen={setActive} />,
    problems: <Problems />,
    lab: <CodeLab />,
    library: <Library />,
  }

  const modules = UNITS.filter((u) => u.lessons.every((l) => state.completed[l.id])).length
  const codeAll = PATH.filter((l) => l.kind === 'code')
  const codeDone = codeAll.filter((l) => state.completed[l.id]).length
  const next = currentLesson && !state.completed[currentLesson.id] ? currentLesson : null

  return (
    <LearningShell
      title="Full Stack"
      description="HTML, CSS, JavaScript, React, Node.js, Python — онол, дасгал, кодын лаб, бодлогоор алхам алхмаар."
      progress={{ done: doneCount, total: totalCount, label: 'хичээл дууссан' }}
      stats={[
        { icon: FileText, label: 'Хичээл', value: doneCount, unit: `/ ${totalCount}`, bar: doneCount / Math.max(1, totalCount) },
        { icon: Layers, label: 'Модуль', value: modules, unit: `/ ${UNITS.length}` },
        { icon: Code2, label: 'Кодын даалгавар', value: codeDone, unit: `/ ${codeAll.length}` },
      ]}
      next={next ? { kicker: 'Дараагийн хичээл', title: next.title, detail: next.unit?.title, onClick: () => setActive(next) } : null}
      tabs={TABS}
      tab={tab}
      onTab={(t) => {
        sfx.tap()
        setTab(t)
      }}
    >
      <div className="fs-root app">
        {screens[tab]}
        {/* the lesson is a full-screen layer above the site header: portal it out of the animated frame */}
        {typeof document !== 'undefined' && createPortal(
          <div className="fs-root">
            <AnimatePresence>
              {active && (
            <motion.div style={{ position: 'relative', zIndex: 60 }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={{ duration: 0.24 }}>
              <LessonSession key={active.id} lesson={active} onExit={() => setActive(null)} />
            </motion.div>
              )}
            </AnimatePresence>
          </div>,
          document.body,
        )}
      </div>
    </LearningShell>
  )
}
