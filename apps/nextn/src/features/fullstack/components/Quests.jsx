import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { useStore } from '../state/store.jsx'
import { questProgress } from '../data/rewards.js'
import { sfx } from '../lib/sound.js'

/** Өдрийн 3 даалгавар — Аялал табын дээд хэсэгт */
export default function QuestCard() {
  const { state, dispatch } = useStore()
  const { list, progress, claimed } = state.quests
  if (!list.length) return null
  const allClaimed = list.every((q) => claimed[q.id])

  return (
    <section className="quest-card" aria-label="Өдрийн даалгавар">
      <div className="quest-head">
        <b>🎯 Өдрийн даалгавар</b>
        <span className="pill">{list.filter((q) => claimed[q.id]).length}/{list.length}</span>
      </div>
      <ul className="quest-list">
        {list.map((q) => {
          const p = questProgress(q, progress)
          const done = p >= q.goal
          return (
            <li key={q.id} className={`quest${done ? ' done' : ''}`}>
              <span className="quest-ico" aria-hidden>
                {q.icon}
              </span>
              <div className="quest-main">
                <div className="quest-title">{q.title}</div>
                <div className="quest-bar" role="progressbar" aria-valuemin={0} aria-valuemax={q.goal} aria-valuenow={p}>
                  <motion.div
                    className="quest-bar-fill"
                    initial={false}
                    animate={{ width: `${(p / q.goal) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 160, damping: 22 }}
                  />
                </div>
                <small>
                  {p}/{q.goal}
                </small>
              </div>
              {claimed[q.id] ? (
                <span className="quest-got" aria-label="авсан">
                  ✓
                </span>
              ) : (
                <button
                  className={`btn ${done ? 'btn-green' : 'btn-ghost'} quest-btn`}
                  disabled={!done}
                  onClick={() => {
                    sfx.correct()
                    dispatch({ type: 'claimQuest', id: q.id })
                    confetti({ particleCount: 50, spread: 60, origin: { y: 0.3 }, disableForReducedMotion: true })
                  }}
                >
                  +{q.gems}💎
                </button>
              )}
            </li>
          )
        })}
      </ul>
      <div className="quest-foot">
        {allClaimed ? '🎁 Алтан сандаг «Цуглуулга» хэсэгт хүлээж байна!' : '3-ыг бүгдийг авбал 🎁 Алтан сандаг олдоно.'}
        {state.chests.length > 0 && <span className="pill amber">📦 {state.chests.length} сандаг нээгдээгүй</span>}
      </div>
    </section>
  )
}
