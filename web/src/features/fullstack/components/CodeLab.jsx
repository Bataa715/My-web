import { useEffect, useMemo, useRef, useState } from 'react'
import CodeEditor from './CodeEditor.jsx'
import { LAB_EXAMPLES, SAMPLE_DB } from '../data/labExamples.js'
import { htmlDocument, onPythonStatus, preloadPython, pythonStatus, runJs, runPython, runSql } from '../lib/sandbox.js'
import { sfx } from '../lib/sound.js'

const LANGS = [
  { id: 'js', label: 'JavaScript', ext: 'js' },
  { id: 'python', label: 'Python', ext: 'py' },
  { id: 'web', label: 'HTML · CSS · JS', ext: 'html' },
  { id: 'sql', label: 'SQL', ext: 'sql' },
]
const STORE_KEY = 'fs-lab-v1'

function initial() {
  const base = {
    lang: 'js',
    js: { code: LAB_EXAMPLES.js[0].code, stdin: '' },
    python: { code: LAB_EXAMPLES.python[0].code, stdin: '' },
    web: { html: LAB_EXAMPLES.web[0].html, css: LAB_EXAMPLES.web[0].css, js: LAB_EXAMPLES.web[0].js },
    sql: { code: LAB_EXAMPLES.sql[0].code, setup: SAMPLE_DB },
  }
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    if (saved && typeof saved === 'object') return { ...base, ...saved }
  } catch {
    /* private mode */
  }
  return base
}

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

/** Код бичиж шууд ажиллуулах орчин — JavaScript, Python, HTML/CSS/JS, SQL. */
export default function CodeLab() {
  const [s, setS] = useState(initial)
  const [out, setOut] = useState(null)
  const [running, setRunning] = useState(false)
  const [webTab, setWebTab] = useState('html')
  const [preview, setPreview] = useState('')
  const [webLogs, setWebLogs] = useState([])
  const [showSetup, setShowSetup] = useState(false)
  const [py, setPy] = useState(pythonStatus())
  const frame = useRef(null)
  const lang = s.lang

  useEffect(() => onPythonStatus(setPy), [])
  useEffect(() => {
    if (lang === 'python') preloadPython()
  }, [lang])
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(s))
      } catch {
        /* ignore */
      }
    }, 400)
    return () => clearTimeout(t)
  }, [s])

  // console output from the preview iframe
  useEffect(() => {
    const onMsg = (e) => {
      if (e.source !== frame.current?.contentWindow || !e.data?.__lab) return
      setWebLogs((l) => [...l.slice(-199), { level: e.data.level, text: e.data.text }])
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [])

  const update = (patch) => setS((p) => ({ ...p, [lang]: { ...p[lang], ...patch } }))

  const run = async () => {
    if (running) return
    sfx.tap()
    if (lang === 'web') {
      setWebLogs([])
      setPreview(htmlDocument(s.web.html, s.web.css, s.web.js))
      return
    }
    setRunning(true)
    try {
      if (lang === 'js') setOut(await runJs({ source: s.js.code, stdin: s.js.stdin, timeoutMs: 5000 }))
      if (lang === 'python') setOut(await runPython({ source: s.python.code, stdin: s.python.stdin, timeoutMs: 10000 }))
      if (lang === 'sql') setOut(await runSql({ source: s.sql.code, setup: s.sql.setup }))
    } finally {
      setRunning(false)
    }
  }

  // HTML preview updates as you type
  useEffect(() => {
    if (lang !== 'web') return
    const t = setTimeout(() => {
      setWebLogs([])
      setPreview(htmlDocument(s.web.html, s.web.css, s.web.js))
    }, 500)
    return () => clearTimeout(t)
  }, [lang, s.web])

  const examples = LAB_EXAMPLES[lang]
  const loadExample = (i) => {
    const ex = examples[i]
    if (!ex) return
    if (lang === 'web') update({ html: ex.html, css: ex.css, js: ex.js })
    else update({ code: ex.code, ...(ex.stdin !== undefined ? { stdin: ex.stdin } : {}) })
    setOut(null)
  }

  const fileText = useMemo(
    () => (lang === 'web' ? htmlDocument(s.web.html, s.web.css, s.web.js) : s[lang].code),
    [lang, s]
  )

  return (
    <div className="screen screen-wide lab">
      <div className="eyebrow">Compiler</div>
      <h1 className="h1">Код лаборатори</h1>
      <p className="sub">Код бичээд шууд ажиллуул. Бүх зүйл таны browser дотор ажиллана — сервер рүү юу ч илгээгдэхгүй.</p>

      <div className="lab-langs" role="tablist" aria-label="Хэл">
        {LANGS.map((l) => (
          <button
            key={l.id}
            role="tab"
            aria-selected={lang === l.id}
            className={`btn ${lang === l.id ? 'btn-blue' : 'btn-ghost'}`}
            onClick={() => {
              setS((p) => ({ ...p, lang: l.id }))
              setOut(null)
            }}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div className="lab-bar">
        <select className="lab-select" value="" onChange={(e) => loadExample(Number(e.target.value))} aria-label="Жишээ">
          <option value="" disabled>
            📚 Жишээ сонгох…
          </option>
          {examples.map((ex, i) => (
            <option key={ex.title} value={i}>
              {ex.title}
            </option>
          ))}
        </select>
        <button className="btn btn-ghost" onClick={() => download(`main.${LANGS.find((l) => l.id === lang).ext}`, fileText)}>
          ⬇ Татах
        </button>
        <button className="btn btn-blue lab-run" onClick={run} disabled={running}>
          {running ? (lang === 'python' && py !== 'ready' ? '⏳ Python ачаалж байна…' : '⏳ Ажиллаж байна…') : lang === 'web' ? '↻ Шинэчлэх' : '▶ Ажиллуулах'}
        </button>
      </div>

      {lang === 'python' && py === 'loading' && <p className="faint lab-note">Python (Pyodide, ≈10 MB) анх удаа ачаалж байна — дараагийн удаа шууд ажиллана.</p>}

      {lang === 'web' ? (
        <div className="lab-web">
          <div>
            <div className="lab-tabs">
              {['html', 'css', 'js'].map((t) => (
                <button key={t} className={webTab === t ? 'on' : ''} onClick={() => setWebTab(t)}>
                  {t.toUpperCase()}
                </button>
              ))}
            </div>
            <CodeEditor
              key={webTab}
              lang={webTab === 'js' ? 'js' : webTab}
              value={s.web[webTab]}
              onChange={(v) => update({ [webTab]: v })}
              onRun={run}
              minRows={16}
              label={`${webTab.toUpperCase()} код`}
            />
          </div>
          <div>
            <iframe ref={frame} title="Үр дүн" className="lab-frame" sandbox="allow-scripts allow-modals allow-forms" srcDoc={preview} />
            <Console logs={webLogs} />
          </div>
        </div>
      ) : (
        <>
          <CodeEditor lang={lang} value={s[lang].code} onChange={(v) => update({ code: v })} onRun={run} minRows={14} />
          {lang === 'sql' ? (
            <div className="mt-8">
              <button className="btn btn-ghost lab-small" onClick={() => setShowSetup((v) => !v)}>
                {showSetup ? '▲' : '▼'} Өгөгдлийн сан (students, courses, enrollments)
              </button>
              {showSetup && (
                <div className="mt-8">
                  <CodeEditor lang="sql" value={s.sql.setup} onChange={(v) => update({ setup: v })} minRows={8} label="Өгөгдлийн сангийн скрипт" />
                  <button className="btn btn-ghost lab-small mt-8" onClick={() => update({ setup: SAMPLE_DB })}>
                    ↺ Анхны өгөгдөл
                  </button>
                </div>
              )}
            </div>
          ) : (
            <label className="lab-stdin">
              <span>Оролт (stdin) — {lang === 'python' ? 'input()' : 'prompt()'} мөр бүрээс уншина</span>
              <textarea value={s[lang].stdin} onChange={(e) => update({ stdin: e.target.value })} rows={2} spellCheck={false} />
            </label>
          )}
          {out && <Output out={out} lang={lang} />}
        </>
      )}

      <div className="faint lab-note">Ctrl/Cmd+Enter — ажиллуулах · Tab — догол · Ctrl+/ — тайлбар болгох · Хугацаа хэтэрвэл (хязгааргүй давталт) автоматаар зогсооно.</div>
    </div>
  )
}

function Console({ logs }) {
  if (!logs.length) return null
  return (
    <pre className="console-out">
      {logs.map((l, i) => (
        <div key={i} className={`log-${l.level}`}>
          {l.text}
        </div>
      ))}
    </pre>
  )
}

function Output({ out, lang }) {
  if (lang === 'sql') {
    if (out.error) return <div className="err-box">{out.error}</div>
    return (
      <div className="mt-12">
        {out.tables?.length ? (
          out.tables.map((t, i) => (
            <div key={i} className="lab-table-wrap">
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
              <div className="faint lab-small">{t.rows.length} мөр</div>
            </div>
          ))
        ) : (
          <p className="faint">Амжилттай ({out.changes ?? 0} мөр өөрчлөгдсөн).</p>
        )}
      </div>
    )
  }
  return (
    <div className="mt-12">
      <Console logs={out.logs || []} />
      {!out.error && !out.logs?.length && <p className="faint lab-small">Гаралт алга — console.log / print ашиглаарай.</p>}
      {out.error && <div className="err-box" style={{ whiteSpace: 'pre-wrap' }}>{out.error}</div>}
      {out.ms != null && !out.error && <div className="faint lab-small mt-8">{out.ms.toFixed(0)} мс</div>}
    </div>
  )
}
