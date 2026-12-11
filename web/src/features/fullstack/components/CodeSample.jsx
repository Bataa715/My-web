import { useState } from 'react'
import { runJs, runPython } from '../lib/sandbox.js'

/** Lesson code sample with a Run button: theory you can execute on the spot. */
export default function CodeSample({ code }) {
  const { lang = 'js', src, run = true, title } = code
  const [out, setOut] = useState(null)
  const [busy, setBusy] = useState(false)
  const canRun = run && (lang === 'js' || lang === 'python')

  const go = async () => {
    setBusy(true)
    try {
      setOut(await (lang === 'python' ? runPython : runJs)({ source: src, timeoutMs: lang === 'python' ? 10000 : 3000 }))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="code-sample">
      <div className="code-sample-head">
        <span>{title || (lang === 'python' ? 'Python' : lang === 'js' ? 'JavaScript' : lang.toUpperCase())}</span>
        {canRun && (
          <button className="btn btn-ghost lab-small" onClick={go} disabled={busy}>
            {busy ? '⏳' : '▶'} Ажиллуулах
          </button>
        )}
      </div>
      <pre className="md-code">
        <code>{src}</code>
      </pre>
      {out && (
        <pre className="console-out" style={{ marginTop: 0 }}>
          {out.error ? `⚠ ${out.error}` : out.logs.length ? out.logs.map((l) => l.text).join('\n') : '(гаралт алга)'}
        </pre>
      )}
    </div>
  )
}
