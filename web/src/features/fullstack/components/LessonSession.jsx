import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import Exercise, { emptyValue, isAnswered, isCorrect, correctText, isSelfChecked } from './Exercises.jsx'
import Md from './Md.jsx'
import LessonReader from './LessonReader.jsx'
import { sfx } from '../lib/sound.js'
import { recordActivity } from '@/features/progress/recorder'
import { useStore } from '../state/store.jsx'
import { XP_PER_EXERCISE, XP_LESSON_BONUS, levelFor } from '../data/curriculum.js'
import { comboMultiplier } from '../data/game.js'
import { HeartsStat, OutOfHearts } from './Hearts.jsx'
import { bossFor, CHEST_TIERS } from '../data/rewards.js'
import { AiExplainWrong } from '@/features/learn-ai/AiHelp'

/** The learner's answer as text, for the AI tutor. */
function answerText(ex, v) {
  if (v === null || v === undefined || v === '') return '(хариулаагүй)'
  if ((ex.t === 'choice' || ex.t === 'multi') && Array.isArray(ex.options)) {
    const pick = Array.isArray(v) ? v : [v]
    if (pick.every((i) => typeof i === 'number')) return pick.map((i) => ex.options[i]).join(' · ')
  }
  if (ex.t === 'tf' && typeof v === 'boolean') return v ? 'Үнэн' : 'Худал'
  if (Array.isArray(v)) return v.join(' → ')
  if (typeof v === 'object') return JSON.stringify(v).slice(0, 400)
  return String(v)
}

const BOSS_HP = 5 // тулааны үеийн таны амь (дэлхийн зүрхнээс тусдаа)

const HANDS_ON = new Set(['code', 'livehtml', 'terminal', 'codeorder'])
const PRAISE = ['Гоё!', 'Яг таарлаа!', 'Сайхан!', 'Мундаг шүү!', 'Зөв дөө!', 'Замаа олж байна!']
const NUDGE = ['Дахин хармаар байна', 'Ойрхон боллоо', 'Одоохондоо биш']

export default function LessonSession({ lesson, onExit }) {
  const { state, dispatch } = useStore()
  const [phase, setPhase] = useState('intro') // intro | quiz | done
  const [queue, setQueue] = useState(() => lesson.exercises.map((_, i) => i))
  const [pos, setPos] = useState(0)
  const [values, setValues] = useState(() => lesson.exercises.map(emptyValue))
  const [checked, setChecked] = useState(null) // { correct }
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [right, setRight] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [requeued, setRequeued] = useState(() => new Set())
  const [xp, setXp] = useState(0)
  const [peek, setPeek] = useState(false)
  const [pop, setPop] = useState(null) // { key, gain, mult } — XP-ийн хөвөх анимэйшн
  const [gate, setGate] = useState(null) // 'start' | 'next' — амь дууссан үеийн цонх
  const [levelUp, setLevelUp] = useState(null)
  const [playerHp, setPlayerHp] = useState(BOSS_HP)
  const [hitKey, setHitKey] = useState(0) // boss цохиулах анимэйшний түлхүүр
  const [hurtKey, setHurtKey] = useState(0)
  const xpBefore = useRef(state.xp)

  const total = queue.length
  const exIndex = queue[pos]
  const ex = lesson.exercises[exIndex]
  const value = values[exIndex]
  const mistakeKey = ex ? ex.srcKey || `${lesson.id}:${exIndex}` : null
  const progress = total === 0 ? 1 : pos / total

  const isBoss = lesson.kind === 'boss'
  const battle = isBoss && !lesson.ephemeral
  const boss = battle ? bossFor(lesson.id) : null
  const bossMax = lesson.exercises.length
  const bossLeft = Math.max(0, bossMax - right)
  // Амь хязгааргүй: алдаа гаргасан ч хичээл хэзээ ч түгжигдэхгүй
  const usesHearts = false

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onExit])

  // Зүрх сэргэмэгц (хугацаа/очир) цонх хаагдаж, зогссон газраасаа үргэлжилнэ
  useEffect(() => {
    if (gate && state.hearts > 0) {
      const g = gate
      setGate(null)
      if (g === 'start') setPhase('quiz')
      else doAdvance()
    }
  }, [gate, state.hearts]) // eslint-disable-line react-hooks/exhaustive-deps

  // Утга эсвэл updater функц хоёуланг дэмжинэ — дараалсан товшилт нэг render-т багтсан ч зөв хуримтлагдана
  const setValue = (v) =>
    setValues((prev) => prev.map((x, i) => (i === exIndex ? (typeof v === 'function' ? v(x) : v) : x)))

  const check = () => {
    const ok = isCorrect(ex, value)
    setChecked({ correct: ok })
    if (ok) {
      sfx.correct()
      const nextCombo = combo + 1
      setCombo(nextCombo)
      setMaxCombo((m) => Math.max(m, nextCombo))
      setRight((r) => r + 1)
      const mult = comboMultiplier(nextCombo)
      const gain = (XP_PER_EXERCISE + (HANDS_ON.has(ex.t) ? 10 : 0)) * mult
      setXp((x) => x + gain)
      setPop({ key: Date.now(), gain, mult })
      dispatch({ type: 'answer', correct: true, combo: nextCombo, hands: HANDS_ON.has(ex.t) })
      if (mistakeKey) dispatch({ type: 'srsPass', key: mistakeKey })
      if (battle) setHitKey((k) => k + 1)
    } else {
      sfx.wrong()
      setCombo(0)
      setWrong((w) => w + 1)
      dispatch({ type: 'answer', correct: false, combo: 0 })
      if (usesHearts) dispatch({ type: 'loseHeart' })
      if (battle) {
        setPlayerHp((h) => Math.max(0, h - 1))
        setHurtKey((k) => k + 1)
      }
      if (mistakeKey) {
        dispatch({ type: 'srsFail', key: mistakeKey, lessonId: ex.srcLesson || lesson.id, exerciseIndex: ex.srcIndex ?? exIndex })
        dispatch({
          type: 'addMistake',
          entry: {
            key: mistakeKey,
            lessonId: ex.srcLesson || lesson.id,
            lessonTitle: ex.srcTitle || lesson.title,
            exerciseIndex: ex.srcIndex ?? exIndex,
            q: ex.q,
            at: Date.now(),
          },
        })
      }
    }
  }

  const advance = () => {
    // Буруу хариулснаар амь дууссан бол цонх гарна; сэргэмэгц үргэлжилнэ
    if (!checked?.correct && usesHearts && state.hearts <= 0) {
      setGate('next')
      return
    }
    if (battle && !checked?.correct && playerHp <= 0) {
      setChecked(null)
      setPhase('defeat')
      return
    }
    doAdvance()
  }

  // Ялагдсаны дараа дахин тулаалах: амь хасагдахгүй, XP олгогдохгүй
  const retryBattle = () => {
    setQueue(lesson.exercises.map((_, i) => i))
    setPos(0)
    setValues(lesson.exercises.map(emptyValue))
    setChecked(null)
    setCombo(0)
    setRight(0)
    setWrong(0)
    setRequeued(new Set())
    setXp(0)
    setPlayerHp(BOSS_HP)
    setPhase('quiz')
  }

  const doAdvance = () => {
    const wasCorrect = checked?.correct
    setChecked(null)

    let nextQueue = queue
    if (!wasCorrect && !requeued.has(exIndex)) {
      nextQueue = [...queue, exIndex]
      setQueue(nextQueue)
      setRequeued((s) => new Set(s).add(exIndex))
      // дахин үзэхэд хариултыг цэвэрлэнэ
      setValues((prev) => prev.map((x, i) => (i === exIndex && ex.t !== 'code' && ex.t !== 'livehtml' ? emptyValue(ex) : x)))
    } else if (wasCorrect && mistakeKey && !requeued.has(exIndex)) {
      // Энэ session-д алдаад дараа нь зассан бол дэвтэрт үлдээнэ —
      // өөр өдөр, шинэ session-д эхний оролдлогоор зөв хариулж байж арилна.
      dispatch({ type: 'clearMistake', key: mistakeKey })
    }

    if (pos + 1 >= nextQueue.length) finish()
    else setPos(pos + 1)
  }

  const finish = () => {
    const perfect = wrong === 0
    const bonus = XP_LESSON_BONUS[lesson.kind] ?? 20
    const perfectBonus = perfect ? 30 : 0
    const totalXp = xp + bonus + perfectBonus
    const gems = lesson.kind === 'boss' ? 60 : perfect ? 15 : 8

    dispatch({ type: 'finishLesson', lessonId: lesson.id, xp: totalXp, perfect, gems, ephemeral: Boolean(lesson.ephemeral), boss: battle })
    // Site-wide XP: once per lesson (practice sets are not lessons)
    if (!lesson.ephemeral) recordActivity('fullstack.lesson', lesson.id, { label: `Full Stack: ${lesson.title}` })

    // тэмдгүүд
    if (!lesson.ephemeral) {
      dispatch({ type: 'unlock', id: 'first_ride' })
      if (lesson.kind === 'code') dispatch({ type: 'unlock', id: 'coder' })
    }
    if (lesson.kind === 'boss' && !lesson.ephemeral) dispatch({ type: 'unlock', id: 'boss1' })
    if (lesson.id === 'u6b1') dispatch({ type: 'unlock', id: 'module1' })
    if (lesson.id === 'u10b1') dispatch({ type: 'unlock', id: 'module2' })
    if (lesson.id === 'u13b1') dispatch({ type: 'unlock', id: 'module3' })
    if (lesson.id === 'u16b1') dispatch({ type: 'unlock', id: 'module4' })
    if (lesson.id === 'u19b1') dispatch({ type: 'unlock', id: 'module5' })
    if (lesson.id === 'u20b1') dispatch({ type: 'unlock', id: 'finish' })
    if (lesson.id === 'u21b1') dispatch({ type: 'unlock', id: 'html1' })
    if (lesson.id === 'u22b1') dispatch({ type: 'unlock', id: 'css1' })
    if (lesson.id === 'u24b1') dispatch({ type: 'unlock', id: 'webcourse' })
    if (lesson.id === 'u26b1') dispatch({ type: 'unlock', id: 'pycourse' })
    if (perfect) dispatch({ type: 'unlock', id: 'perfect' })
    if (maxCombo >= 10) dispatch({ type: 'unlock', id: 'combo10' })
    const h = new Date().getHours()
    if (h >= 0 && h < 5) dispatch({ type: 'unlock', id: 'night' })

    const before = levelFor(xpBefore.current)
    const after = levelFor(xpBefore.current + totalXp)
    const leveled = after.index > before.index
    setLevelUp(leveled ? after : null)

    setXp(totalXp)
    setPhase('done')
    sfx.complete()
    if (leveled) {
      setTimeout(() => sfx.levelUp?.(), 350)
      confetti({
        particleCount: 220,
        spread: 110,
        startVelocity: 48,
        origin: { y: 0.5 },
        colors: ['#ffc800', '#ff4b4b', '#1cb0f6', '#58cc02', '#ce82ff'],
        disableForReducedMotion: true,
      })
    }
    confetti({
      particleCount: perfect ? 160 : 90,
      spread: 78,
      origin: { y: 0.62 },
      colors: ['#58cc02', '#ffc800', '#1cb0f6', '#ce82ff'],
      disableForReducedMotion: true,
    })
  }

  /* -------------------------------------------------------------- intro */

  if (phase === 'intro') {
    return (
      <div className="lesson-shell">
        {gate && state.hearts <= 0 && <OutOfHearts onLeave={onExit} />}
        <div className="lesson-top">
          <button className="icon-btn" onClick={onExit} aria-label="хаах">
            ✕
          </button>
          <div className="spacer" />
          <HeartsStat infinite={!usesHearts} />
          <span className="pill">{lesson.exercises.length} даалгавар</span>
        </div>
        <div className="lesson-body">
          <LessonReader lesson={lesson} />

          {isBoss && (
            <div className="reader">
              <div className="card mt-24" style={{ borderColor: 'rgba(255,200,0,.4)' }}>
                <div className="row">
                  <span style={{ fontSize: 26 }}>⚠️</span>
                  <div className="sub" style={{ color: 'var(--amber)' }}>
                    Энэ бол шалгалт — бүх нэгжийг хамарна. Хязгаар байхгүй, дуустал ажиллуулаарай.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="feedback ok" style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}>
          <div className="feedback-inner">
            <div className="fb-text">
              <div className="row" style={{ gap: 8 }}>
                <span className="pill amber">🔥 {state.streak} өдөр</span>
                <span className="pill">{lesson.exercises.length} даалгавар</span>
              </div>
            </div>
            <button
              className="btn btn-green btn-lg fb-cta"
              onClick={() => {
                if (usesHearts && state.hearts <= 0) {
                  setGate('start')
                  return
                }
                sfx.engine()
                setPhase('quiz')
              }}
            >
              Уншсан, дасгал руу
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* ------------------------------------------------------------- defeat */

  if (phase === 'defeat') {
    return (
      <div className="lesson-shell">
        <div className="lesson-body">
          <motion.div className="complete" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="complete-emoji" aria-hidden>
              💀
            </div>
            <h1 className="h1">Ялагдлаа…</h1>
            <p className="sub">
              {boss.emoji} {boss.name}: «{boss.taunt}»
            </p>
            <p className="sub mt-16">
              Боссын амь {bossLeft}/{bossMax} үлдсэн. Дахин оролдоход зүрх хасагдахгүй — хичээлээ эргэж уншаад ир.
            </p>
          </motion.div>
        </div>
        <div className="feedback no">
          <div className="feedback-inner">
            <button className="btn btn-ghost btn-lg" onClick={onExit}>
              Гарах
            </button>
            <button className="btn btn-red btn-lg fb-cta" onClick={retryBattle} autoFocus>
              ⚔️ Дахин тулаалах
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* --------------------------------------------------------------- done */

  if (phase === 'done') {
    const acc = Math.round((right / Math.max(1, right + wrong)) * 100)
    const chestTier = lesson.ephemeral ? null : isBoss ? 'silver' : wrong === 0 ? 'wood' : null
    return (
      <div className="lesson-shell">
        <div className="lesson-body">
          <motion.div className="complete" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <motion.div
              className="complete-emoji"
              initial={{ rotate: -14, y: 20 }}
              animate={{ rotate: 0, y: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 12 }}
            >
              {battle || wrong === 0 ? '🏆' : '🏍️'}
            </motion.div>
            <h1 className="h1">
              {battle ? `${boss.name} ялагдлаа!` : wrong === 0 ? 'Төгс давлаа!' : 'Зогсоол дуусгалаа!'}
            </h1>
            <p className="sub">
              {lesson.unit.town} · {lesson.title}
            </p>

            {levelUp && (
              <motion.div
                className="levelup"
                initial={{ opacity: 0, y: 12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.25, type: 'spring', stiffness: 260, damping: 18 }}
                role="status"
              >
                <span aria-hidden>{levelUp.badge}</span> Шинэ түвшин: <b>{levelUp.name}</b>
              </motion.div>
            )}

            <div className="reward-row">
              <div className="reward xp">
                <div className="label">XP</div>
                <div className="value">+{xp}</div>
              </div>
              <div className="reward acc">
                <div className="label">Нарийвчлал</div>
                <div className="value">{acc}%</div>
              </div>
              <div className="reward combo">
                <div className="label">Хамгийн урт цуваа</div>
                <div className="value">{maxCombo}</div>
              </div>
            </div>

            {chestTier && (
              <motion.div
                className="chest-earned"
                initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 220, damping: 12 }}
                role="status"
              >
                <span className="chest-ico" aria-hidden>
                  {CHEST_TIERS[chestTier].icon}
                </span>
                <span>
                  <b>{CHEST_TIERS[chestTier].name}</b> олдлоо! «Цуглуулга» хэсгээс нээнэ.
                </span>
              </motion.div>
            )}

            {wrong > 0 && (
              <p className="sub mt-16">
                {wrong} алдаа «Алдаанууд» хэсэгт хадгалагдлаа — дараа нь давтаж болно.
              </p>
            )}
          </motion.div>
        </div>
        <div className="feedback ok">
          <div className="feedback-inner">
            <div className="fb-text">
              <div className="fb-title">Замаа үргэлжлүүлье</div>
              <div className="fb-why">Дараагийн зогсоол нээгдлээ.</div>
            </div>
            <button className="btn btn-green btn-lg fb-cta" onClick={onExit}>
              Үргэлжлүүлэх
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* --------------------------------------------------------------- quiz */

  const answered = isAnswered(ex, value)
  const showAnswer = Boolean(checked) && !isSelfChecked(ex)

  return (
    <div className="lesson-shell">
      <div className="lesson-top">
        <button className="icon-btn" onClick={onExit} aria-label="хаах">
          ✕
        </button>
        <div className="bar">
          <motion.div
            className="bar-fill"
            initial={false}
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: 'spring', stiffness: 160, damping: 24 }}
          />
        </div>
        <HeartsStat infinite={!usesHearts} />
        {lesson.teach && (
          <button className="icon-btn" onClick={() => setPeek(true)} title="Хичээлээ эргэж харах">
            📖
          </button>
        )}
      </div>

      {battle && (
        <div className="boss-hud" aria-label={`${boss.name}: ${bossLeft} / ${bossMax} амь`}>
          <motion.div
            key={`b${hitKey}`}
            className="boss-face"
            initial={hitKey ? { x: -10, rotate: -8, filter: 'brightness(2)' } : false}
            animate={{ x: 0, rotate: 0, filter: 'brightness(1)' }}
            transition={{ type: 'spring', stiffness: 500, damping: 14 }}
            aria-hidden
          >
            {boss.emoji}
          </motion.div>
          <div className="boss-info">
            <div className="boss-name">{boss.name}</div>
            <div className="boss-bar" role="progressbar" aria-valuemin={0} aria-valuemax={bossMax} aria-valuenow={bossLeft}>
              <motion.div
                className="boss-bar-fill"
                animate={{ width: `${(bossLeft / bossMax) * 100}%` }}
                transition={{ type: 'spring', stiffness: 180, damping: 22 }}
              />
            </div>
          </div>
          <motion.div
            key={`h${hurtKey}`}
            className="boss-me"
            initial={hurtKey ? { x: 8, filter: 'brightness(0.6)' } : false}
            animate={{ x: 0, filter: 'brightness(1)' }}
            transition={{ type: 'spring', stiffness: 500, damping: 14 }}
            aria-label={`Таны амь ${playerHp}`}
          >
            {Array.from({ length: BOSS_HP }, (_, i) => (
              <span key={i}>{i < playerHp ? '❤️' : '🖤'}</span>
            ))}
          </motion.div>
        </div>
      )}

      <AnimatePresence>
        {combo >= 3 && !checked && (
          <motion.div
            className="combo-chip"
            initial={{ opacity: 0, y: -10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            ⚡ {combo} цуваа{comboMultiplier(combo) > 1 ? ` · ×${comboMultiplier(combo)} XP` : ''}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pop && checked?.correct && (
          <motion.div
            key={pop.key}
            className="xp-pop"
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: -34, scale: 1 }}
            exit={{ opacity: 0, y: -60 }}
            transition={{ duration: 0.7 }}
            aria-hidden
          >
            +{pop.gain} XP{pop.mult > 1 ? ` ⚡×${pop.mult}` : ''}
          </motion.div>
        )}
      </AnimatePresence>

      {gate && state.hearts <= 0 && <OutOfHearts onLeave={onExit} />}

      <div className="lesson-body">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${pos}-${exIndex}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
          >
            <Exercise ex={ex} value={value} onChange={setValue} locked={Boolean(checked)} showAnswer={showAnswer} />
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {peek && (
          <>
            <motion.div
              className="peek-back"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPeek(false)}
            />
            <motion.div
              className="peek"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 34 }}
            >
              <div className="peek-bar">
                <span className="peek-title">📖 {lesson.title}</span>
                <button className="icon-btn" onClick={() => setPeek(false)} aria-label="хаах">
                  ✕
                </button>
              </div>
              <div className="peek-body">
                <LessonReader lesson={lesson} compact />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {checked ? (
          <motion.div
            className={`feedback ${checked.correct ? 'ok' : 'no'}`}
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <div className="feedback-inner">
              <div className="fb-icon">{checked.correct ? '✅' : '❌'}</div>
              <div className="fb-text">
                <div className="fb-title">
                  {checked.correct ? PRAISE[right % PRAISE.length] : NUDGE[wrong % NUDGE.length]}
                </div>
                <div className="fb-why">
                  {!checked.correct && correctText(ex) && (
                    <div style={{ marginBottom: 4 }}>
                      <b>Зөв хариулт:</b> {correctText(ex)}
                    </div>
                  )}
                  {!checked.correct && correctText(ex) && ex.q && (
                    <AiExplainWrong
                      key={`${pos}-${exIndex}`}
                      className="fb-ai"
                      course="fullstack"
                      title={lesson.title}
                      question={typeof ex.code === "string" ? `${ex.q}\n\n${ex.code}` : ex.q}
                      options={Array.isArray(ex.options) ? ex.options : undefined}
                      picked={answerText(ex, value)}
                      correct={correctText(ex)}
                      note={ex.why}
                    />
                  )}
                  {ex.why && (
                    <motion.div
                      className="why-box"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.18, duration: 0.3 }}
                    >
                      <span className="why-label">🧠 Яагаад?</span>
                      <Md text={ex.why} />
                    </motion.div>
                  )}
                </div>
              </div>
              <button
                className={`btn btn-lg fb-cta ${checked.correct ? 'btn-green' : 'btn-red'}`}
                onClick={advance}
                autoFocus
              >
                Үргэлжлүүлэх
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            className="feedback"
            style={{ background: 'rgba(11,15,28,.94)', borderColor: 'var(--line-soft)', backdropFilter: 'blur(12px)' }}
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <div className="feedback-inner">
              <div className="fb-text">
                <div className="row wrap" style={{ gap: 8 }}>
                  <span className="pill">
                    {pos + 1} / {total}
                  </span>
                  {ex.t === 'match' && <span className="pill">Хосыг холбож дуусга</span>}
                </div>
              </div>
              <button className="btn btn-green btn-lg fb-cta" disabled={!answered} onClick={check}>
                {isSelfChecked(ex) ? 'Хүлээн авах' : 'Шалгах'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
