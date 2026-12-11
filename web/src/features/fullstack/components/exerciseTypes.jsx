import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, Reorder } from 'framer-motion'
import Md from './Md.jsx'
import { sfx } from '../lib/sound.js'
import { useHint, BrokeNote } from './useHint.jsx'
import { shuffled } from '../lib/shuffle.js'
import { matchCommand, runLiveChecks, scriptCheckDoc, shuffleLines, isLineOrderCorrect, isPredictCorrect } from '../lib/exercises.js'

/**
 * Шинэ дасгалын төрлүүд. Төрөл бүр Exercises.jsx-ийн хэв маягийг дагана:
 *   empty(ex)        анхны утга
 *   answered(ex, v)  «Шалгах» товч идэвхжих эсэх
 *   correct(ex, v)   зөв эсэх
 *   text(ex)         буруу үед харуулах зөв хариулт (эсвэл null)
 *   self             true бол төрөл өөрөө үр дүнгээ харуулдаг (showAnswer-ыг хаана)
 */

/* ============================================================== bughunt */

function BugHunt({ ex, value, onChange, locked, showAnswer }) {
  return (
    <div>
      <p className="sub" style={{ marginTop: 0 }}>
        Алдаатай мөрийг дарж сонго.
      </p>
      <ol className="bug-code" aria-label="Код">
        {ex.lines.map((line, i) => {
          const sel = value === i
          let cls = 'bug-line'
          if (showAnswer) {
            if (i === ex.bug) cls += ' right'
            else if (sel) cls += ' wrong'
          } else if (sel) cls += ' sel'
          return (
            <li key={i}>
              <button
                type="button"
                className={cls}
                disabled={locked}
                aria-pressed={sel}
                aria-label={`${i + 1}-р мөр`}
                onClick={() => {
                  sfx.tap()
                  onChange(i)
                }}
              >
                <span className="ln" aria-hidden>
                  {i + 1}
                </span>
                <code>{line || ' '}</code>
                {showAnswer && i === ex.bug && <span aria-hidden>🐛</span>}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ============================================================= codeorder */

function CodeOrder({ ex, value, onChange, locked, showAnswer }) {
  const start = useMemo(() => shuffleLines(ex.lines, ex.lines.length * 13 + ex.q.length), [ex])
  useEffect(() => {
    if (!value) onChange(start)
  }, [start]) // eslint-disable-line react-hooks/exhaustive-deps
  const order = value || start

  const move = (pos, dir) => {
    const j = pos + dir
    if (j < 0 || j >= order.length) return
    const next = [...order]
    ;[next[pos], next[j]] = [next[j], next[pos]]
    sfx.tap()
    onChange(next)
  }

  return (
    <div>
      <p className="sub" style={{ marginTop: 0 }}>
        Мөрүүдийг чирж (эсвэл ▲▼ товчоор) зөв дараалалд оруул.
      </p>
      <Reorder.Group as="ol" axis="y" values={order} onReorder={locked ? () => {} : onChange} className="co-list" aria-label="Кодын мөрүүд">
        {order.map((srcIdx, pos) => {
          const ok = showAnswer && ex.lines[srcIdx] === ex.lines[pos]
          const bad = showAnswer && ex.lines[srcIdx] !== ex.lines[pos]
          return (
            <Reorder.Item
              key={srcIdx}
              value={srcIdx}
              as="li"
              dragListener={!locked}
              className={`co-item${ok ? ' right' : ''}${bad ? ' wrong' : ''}`}
              whileDrag={{ scale: 1.02, boxShadow: '0 8px 20px rgba(0,0,0,.25)', zIndex: 5 }}
            >
              <span className="co-grip" aria-hidden>
                ⠿
              </span>
              <code>{ex.lines[srcIdx]}</code>
              {!locked && (
                <span className="order-arrows">
                  <button className="arrow-btn" disabled={pos === 0} onClick={() => move(pos, -1)} aria-label="дээш">
                    ▲
                  </button>
                  <button className="arrow-btn" disabled={pos === order.length - 1} onClick={() => move(pos, 1)} aria-label="доош">
                    ▼
                  </button>
                </span>
              )}
            </Reorder.Item>
          )
        })}
      </Reorder.Group>
      {showAnswer && (
        <pre className="dg-code" style={{ marginTop: 10 }}>
          {ex.lines.join('\n')}
        </pre>
      )}
    </div>
  )
}

/* ============================================================== livehtml */

function LiveHtml({ ex, value, onChange, locked }) {
  const v = value || { source: ex.starter, passed: false, ran: false }
  const frame = useRef(null)
  const [results, setResults] = useState(null)
  const hint = useHint()
  const showHint = hint.isOpen('hint')
  const showSolution = hint.isOpen('solution')

  const [checkDoc, setCheckDoc] = useState(null)
  const runId = useRef(0)

  // Script exercises: the page runs in a sandbox that cannot reach this site; it reports back by message
  useEffect(() => {
    if (!ex.script) return
    const onMsg = (e) => {
      if (e.data?.__lhcheck !== runId.current || e.source !== frame.current?.contentWindow) return
      const res = e.data.results
      const ok = res.every((r) => r.pass)
      setResults(e.data.errors?.length ? [...res, { label: `JS алдаа: ${e.data.errors[0]}`, pass: false }] : res)
      setCheckDoc(null)
      if (ok && !e.data.errors?.length) sfx.complete()
      else sfx.wrong()
      onChange({ ...v, passed: ok && !e.data.errors?.length, ran: true })
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  })

  const run = () => {
    if (ex.script) {
      runId.current += 1
      setCheckDoc(scriptCheckDoc(v.source, { id: runId.current, checks: ex.checks, actions: ex.actions, settle: ex.settle }))
      return
    }
    // srcDoc шинэчлэгдэх завсарлага өгч байж DOM-оор шалгана
    setTimeout(() => {
      const win = frame.current?.contentWindow
      const doc = frame.current?.contentDocument
      if (!win || !doc) return
      const res = runLiveChecks(doc, win, ex.checks)
      const ok = res.every((r) => r.pass)
      setResults(res)
      if (ok) sfx.complete()
      else sfx.wrong()
      onChange({ ...v, passed: ok, ran: true })
    }, 80)
  }

  return (
    <div>
      <div className="code-brief">
        <Md text={ex.brief} />
      </div>
      <div className="lh-grid">
        <div className="editor">
          <div className="editor-head">
            <span className="dot" style={{ background: '#ff5f57' }} />
            <span className="dot" style={{ background: '#febc2e' }} />
            <span className="dot" style={{ background: '#28c840' }} />
            <span style={{ marginLeft: 6 }}>index.html</span>
          </div>
          <textarea
            className="code"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label="HTML ба CSS код"
            value={v.source}
            disabled={locked}
            onChange={(e) => onChange({ ...v, source: e.target.value, passed: false, ran: false })}
          />
        </div>
        <div className="lh-preview">
          <div className="editor-head" style={{ color: 'var(--text-dim)' }}>
            👁 Шууд харагдац
          </div>
          {ex.script ? (
            // JS runs, but in an opaque origin: no access to this site's storage, cookies or session
            <iframe ref={frame} title="Шууд харагдац" sandbox="allow-scripts allow-modals allow-forms" srcDoc={checkDoc ?? v.source} />
          ) : (
            // scripts-гүй, зөвхөн same-origin: эцэг нь DOM-ыг шалгаж чадна, доторх код ажиллахгүй
            <iframe ref={frame} title="Шууд харагдац" sandbox="allow-same-origin" srcDoc={v.source} />
          )}
        </div>
      </div>

      <div className="code-actions">
        <button className="btn btn-blue" onClick={run} disabled={locked}>
          ▶ Шалгах
        </button>
        <button className="btn btn-ghost" onClick={() => hint.toggle('hint')}>
          💡 Сануулга{hint.cost('hint')}
        </button>
        <button className="btn btn-ghost" onClick={() => onChange({ ...v, source: ex.starter, passed: false, ran: false })}>
          ↺ Дахин эхлэх
        </button>
        {results && !v.passed && (
          <button
            className="btn btn-ghost"
            disabled={!hint.canOpenSolution}
            title={hint.canOpenSolution ? undefined : 'Эхлээд сануулга аваарай'}
            onClick={() => hint.toggle('solution')}
          >
            👀 Хариу{hint.cost('solution')}
          </button>
        )}
      </div>
      <BrokeNote show={hint.broke} />
      {showHint && (
        <div className="hint-box">
          <Md text={ex.hint} />
        </div>
      )}
      {showSolution && (
        <div className="editor mt-12">
          <div className="editor-head">Нэг боломжит шийдэл</div>
          <textarea className="code" readOnly value={ex.solution} style={{ minHeight: 120 }} />
        </div>
      )}
      {results && (
        <div className="tests">
          {results.map((r, i) => (
            <div key={i} className={`test-row ${r.pass ? 'pass' : 'fail'}`}>
              <span aria-hidden>{r.pass ? '✅' : '❌'}</span>
              <span style={{ flex: 1 }}>{r.label}</span>
              <span className="sr-only">{r.pass ? 'давсан' : 'унасан'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ============================================================== terminal */

function TerminalEx({ ex, value, onChange, locked }) {
  const v = value || { done: 0, history: [], misses: 0 }
  const [input, setInput] = useState('')
  const hint = useHint()
  const hk = `hint:${v.done}`
  const showHint = hint.isOpen(hk)
  const endRef = useRef(null)
  const step = ex.steps[v.done]

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'nearest' })
  }, [v.history.length])

  const submit = (e) => {
    e.preventDefault()
    if (!step || locked || !input.trim()) return
    if (matchCommand(input, step.accept, step)) {
      sfx.correct()
      onChange({ done: v.done + 1, history: [...v.history, { cmd: input, out: step.output || '', ok: true }], misses: v.misses })
    } else {
      sfx.wrong()
      onChange({
        ...v,
        history: [...v.history, { cmd: input, out: step.wrong || `command not found эсвэл буруу: ${input.trim().split(' ')[0]}`, ok: false }],
        misses: v.misses + 1,
      })
    }
    setInput('')
  }

  return (
    <div>
      <div className="code-brief">
        <Md text={ex.brief} />
      </div>
      <div className="term" role="log" aria-label="Терминал">
        <div className="term-head">
          <span className="dot" style={{ background: '#ff5f57' }} />
          <span className="dot" style={{ background: '#febc2e' }} />
          <span className="dot" style={{ background: '#28c840' }} />
          <span style={{ marginLeft: 6 }}>{ex.shell || 'bash'}</span>
        </div>
        <div className="term-body">
          {v.history.map((h, i) => (
            <div key={i}>
              <div className="term-cmd">
                <span className="term-ps">{ex.prompt || '$'}</span> {h.cmd}
              </div>
              {h.out && <pre className={`term-out${h.ok ? '' : ' bad'}`}>{h.out}</pre>}
            </div>
          ))}
          {step && !locked && (
            <form onSubmit={submit} className="term-line">
              <span className="term-ps">{ex.prompt || '$'}</span>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label={`Команд ${v.done + 1}/${ex.steps.length}`}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                placeholder="команд бичээд Enter дар"
                autoFocus
              />
            </form>
          )}
          {!step && <div className="term-done">✅ Бүх команд зөв.</div>}
          <div ref={endRef} />
        </div>
      </div>
      {step && (
        <div className="term-task">
          <span className="pill blue">
            Алхам {v.done + 1} / {ex.steps.length}
          </span>{' '}
          <Md text={step.task} />
          <div className="code-actions" style={{ marginTop: 8 }}>
            <button className="btn btn-ghost" onClick={() => hint.toggle(hk)}>
              💡 Сануулга{hint.cost(hk)}
            </button>
            {v.misses > 0 && <span className="pill red">{v.misses} алдаа</span>}
          </div>
          <BrokeNote show={hint.broke} />
          {showHint && (
            <div className="hint-box">
              <Md text={step.hint || `Жишээ: \`${step.accept.find((a) => typeof a === 'string') || ''}\``} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ============================================================== predict */

function Predict({ ex, value, onChange, locked, showAnswer }) {
  const hasOptions = Array.isArray(ex.options)
  return (
    <div>
      <pre className="dg-code predict-code" aria-label="Код">
        {ex.code}
      </pre>
      {hasOptions ? (
        <div className="opts" style={{ marginTop: 12 }}>
          {ex.options.map((o, i) => {
            let cls = 'opt'
            if (showAnswer) {
              if (i === ex.a) cls += ' right'
              else if (i === value) cls += ' wrong'
            } else if (i === value) cls += ' sel'
            return (
              <motion.button
                key={i}
                className={cls}
                disabled={locked}
                whileTap={locked ? {} : { scale: 0.985 }}
                onClick={() => {
                  sfx.tap()
                  onChange(i)
                }}
              >
                <span className="opt-key">{'ABCDEF'[i]}</span>
                <code>{o}</code>
              </motion.button>
            )
          })}
        </div>
      ) : (
        <label className="predict-input">
          <span>Гаралт:</span>
          <input
            value={value || ''}
            disabled={locked}
            onChange={(e) => onChange(e.target.value)}
            placeholder="хэвлэгдэх утга"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
        </label>
      )}
    </div>
  )
}

/* =============================================================== speed */

function Speed({ ex, value, onChange, locked }) {
  const seconds = ex.seconds || 60
  const qs = useMemo(() => shuffled(ex.questions, ex.questions.length * 11 + 3), [ex])
  const [phase, setPhase] = useState(value?.finished ? 'done' : 'ready')
  const [left, setLeft] = useState(seconds)
  const [i, setI] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [answered, setAnswered] = useState(0)
  const [flash, setFlash] = useState(null)

  const finish = (c, a) => {
    setPhase('done')
    onChange({ finished: true, correct: c, answered: a })
  }

  useEffect(() => {
    if (phase !== 'run') return undefined
    const id = setInterval(() => setLeft((l) => l - 1), 1000)
    return () => clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase === 'run' && left <= 0) finish(correct, answered)
  }, [left]) // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (opt) => {
    if (flash !== null) return
    const q = qs[i % qs.length]
    const ok = opt === q.a
    const nc = correct + (ok ? 1 : 0)
    const na = answered + 1
    ok ? sfx.correct() : sfx.wrong()
    setFlash({ ok, opt })
    setTimeout(() => {
      setCorrect(nc)
      setAnswered(na)
      setFlash(null)
      if (i + 1 >= qs.length) finish(nc, na)
      else setI(i + 1)
    }, 420)
  }

  if (phase === 'ready' && !locked) {
    return (
      <div className="speed-start">
        <div className="speed-big" aria-hidden>
          ⚡
        </div>
        <p className="sub">
          {seconds} секундэд аль болох олон асуултад хариул. Зорилт: <b>{ex.target}</b> зөв хариулт.
        </p>
        <button
          className="btn btn-blue btn-lg"
          onClick={() => {
            sfx.engine?.()
            setPhase('run')
          }}
        >
          ▶ Эхлэх
        </button>
      </div>
    )
  }

  if (phase === 'done' || locked) {
    const c = value?.correct ?? correct
    const a = value?.answered ?? answered
    return (
      <div className="speed-start" role="status">
        <div className="speed-big" aria-hidden>
          {c >= ex.target ? '🏆' : '⏱️'}
        </div>
        <p className="sub">
          <b>{c}</b> зөв / {a} хариулт · зорилт {ex.target}
        </p>
      </div>
    )
  }

  const q = qs[i % qs.length]
  return (
    <div>
      <div className="speed-bar" role="timer" aria-label={`${left} секунд үлдсэн`}>
        <div className="speed-fill" style={{ width: `${(Math.max(0, left) / seconds) * 100}%`, background: left <= 10 ? 'var(--red)' : 'var(--blue)' }} />
        <span>{Math.max(0, left)}с</span>
        <span className="speed-score">✅ {correct}</span>
      </div>
      <h3 className="speed-q">{q.q}</h3>
      <div className="opts">
        {q.options.map((o, k) => {
          let cls = 'opt'
          if (flash) {
            if (k === q.a) cls += ' right'
            else if (k === flash.opt) cls += ' wrong'
          }
          return (
            <button key={k} className={cls} disabled={flash !== null} onClick={() => pick(k)}>
              <span className="opt-key">{'ABCD'[k]}</span>
              <span>{o}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ============================================================ registry */

export const NEW_TYPES = {
  bughunt: {
    label: 'Алдаатай мөрийг ол',
    C: BugHunt,
    empty: () => null,
    answered: (ex, v) => v !== null && v !== undefined,
    correct: (ex, v) => v === ex.bug,
    text: (ex) => `${ex.bug + 1}-р мөр: ${ex.lines[ex.bug].trim()}`,
  },
  codeorder: {
    label: 'Кодыг зөв дараалалд оруул',
    C: CodeOrder,
    empty: () => null,
    answered: (ex, v) => Array.isArray(v) && v.length > 0,
    correct: (ex, v) => isLineOrderCorrect(v, ex.lines),
    text: () => null,
  },
  livehtml: {
    label: 'Код бич — шууд харагдана',
    C: LiveHtml,
    self: true,
    empty: (ex) => ({ source: ex.starter, passed: false, ran: false }),
    answered: (ex, v) => Boolean(v?.passed),
    correct: (ex, v) => Boolean(v?.passed),
    text: () => null,
  },
  terminal: {
    label: 'Терминалд команд бич',
    C: TerminalEx,
    self: true,
    empty: () => ({ done: 0, history: [], misses: 0 }),
    answered: (ex, v) => Boolean(v) && v.done >= ex.steps.length,
    correct: (ex, v) => Boolean(v) && v.done >= ex.steps.length && v.misses === 0,
    text: () => null,
  },
  predict: {
    label: 'Энэ код юу хэвлэх вэ?',
    C: Predict,
    empty: (ex) => (Array.isArray(ex.options) ? null : ''),
    answered: (ex, v) => (Array.isArray(ex.options) ? v !== null && v !== undefined : Boolean(String(v || '').trim())),
    correct: (ex, v) => isPredictCorrect(ex, v),
    text: (ex) => (Array.isArray(ex.options) ? ex.options[ex.a] : (ex.accept || [])[0]),
  },
  speed: {
    label: '⚡ Спид тоглоом',
    C: Speed,
    self: true,
    empty: () => ({ finished: false, correct: 0, answered: 0 }),
    answered: (ex, v) => Boolean(v?.finished),
    correct: (ex, v) => (v?.correct || 0) >= ex.target,
    text: () => null,
  },
}
