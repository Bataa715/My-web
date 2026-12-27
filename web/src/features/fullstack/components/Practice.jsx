import { useMemo } from 'react'
import { AiDrill } from '@/features/learn-ai/AiHelp'
import { motion } from 'framer-motion'
import { PATH, LESSON_BY_ID } from '../data/curriculum.js'
import { useStore } from '../state/store.jsx'
import { sfx } from '../lib/sound.js'

/**
 * Дасгалын горимд ашиглах дасгал бүр эх хичээлээ хамт зөөнө (srcKey).
 * Ингэснээр давтаж зөв хариулбал «Алдааны дэвтэр»-ээс арилна.
 */
function tagged(lesson, ex, i) {
  return {
    ...ex,
    srcKey: `${lesson.id}:${i}`,
    srcLesson: lesson.id,
    srcTitle: lesson.title,
    srcIndex: i,
  }
}

// Гар ажиллагаатай (удаан) төрлүүд тусдаа «Кодын дасгал»-д, бусад нь холимог давталтад орно
const HANDS_ON = new Set(['code', 'livehtml', 'terminal'])
const QUICK_BLOCKED = new Set([...HANDS_ON, 'speed'])

/** Хурдан асуултуудаас 60 секундийн спид дасгал угсарна (choice + tf) */
function toSpeedExercise(pool) {
  const questions = pool
    .map((e) => {
      if (e.t === 'choice') return { q: e.q, options: e.options, a: e.a }
      if (e.t === 'tf') return { q: e.q, options: ['Үнэн', 'Худал'], a: e.a ? 0 : 1 }
      return null
    })
    .filter(Boolean)
  return questions.length >= 10
    ? { t: 'speed', q: '60 секундийн спид', seconds: 60, target: Math.min(10, Math.floor(questions.length * 0.5)), questions, why: 'Хурдан давтлага — мэдлэг автомат болтол.' }
    : null
}

/** Санамсаргүй холимог дасгал бүхий түр хичээл угсарна */
function buildMix(pool, size, title, icon, subtitle) {
  const picked = []
  const copy = [...pool]
  while (picked.length < size && copy.length) {
    picked.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0])
  }
  return {
    id: `mix-${Date.now()}`,
    kind: 'review',
    icon,
    title,
    subtitle,
    ephemeral: true,
    unit: { town: 'Дасгалын талбай', hue: 200 },
    teach: {
      lead: 'Энэ бол **дасгалын хичээл** — замын түгжээнд нөлөөлөхгүй, гэхдээ XP бүрэн олгоно.',
      sections: [
        {
          h: 'Хэрхэн ажиллах вэ',
          list: [
            `Санамсаргүй сонгосон **${picked.length} даалгавар**.`,
            'Зөв хариулсан асуулт **Алдааны дэвтрээс** арилна.',
            'Асуулт аль хичээлээс гарсныг мартсан бол **Дэвтэр** табаас тухайн хичээлээ бүтнээр нь уншиж болно.',
          ],
        },
      ],
    },
    exercises: picked,
  }
}

export default function Practice({ onOpen }) {
  const { state } = useStore()

  const doneLessons = useMemo(() => PATH.filter((l) => state.completed[l.id]), [state.completed])

  const quizPool = useMemo(
    () => doneLessons.flatMap((l) => l.exercises.map((e, i) => tagged(l, e, i)).filter((e) => !QUICK_BLOCKED.has(e.t))),
    [doneLessons],
  )

  const codePool = useMemo(
    () => doneLessons.flatMap((l) => l.exercises.map((e, i) => tagged(l, e, i)).filter((e) => HANDS_ON.has(e.t))),
    [doneLessons],
  )

  const speedEx = useMemo(() => toSpeedExercise(quizPool), [quizPool])

  const mistakes = useMemo(
    () =>
      state.mistakes
        .map((m) => {
          const lesson = LESSON_BY_ID[m.lessonId]
          // Lessons get edited over time: trust the saved question text over the saved position
          let index = m.exerciseIndex
          if (m.q && lesson?.exercises?.[index]?.q !== m.q) index = lesson?.exercises?.findIndex((e) => e.q === m.q) ?? -1
          const ex = index >= 0 ? lesson?.exercises?.[index] : null
          return ex ? { ...m, exerciseIndex: index, ex: tagged(lesson, ex, index) } : null
        })
        .filter(Boolean),
    [state.mistakes],
  )

  // Spaced repetition: хугацаа нь болсон (1/3/7 хоног) асуултууд
  const dueSrs = useMemo(() => {
    const now = Date.now()
    return Object.entries(state.srs)
      .filter(([, v]) => v.due <= now)
      .map(([key, v]) => {
        const lesson = LESSON_BY_ID[v.lessonId]
        const ex = lesson?.exercises?.[v.exerciseIndex]
        return ex ? tagged(lesson, ex, v.exerciseIndex) : null
      })
      .filter(Boolean)
  }, [state.srs])

  const cards = [
    {
      id: 'srs',
      icon: '🧠',
      title: 'Хугацаат давталт',
      desc: dueSrs.length
        ? `${dueSrs.length} асуулт давтах цаг болсон (1·3·7 хоног)`
        : `Одоогоор давтах зүйл алга${Object.keys(state.srs).length ? ` · ${Object.keys(state.srs).length} төлөвлөгдсөн` : ''}`,
      disabled: dueSrs.length === 0,
      build: () => buildMix(dueSrs, Math.min(12, dueSrs.length), 'Хугацаат давталт', '🧠', 'Мартахаас өмнө'),
    },
    {
      id: 'mistakes',
      icon: '🩹',
      title: 'Алдааны дэвтэр',
      desc: mistakes.length ? `${mistakes.length} алдсан асуулт хүлээж байна` : 'Одоохондоо алдаа алга',
      disabled: mistakes.length === 0,
      build: () =>
        buildMix(mistakes.map((m) => m.ex), Math.min(12, mistakes.length), 'Алдааны дэвтэр', '🩹', 'Алдсан асуултууд'),
    },
    {
      id: 'mix',
      icon: '🎲',
      title: 'Холимог давталт',
      desc: quizPool.length ? `${quizPool.length} асуултаас 10-ыг санамсаргүй` : 'Эхлээд нэг хичээл дуусга',
      disabled: quizPool.length < 4,
      build: () => buildMix(quizPool, Math.min(10, quizPool.length), 'Холимог давталт', '🎲', 'Санамсаргүй асуултууд'),
    },
    {
      id: 'speed',
      icon: '⚡',
      title: '60 секундийн спид',
      desc: speedEx ? `Аль болох олон асуулт — зорилт ${speedEx.target} зөв` : 'Дор хаяж 10 хурдан асуулт нээгдсэн байх ёстой',
      disabled: !speedEx,
      build: () => buildMix([speedEx], 1, '60 секундийн спид', '⚡', 'Хурд ба нарийвчлал'),
    },
    {
      id: 'code',
      icon: '⌨️',
      title: 'Гар ажиллагаатай дасгал',
      desc: codePool.length ? `${codePool.length} код / терминал / HTML даалгавар` : 'Эхлээд кодын зогсоол дуусга',
      disabled: codePool.length === 0,
      build: () => buildMix(codePool, Math.min(3, codePool.length), 'Кодын дасгал', '⌨️', 'Гараа халаа'),
    },
    {
      id: 'boss',
      icon: '👑',
      title: 'Шалгалтын бэлтгэл',
      desc: quizPool.length >= 8 ? '15 асуулт — эцсийн шалгалтын хэв маягаар' : 'Дор хаяж 8 асуулт нээгдсэн байх ёстой',
      disabled: quizPool.length < 8,
      build: () => buildMix(quizPool, Math.min(15, quizPool.length), 'Шалгалтын бэлтгэл', '👑', 'Хатуу горим'),
    },
  ]

  return (
    <div className="screen">
      <div className="eyebrow">Дасгал</div>
      <h1 className="h1">Давталтын талбай</h1>
      <p className="sub">
        Дуусгасан зогсоолуудаас асуулт татаж давтана. Явцын түгжээнд нөлөөлөхгүй ч XP бүрэн олгоно.
      </p>

      <div className="grid-2 mt-24">
        {cards.map((c, i) => (
          <motion.button
            key={c.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="card"
            style={{
              textAlign: 'left',
              opacity: c.disabled ? 0.45 : 1,
              cursor: c.disabled ? 'not-allowed' : 'pointer',
            }}
            disabled={c.disabled}
            onClick={() => {
              sfx.tap()
              onOpen(c.build())
            }}
          >
            <div style={{ fontSize: 32, lineHeight: 1 }}>{c.icon}</div>
            <div className="h2 mt-8" style={{ fontSize: 17 }}>
              {c.title}
            </div>
            <div className="sub" style={{ fontSize: 13 }}>
              {c.desc}
            </div>
          </motion.button>
        ))}
      </div>

      {mistakes.length > 0 && (
        <AiDrill
          className="mt-32 card-flat"
          course="fullstack"
          title="Full Stack давтлага"
          topics={[...new Set(mistakes.map((m) => m.lessonTitle))].slice(0, 6)}
          mistakes={mistakes.slice(0, 8).map((m) => m.q)}
        />
      )}

      {mistakes.length > 0 && (
        <>
          <h2 className="h2 mt-32">Сүүлд алдсан</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {mistakes.slice(0, 10).map((m) => (
              <div className="card-flat" key={m.key}>
                <div className="stop-kind">{m.lessonTitle}</div>
                <div style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.4, marginTop: 2 }}>{m.q}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {doneLessons.length === 0 && (
        <div className="empty-state mt-24">
          <div className="e">🛣️</div>
          Эхлээд «Аялал» хэсгээс нэг зогсоол дуусга — дараа нь энд давтах зүйл гарч ирнэ.
        </div>
      )}
    </div>
  )
}
