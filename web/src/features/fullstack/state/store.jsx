import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { useCloudMirror } from '@/hooks/use-cloud-mirror'
import { PATH, ACHIEVEMENTS } from '../data/curriculum.js'
import { MAX_HEARTS, HEART_REGEN_MS, GEMS_PER_HEART, GEMS_REFILL_ALL } from '../data/game.js'
import { questsForDay, questProgress, SRS_DAYS, DAY_MS } from '../data/rewards.js'

/**
 * Явцын хадгалалт.
 *   v1 → 'aylal.progress.v1'  (хуучин, зүрхгүй)
 *   v2 → 'aylal.progress.v2'  (амь, combo, chest, карт, даалгавар, SRS, статистик)
 * v2 анх ачаалагдахад v1-ийн бүх явцыг (XP, gems, streak, completed, mistakes …) хуулж авна.
 * v1 түлхүүрийг устгахгүй — буцаж шилжих хэрэгтэй бол өгөгдөл үлдэнэ.
 */
const KEY = 'aylal.progress.v2'
const KEY_V1 = 'aylal.progress.v1'
export const SCHEMA_VERSION = 2

export function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function daysBetween(a, b) {
  const [ay, am, ad] = a.split('-').map(Number)
  const [by, bm, bd] = b.split('-').map(Number)
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000)
}

function makeInitial() {
  return {
    version: SCHEMA_VERSION,
    name: '',
    xp: 0,
    gems: 20,
    streak: 0,
    lastDay: null,
    dailyGoal: 60,
    todayXp: 0,
    todayDay: today(),
    completed: {}, // lessonId -> { stars, perfect, times, at }
    mistakes: [], // { key, lessonId, lessonTitle, exerciseIndex, q, at }
    achievements: {}, // id -> timestamp
    soundOn: true,
    history: {}, // 'YYYY-MM-DD' -> xp

    // ── v2 ──
    hearts: MAX_HEARTS,
    heartsAt: Date.now(), // сэргэлтийн цаг тоолуурын эхлэл
    stats: {}, // 'YYYY-MM-DD' -> { c: зөв, w: буруу }
    lifetime: { correct: 0, wrong: 0, bestCombo: 0, lessons: 0, hints: 0 },
    chests: [], // { id, tier, at, from }
    cards: {}, // нэр томьёоны түлхүүр -> { n, at }
    quests: { day: null, list: [], progress: {}, claimed: {} },
    srs: {}, // key -> { step, due, lessonId, exerciseIndex }
    solved: {}, // practice problem id -> { langs: ['js'|'python'|'sql'], at }
  }
}

/** Ямар ч хувилбарын хадгалсан өгөгдлийг v2 хэлбэрт оруулна. Дутуу талбарыг нөхнө, байгааг хэзээ ч устгахгүй. */
export function migrateState(raw) {
  const base = makeInitial()
  if (!raw || typeof raw !== 'object') return base
  const s = { ...base, ...raw }
  s.version = SCHEMA_VERSION
  s.completed = raw.completed && typeof raw.completed === 'object' ? raw.completed : {}
  s.mistakes = Array.isArray(raw.mistakes) ? raw.mistakes : []
  s.achievements = raw.achievements && typeof raw.achievements === 'object' ? raw.achievements : {}
  s.history = raw.history && typeof raw.history === 'object' ? raw.history : {}
  s.stats = raw.stats && typeof raw.stats === 'object' ? raw.stats : {}
  s.lifetime = { ...base.lifetime, ...(raw.lifetime || {}) }
  s.quests = { ...base.quests, ...(raw.quests || {}) }
  s.chests = Array.isArray(raw.chests) ? raw.chests : []
  s.cards = raw.cards && typeof raw.cards === 'object' ? raw.cards : {}
  s.srs = raw.srs && typeof raw.srs === 'object' ? raw.srs : {}
  s.solved = raw.solved && typeof raw.solved === 'object' ? raw.solved : {}
  s.hearts = Number.isFinite(raw.hearts) ? Math.max(0, Math.min(MAX_HEARTS, raw.hearts)) : MAX_HEARTS
  s.heartsAt = Number.isFinite(raw.heartsAt) ? raw.heartsAt : Date.now()
  return s
}

/** Хугацааны дагуу сэргэсэн зүрхийг тооцно */
export function refillHearts(s, now = Date.now()) {
  if (s.hearts >= MAX_HEARTS) return s
  const gained = Math.floor((now - s.heartsAt) / HEART_REGEN_MS)
  if (gained <= 0) return s
  const hearts = Math.min(MAX_HEARTS, s.hearts + gained)
  return { ...s, hearts, heartsAt: hearts >= MAX_HEARTS ? now : s.heartsAt + gained * HEART_REGEN_MS }
}

/** Шинэ өдөр: өдрийн XP шинэчлэгдэж, даалгаврууд солигдоно */
function rollDay(s) {
  const d = today()
  let out = s
  if (s.todayDay !== d) out = { ...s, todayDay: d, todayXp: 0 }
  if (out.quests.day !== d) out = { ...out, quests: { day: d, list: questsForDay(d), progress: {}, claimed: {} } }
  return out
}

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

function addChest(s, tier, from) {
  return { ...s, chests: [...s.chests, { id: uid(), tier, at: Date.now(), from }] }
}

/** Даалгаврын тоолуур: combo нь дээд утга, бусад нь нийлбэр */
function addProgress(s, metric, n) {
  const cur = s.quests.progress[metric] || 0
  const next = metric === 'combo' ? Math.max(cur, n) : cur + n
  if (next === cur) return s
  return { ...s, quests: { ...s.quests, progress: { ...s.quests.progress, [metric]: next } } }
}

function bump(map, day, key, n = 1) {
  const cur = map[day] || { c: 0, w: 0 }
  return { ...map, [day]: { ...cur, [key]: cur[key] + n } }
}

function reducer(state, action) {
  switch (action.type) {
    case 'tick':
      return refillHearts(rollDay(state))

    case 'setName':
      return { ...state, name: action.name }

    case 'toggleSound':
      return { ...state, soundOn: !state.soundOn }

    case 'addMistake': {
      const mistakes = [action.entry, ...state.mistakes.filter((m) => m.key !== action.entry.key)].slice(0, 60)
      return { ...state, mistakes }
    }

    case 'clearMistake':
      return { ...state, mistakes: state.mistakes.filter((m) => m.key !== action.key) }

    /** Хариулт бүр: статистик + combo-ийн дээд үзүүлэлт */
    case 'answer': {
      const d = today()
      const key = action.correct ? 'c' : 'w'
      let q = rollDay(state)
      if (action.correct) {
        q = addProgress(q, 'correct', 1)
        q = addProgress(q, 'combo', action.combo || 0)
        if (action.hands) q = addProgress(q, 'code', 1)
      }
      return {
        ...q,
        stats: bump(state.stats, d, key),
        lifetime: {
          ...state.lifetime,
          correct: state.lifetime.correct + (action.correct ? 1 : 0),
          wrong: state.lifetime.wrong + (action.correct ? 0 : 1),
          bestCombo: Math.max(state.lifetime.bestCombo, action.combo || 0),
        },
      }
    }

    /** Алдсан асуултыг 1 → 3 → 7 хоногийн дараа дахин асууна */
    case 'srsFail': {
      const prev = state.srs[action.key]
      const entry = { step: 0, due: Date.now() + SRS_DAYS[0] * DAY_MS, lessonId: action.lessonId, exerciseIndex: action.exerciseIndex }
      return { ...state, srs: { ...state.srs, [action.key]: { ...prev, ...entry } } }
    }
    case 'srsPass': {
      const cur = state.srs[action.key]
      if (!cur || cur.due > Date.now()) return state // хугацаа болоогүй бол ахихгүй
      const step = cur.step + 1
      const srs = { ...state.srs }
      if (step >= SRS_DAYS.length) delete srs[action.key]
      else srs[action.key] = { ...cur, step, due: Date.now() + SRS_DAYS[step] * DAY_MS }
      return { ...state, srs }
    }

    case 'loseHeart': {
      const s = refillHearts(state)
      if (s.hearts <= 0) return s
      return { ...s, hearts: s.hearts - 1, heartsAt: s.hearts >= MAX_HEARTS ? Date.now() : s.heartsAt }
    }

    /** Очираар зүрх сэргээх: count=1 → 1 зүрх, 'all' → бүрэн */
    case 'buyHeart': {
      const s = refillHearts(state)
      if (s.hearts >= MAX_HEARTS) return s
      const all = action.count === 'all'
      const cost = all ? GEMS_REFILL_ALL : GEMS_PER_HEART
      if (s.gems < cost) return s
      const hearts = all ? MAX_HEARTS : Math.min(MAX_HEARTS, s.hearts + 1)
      return { ...s, gems: s.gems - cost, hearts, heartsAt: hearts >= MAX_HEARTS ? Date.now() : s.heartsAt }
    }

    case 'spendGems': {
      if (state.gems < action.amount) return state
      return {
        ...state,
        gems: state.gems - action.amount,
        lifetime: action.hint ? { ...state.lifetime, hints: state.lifetime.hints + 1 } : state.lifetime,
      }
    }

    case 'finishLesson': {
      const { lessonId, xp, perfect, gems, ephemeral, boss } = action
      let s = rollDay(state)
      const d = today()

      // цуваа (streak)
      let streak = s.streak
      if (s.lastDay !== d) {
        const gap = s.lastDay ? daysBetween(s.lastDay, d) : 999
        streak = gap === 1 ? s.streak + 1 : 1
      }

      // Дасгалын горимын түр хичээл замын явцад бүртгэгдэхгүй
      const prev = s.completed[lessonId]
      const completed = ephemeral
        ? s.completed
        : {
            ...s.completed,
            [lessonId]: {
              stars: Math.max(prev?.stars || 0, perfect ? 3 : xp > 0 ? 2 : 1),
              perfect: prev?.perfect || perfect,
              times: (prev?.times || 0) + 1,
              at: Date.now(),
            },
          }

      const history = { ...s.history, [d]: (s.history[d] || 0) + xp }

      s = addProgress(s, 'xp', xp)
      s = addProgress(s, 'lessons', 1)
      if (perfect) s = addProgress(s, 'perfect', 1)
      // Шагнал: алдаагүй хичээл → модон, boss → мөнгөн сандаг (давтлагад олгохгүй)
      if (!ephemeral && boss) s = addChest(s, 'silver', 'boss')
      else if (!ephemeral && perfect) s = addChest(s, 'wood', 'perfect')

      return {
        ...s,
        xp: s.xp + xp,
        todayXp: s.todayXp + xp,
        gems: s.gems + (gems || 0),
        streak,
        lastDay: d,
        completed,
        history,
        lifetime: { ...s.lifetime, lessons: s.lifetime.lessons + (ephemeral ? 0 : 1) },
      }
    }

    case 'solveProblem': {
      // XP once per problem; a smaller bonus for solving it again in another language
      const { id, lang, xp } = action
      const prev = state.solved[id]
      if (prev?.langs?.includes(lang)) return state
      const gain = prev ? Math.round(xp / 3) : xp
      const s = rollDay(state)
      const d = today()
      let streak = s.streak
      if (s.lastDay !== d) {
        const gap = s.lastDay ? daysBetween(s.lastDay, d) : 999
        streak = gap === 1 ? s.streak + 1 : 1
      }
      return {
        ...addProgress(s, 'xp', gain),
        xp: s.xp + gain,
        todayXp: s.todayXp + gain,
        streak,
        lastDay: d,
        history: { ...s.history, [d]: (s.history[d] || 0) + gain },
        solved: { ...s.solved, [id]: { langs: [...(prev?.langs || []), lang], at: Date.now() } },
      }
    }

    case 'claimQuest': {
      const s = rollDay(state)
      const q = s.quests.list.find((x) => x.id === action.id)
      if (!q || s.quests.claimed[q.id] || questProgress(q, s.quests.progress) < q.goal) return s
      let out = { ...s, gems: s.gems + q.gems, quests: { ...s.quests, claimed: { ...s.quests.claimed, [q.id]: true } } }
      if (out.quests.list.every((x) => out.quests.claimed[x.id])) out = addChest(out, 'gold', 'quests')
      return out
    }

    /** Сандаг нээх: үр дүнг (result) дуудагч тооцоолно, reducer цэвэр хэвээр */
    case 'openChest': {
      if (!state.chests.some((c) => c.id === action.id)) return state
      const cards = { ...state.cards }
      for (const k of action.result.cards) cards[k] = { n: (cards[k]?.n || 0) + 1, at: cards[k]?.at || Date.now() }
      return {
        ...state,
        chests: state.chests.filter((c) => c.id !== action.id),
        gems: state.gems + action.result.gems,
        cards,
      }
    }

    case 'unlock': {
      if (state.achievements[action.id]) return state
      return { ...state, achievements: { ...state.achievements, [action.id]: Date.now() }, gems: state.gems + 15 }
    }

    case 'setGoal':
      return { ...state, dailyGoal: action.goal }

    case 'reset':
      return rollDay({ ...makeInitial(), name: state.name, soundOn: state.soundOn })

    case 'hydrate':
      return rollDay(migrateState(action.state))

    default:
      return state
  }
}

function load() {
  try {
    const v2 = localStorage.getItem(KEY)
    if (v2) return rollDay(refillHearts(migrateState(JSON.parse(v2))))
    // Анх удаа: v1-ийн явцыг хэвээр нь шилжүүлнэ
    const v1 = localStorage.getItem(KEY_V1)
    if (v1) {
      const migrated = rollDay(refillHearts(migrateState(JSON.parse(v1))))
      try {
        localStorage.setItem(KEY, JSON.stringify(migrated))
      } catch {}
      return migrated
    }
  } catch {
    /* эвдэрсэн JSON — шинээр эхэлнэ, гэхдээ v1 түлхүүр хөндөгдөхгүй */
  }
  return rollDay(makeInitial())
}

const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {}
  }, [state])

  // Mirror progress to the account so it follows the user across devices.
  useCloudMirror({
    key: 'fullstack-progress',
    value: state,
    apply: (v) => dispatch({ type: 'hydrate', state: v }),
    score: (v) => (v?.xp || 0) + Object.keys(v?.completed || {}).length,
  })

  useEffect(() => {
    const id = setInterval(() => dispatch({ type: 'tick' }), 5000)
    return () => clearInterval(id)
  }, [])

  const derived = useMemo(() => {
    const doneCount = PATH.filter((l) => state.completed[l.id]).length
    // Замын түгжээ: өмнөх зогсоол дуусмагц дараагийнх нээгдэнэ
    const unlocked = new Set()
    for (let i = 0; i < PATH.length; i++) {
      const l = PATH[i]
      if (i === 0) unlocked.add(l.id)
      else if (state.completed[PATH[i - 1].id]) unlocked.add(l.id)
    }
    const currentIndex = PATH.findIndex((l) => !state.completed[l.id])
    return {
      doneCount,
      unlocked,
      currentIndex: currentIndex === -1 ? PATH.length - 1 : currentIndex,
      currentLesson: PATH[currentIndex === -1 ? PATH.length - 1 : currentIndex],
      totalCount: PATH.length,
      earned: ACHIEVEMENTS.filter((a) => state.achievements[a.id]),
    }
  }, [state.completed, state.achievements])

  const value = useMemo(() => ({ state, dispatch, ...derived }), [state, derived])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore must be used inside StoreProvider')
  return v
}
