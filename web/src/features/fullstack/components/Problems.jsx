import { useEffect, useMemo, useState } from 'react'
import CodeEditor from './CodeEditor.jsx'
import Md from './Md.jsx'
import { PROBLEMS, SQL_PROBLEMS, TOPICS } from '../data/problems.js'
import { SAMPLE_DB } from '../data/labExamples.js'
import { preloadPython, runJs, runPython, runSql, sqlMatches } from '../lib/sandbox.js'
import { useStore } from '../state/store.jsx'
import { sfx } from '../lib/sound.js'

const XP_BY_DIFF = { 1: 20, 2: 35, 3: 50 }
const DIFF_LABEL = { 1: 'Амархан', 2: 'Дунд', 3: 'Хэцүү' }
const CODE_KEY = 'fs-problem-code-v1'

const ALL = [...PROBLEMS, ...SQL_PROBLEMS.map((p) => ({ ...p, topic: 'SQL', sql: true }))]

function loadCode() {
  try {
    return JSON.parse(localStorage.getItem(CODE_KEY) || '{}')
  } catch {
    return {}
  }
}

/** Дадлагын бодлогууд: жагсаалт ба бодлого бодох орчин. */
export default function Problems() {
  const { state } = useStore()
  const [openId, setOpenId] = useState(null)
  const [topic, setTopic] = useState('Бүгд')
  const [diff, setDiff] = useState(0)
  const open = ALL.find((p) => p.id === openId)

  const list = useMemo(() => ALL.filter((p) => (topic === 'Бүгд' || p.topic === topic) && (!diff || p.diff === diff)), [topic, diff])
  const solvedCount = ALL.filter((p) => state.solved[p.id]).length

  if (open) return <ProblemView p={open} onBack={() => setOpenId(null)} onNext={() => {
    const i = ALL.findIndex((x) => x.id === open.id)
    const next = ALL.slice(i + 1).find((x) => !state.solved[x.id]) ?? ALL[i + 1]
    setOpenId(next?.id ?? null)
  }} />

  return (
    <div className="screen screen-wide">
      <div className="eyebrow">Practice</div>
      <h1 className="h1">Бодлого</h1>
      <p className="sub">
        Бодит программчлалын бодлогууд — JavaScript, Python, SQL. Код чинь тест кейсүүдээр (нуугдмал тестүүд ч бий) шалгагдана. Бодсон: <b>{solvedCount}</b> / {ALL.length}
      </p>

      <div className="prob-filters" role="group" aria-label="Сэдэв">
        {['Бүгд', ...TOPICS].map((t) => (
          <button key={t} className={topic === t ? 'on' : ''} onClick={() => setTopic(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="prob-filters" role="group" aria-label="Түвшин" style={{ marginTop: 0 }}>
        {[0, 1, 2, 3].map((d) => (
          <button key={d} className={diff === d ? 'on' : ''} onClick={() => setDiff(d)}>
            {d ? DIFF_LABEL[d] : 'Бүх түвшин'}
          </button>
        ))}
      </div>

      <div className="prob-list">
        {list.map((p) => {
          const s = state.solved[p.id]
          return (
            <button key={p.id} className="prob-item" onClick={() => { sfx.tap(); setOpenId(p.id) }}>
              <span aria-hidden>{s ? '✅' : '⬜'}</span>
              <span className="t">
                {p.title}
                <div className="m">
                  {p.topic}
                  {s && ` · ${s.langs.map((l) => (l === 'python' ? 'Python' : l === 'sql' ? 'SQL' : 'JS')).join(', ')}`}
                </div>
              </span>
              <span className={`diff diff-${p.diff}`}>{DIFF_LABEL[p.diff]}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ProblemView({ p, onBack, onNext }) {
  const { state, dispatch } = useStore()
  const [lang, setLang] = useState(p.sql ? 'sql' : 'js')
  const [codes, setCodes] = useState(loadCode)
  const [out, setOut] = useState(null)
  const [busy, setBusy] = useState(false)
  const [hints, setHints] = useState(0)
  const [showSolution, setShowSolution] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const key = `${p.id}:${lang}`
  const spec = p.sql ? null : lang === 'python' ? p.py : p.js
  const starter = p.sql ? '-- SQL асуулгаа энд бич\nSELECT ' : spec.starter
  const code = codes[key] ?? starter
  const solved = state.solved[p.id]?.langs?.includes(lang)

  useEffect(() => {
    if (lang === 'python') preloadPython()
  }, [lang])
  useEffect(() => {
    setOut(null)
    setShowSolution(false)
  }, [lang, p.id])

  const setCode = (v) =>
    setCodes((c) => {
      const next = { ...c, [key]: v }
      try {
        localStorage.setItem(CODE_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })

  const run = async (all) => {
    if (busy) return
    setBusy(true)
    try {
      let res
      if (p.sql) {
        const [mine, ref] = await Promise.all([runSql({ source: code, setup: SAMPLE_DB }), runSql({ source: p.solution, setup: SAMPLE_DB })])
        const last = mine.tables?.[mine.tables.length - 1]
        const want = ref.tables?.[ref.tables.length - 1]
        const ok = !mine.error && sqlMatches(last, want?.rows ?? [], { ordered: p.ordered })
        res = { ...mine, sql: true, want, ok }
      } else {
        const cases = all ? p.cases : p.cases.filter((c) => !c.hidden)
        res = await (lang === 'python' ? runPython : runJs)({ source: code, fn: spec.fn, cases })
        res.ok = !res.error && res.results.length > 0 && res.results.every((r) => r.pass)
      }
      setOut({ ...res, all })
      if (all) setSubmitted(true)
      if (res.ok) sfx.complete()
      else sfx.wrong()
      if (all && res.ok) dispatch({ type: 'solveProblem', id: p.id, lang, xp: XP_BY_DIFF[p.diff] })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="screen screen-wide">
      <button className="btn btn-ghost lab-small" onClick={onBack}>
        ← Бодлогууд
      </button>
      <div className="row mt-12" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <h1 className="h1" style={{ margin: 0, flex: 1 }}>
          {p.title}
        </h1>
        <span className={`diff diff-${p.diff}`}>{DIFF_LABEL[p.diff]}</span>
        {solved && <span className="pill green">✅ Бодсон</span>}
      </div>

      <div className="prob-brief">
        <Md text={p.brief} />
        {p.sql && (
          <p className="faint lab-small" style={{ padding: 0, marginTop: 8 }}>
            Хүснэгтүүд: <code>students(id, name, age, city)</code>, <code>courses(id, title, credits)</code>, <code>enrollments(student_id, course_id, grade)</code>
          </p>
        )}
      </div>

      {!p.sql && (
        <div className="prob-langs">
          {[
            ['js', 'JavaScript'],
            ['python', 'Python'],
          ].map(([id, label]) => (
            <button key={id} className={`btn ${lang === id ? 'btn-blue' : 'btn-ghost'} lab-small`} onClick={() => setLang(id)}>
              {label} {state.solved[p.id]?.langs?.includes(id) ? '✓' : ''}
            </button>
          ))}
        </div>
      )}

      <CodeEditor lang={lang} value={code} onChange={setCode} onRun={() => run(false)} minRows={12} />

      <div className="code-actions">
        <button className="btn btn-ghost" onClick={() => run(false)} disabled={busy}>
          {busy ? '⏳' : '▶'} Ажиллуулах{p.sql ? '' : ' (жишээ тест)'}
        </button>
        <button className="btn btn-blue" onClick={() => run(true)} disabled={busy}>
          ✔ Илгээх{p.sql ? '' : ' (бүх тест)'}
        </button>
        <button className="btn btn-ghost" onClick={() => setHints((h) => Math.min(p.hints.length, h + 1))} disabled={hints >= p.hints.length}>
          💡 Сануулга ({hints}/{p.hints.length})
        </button>
        <button
          className="btn btn-ghost"
          disabled={!submitted && hints < p.hints.length}
          title={!submitted && hints < p.hints.length ? 'Эхлээд нэг удаа илгээх эсвэл бүх сануулгыг үзэх' : undefined}
          onClick={() => setShowSolution((v) => !v)}
        >
          👀 Шийдэл
        </button>
        <button className="btn btn-ghost" onClick={() => setCode(starter)}>
          ↺ Эхнээс
        </button>
      </div>

      {hints > 0 && (
        <div className="hint-box">
          <ol style={{ margin: 0, paddingLeft: 18 }}>
            {p.hints.slice(0, hints).map((h) => (
              <li key={h}>
                <Md text={h} />
              </li>
            ))}
          </ol>
        </div>
      )}

      {showSolution && (
        <div className="mt-12">
          <div className="faint lab-small" style={{ padding: '4px 0' }}>Нэг боломжит шийдэл — уншаад ойлгосныхоо дараа өөрөө дахин бичиж үзээрэй.</div>
          <CodeEditor lang={lang} value={p.sql ? p.solution : spec.solution} onChange={() => {}} readOnly minRows={6} />
        </div>
      )}

      {out && <Result out={out} p={p} />}

      {out?.ok && out.all && (
        <div className="row mt-12" style={{ gap: 8 }}>
          <span className="pill green">+{solved && state.solved[p.id]?.langs?.length > 1 ? Math.round(XP_BY_DIFF[p.diff] / 3) : XP_BY_DIFF[p.diff]} XP</span>
          <button className="btn btn-blue" onClick={onNext}>
            Дараагийн бодлого →
          </button>
        </div>
      )}
    </div>
  )
}

function Table({ t }) {
  if (!t) return <p className="faint lab-small">Үр дүн алга.</p>
  return (
    <div className="lab-table-wrap">
      <table className="lab-table">
        <thead>
          <tr>{t.columns.map((c) => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {t.rows.map((r, j) => (
            <tr key={j}>{r.map((v, k) => <td key={k}>{v === null ? <i>NULL</i> : String(v)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Result({ out, p }) {
  if (out.sql) {
    if (out.error) return <div className="err-box">{out.error}</div>
    const mine = out.tables?.[out.tables.length - 1]
    return (
      <div className="mt-12">
        <div className={`pill ${out.ok ? 'green' : 'red'}`}>{out.ok ? '✅ Зөв' : '❌ Хүлээгдэж буй үр дүнтэй таарахгүй байна'}</div>
        <div className="lab-web mt-8">
          <div>
            <div className="faint lab-small">Чиний үр дүн</div>
            <Table t={mine} />
          </div>
          {!out.ok && (
            <div>
              <div className="faint lab-small">Хүлээгдэж буй{p.ordered ? ' (дараалал чухал)' : ''}</div>
              <Table t={out.want} />
            </div>
          )}
        </div>
      </div>
    )
  }
  const passed = out.results.filter((r) => r.pass).length
  return (
    <div className="mt-12">
      {out.logs?.length > 0 && <pre className="console-out">{out.logs.map((l) => l.text).join('\n')}</pre>}
      {out.error ? (
        <div className="err-box" style={{ whiteSpace: 'pre-wrap' }}>{out.error}</div>
      ) : (
        <>
          <div className={`pill ${out.ok ? 'green' : 'red'}`}>
            {passed} / {out.results.length} тест{out.all ? ' (нуугдмал тест орсон)' : ''}
          </div>
          <div className="tests">
            {out.results.map((r, i) => (
              <div key={i} className={`test-row ${r.pass ? 'pass' : 'fail'}`}>
                <span>{r.pass ? '✅' : '❌'}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ wordBreak: 'break-word' }}>{r.hidden ? `Нуугдмал тест #${i + 1}` : r.label}</div>
                  {!r.pass && !r.hidden && (
                    <div className="test-detail">
                      хүлээсэн: {r.expect} · буцаасан: {r.got}
                    </div>
                  )}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
