import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { UNITS } from '../data/curriculum.js'
import { COURSES } from '../data/courses.js'
import { useStore, today } from '../state/store.jsx'

const DAY_NAMES = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя']

function lastDays(n) {
  const out = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(now)
    x.setDate(now.getDate() - i)
    const key = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
    out.push({ key, label: DAY_NAMES[x.getDay()] })
  }
  return out
}

const AXIS = { fontSize: 11, fill: 'var(--text-dim)' }
const TIP = {
  contentStyle: { background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 0, fontSize: 12, color: 'var(--text)' },
  labelStyle: { fontWeight: 800 },
  cursor: { fill: 'rgba(128,128,128,.12)' },
}

function Chart({ title, sub, children, label }) {
  return (
    <div className="card mt-12">
      <div className="eyebrow">{title}</div>
      {sub && <div className="faint" style={{ fontSize: 12, margin: '2px 0 6px' }}>{sub}</div>}
      <div className="chart-box" role="img" aria-label={label}>
        {children}
      </div>
    </div>
  )
}

export default function ProfileCharts() {
  const { state } = useStore()
  const t = today()

  const week = useMemo(
    () =>
      lastDays(7).map((d) => {
        const s = state.stats[d.key] || { c: 0, w: 0 }
        const total = s.c + s.w
        return { name: d.label, xp: state.history[d.key] || 0, acc: total ? Math.round((s.c / total) * 100) : null, today: d.key === t }
      }),
    [state.history, state.stats, t],
  )

  const courses = useMemo(
    () =>
      COURSES.map((c) => {
        const lessons = UNITS.filter((u) => c.units.includes(u.id)).flatMap((u) => u.lessons)
        const done = lessons.filter((l) => state.completed[l.id]).length
        return { name: c.title, pct: lessons.length ? Math.round((done / lessons.length) * 100) : 0, done, total: lessons.length }
      }),
    [state.completed],
  )

  const { correct, wrong } = state.lifetime
  const accAll = correct + wrong ? Math.round((correct / (correct + wrong)) * 100) : 0

  return (
    <>
      <div className="grid-3 mt-12">
        <div className="tile">
          <div className="k">Нарийвчлал</div>
          <div className="v" style={{ color: 'var(--green)' }}>{accAll}%</div>
        </div>
        <div className="tile">
          <div className="k">Дээд цуваа</div>
          <div className="v">⚡ {state.lifetime.bestCombo}</div>
        </div>
        <div className="tile">
          <div className="k">Нийт хариулт</div>
          <div className="v">{correct + wrong}</div>
        </div>
      </div>

      <Chart title="XP — сүүлийн 7 хоног" label={`7 хоногийн XP: ${week.map((d) => `${d.name} ${d.xp}`).join(', ')}`}>
        <ResponsiveContainer width="100%" height={170}>
          <BarChart data={week} margin={{ top: 14, right: 4, left: -22, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--line-soft)" />
            <XAxis dataKey="name" tick={AXIS} tickLine={false} axisLine={false} />
            <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
            <ReferenceLine y={state.dailyGoal} stroke="var(--amber)" strokeDasharray="4 3" />
            <Tooltip {...TIP} formatter={(v) => [`${v} XP`, 'XP']} />
            <Bar dataKey="xp" fill="var(--green)" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
        <div className="faint" style={{ fontSize: 11 }}>Шар зураас — өдрийн зорилт ({state.dailyGoal} XP)</div>
      </Chart>

      <Chart title="Нарийвчлал — өдөр бүр" label={`Өдөр бүрийн нарийвчлал: ${week.map((d) => `${d.name} ${d.acc ?? 'өгөгдөлгүй'}`).join(', ')}`}>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={week} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--line-soft)" />
            <XAxis dataKey="name" tick={AXIS} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tick={AXIS} tickLine={false} axisLine={false} unit="%" />
            <Tooltip {...TIP} formatter={(v) => [`${v}%`, 'Нарийвчлал']} />
            <Line type="monotone" dataKey="acc" stroke="var(--blue)" strokeWidth={2.5} dot={{ r: 3 }} connectNulls isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </Chart>

      <Chart title="Курс бүрийн явц" label={`Курсийн явц: ${courses.map((c) => `${c.name} ${c.pct}%`).join(', ')}`}>
        <ResponsiveContainer width="100%" height={courses.length * 34 + 16}>
          <BarChart data={courses} layout="vertical" margin={{ top: 0, right: 34, left: 0, bottom: 0 }}>
            <XAxis type="number" domain={[0, 100]} hide />
            <YAxis type="category" dataKey="name" width={96} tick={AXIS} tickLine={false} axisLine={false} />
            <Tooltip {...TIP} formatter={(v, _n, p) => [`${p.payload.done}/${p.payload.total} (${v}%)`, 'Зогсоол']} />
            <Bar dataKey="pct" fill="var(--amber)" background={{ fill: 'var(--surface-2)' }} label={{ position: 'right', fontSize: 11, fill: 'var(--text-dim)', formatter: (v) => `${v}%` }} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </Chart>
    </>
  )
}
