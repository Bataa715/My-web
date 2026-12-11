import { useRef } from 'react'

/**
 * Хөнгөн код засварлагч: мөрийн дугаар, Tab, автомат догол (Enter),
 * хаалт/хашилт хаах, Ctrl/Cmd+Enter → ажиллуулах, Ctrl+/ → тайлбар болгох.
 */
export default function CodeEditor({ value, onChange, lang = 'js', onRun, minRows = 12, label, readOnly = false }) {
  const ta = useRef(null)
  const gutter = useRef(null)
  const unit = lang === 'python' ? '    ' : '  '
  const comment = lang === 'python' || lang === 'sql' ? (lang === 'sql' ? '-- ' : '# ') : lang === 'html' ? null : '// '
  const lines = Math.max(minRows, value.split('\n').length)

  const set = (text, start, end = start) => {
    onChange(text)
    requestAnimationFrame(() => {
      if (!ta.current) return
      ta.current.selectionStart = start
      ta.current.selectionEnd = end
    })
  }

  const onKeyDown = (e) => {
    const el = e.currentTarget
    const { selectionStart: s, selectionEnd: t } = el
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      onRun?.()
      return
    }
    if (readOnly) return
    // Ctrl+/ — toggle line comments on the selected lines
    if ((e.ctrlKey || e.metaKey) && e.key === '/' && comment) {
      e.preventDefault()
      const a = value.lastIndexOf('\n', s - 1) + 1
      const bEnd = value.indexOf('\n', t)
      const b = bEnd === -1 ? value.length : bEnd
      const block = value.slice(a, b).split('\n')
      const all = block.every((l) => !l.trim() || l.trimStart().startsWith(comment.trim()))
      const next = block.map((l) => (all ? l.replace(new RegExp(`^(\\s*)${comment.trim().replace(/[/]/g, '\\/')} ?`), '$1') : l.trim() ? comment + l : l)).join('\n')
      set(value.slice(0, a) + next + value.slice(b), a, a + next.length)
      return
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      if (s !== t) {
        // indent / outdent selected lines
        const a = value.lastIndexOf('\n', s - 1) + 1
        const block = value.slice(a, t).split('\n')
        const next = block.map((l) => (e.shiftKey ? l.replace(new RegExp(`^ {1,${unit.length}}`), '') : unit + l)).join('\n')
        set(value.slice(0, a) + next + value.slice(t), a, a + next.length)
      } else if (e.shiftKey) {
        const a = value.lastIndexOf('\n', s - 1) + 1
        const m = value.slice(a).match(new RegExp(`^ {1,${unit.length}}`))
        if (m) set(value.slice(0, a) + value.slice(a + m[0].length), Math.max(a, s - m[0].length))
      } else {
        set(value.slice(0, s) + unit + value.slice(t), s + unit.length)
      }
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      const a = value.lastIndexOf('\n', s - 1) + 1
      const line = value.slice(a, s)
      let indent = line.match(/^\s*/)[0]
      const before = line.trimEnd()
      const after = value.slice(t).match(/^\s*(\S)?/)?.[1]
      const opens = lang === 'python' ? /:$/.test(before) : /[{[(]$/.test(before)
      if (opens) indent += unit
      // between a pair of brackets: put the closing one on its own line
      if (lang !== 'python' && /[{[(]$/.test(before) && after && /[}\])]/.test(after)) {
        const ins = '\n' + indent + '\n' + indent.slice(unit.length)
        set(value.slice(0, s) + ins + value.slice(t), s + 1 + indent.length)
        return
      }
      set(value.slice(0, s) + '\n' + indent + value.slice(t), s + 1 + indent.length)
      return
    }
    const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' }
    if (pairs[e.key] && s !== t) {
      // wrap the selection
      e.preventDefault()
      set(value.slice(0, s) + e.key + value.slice(s, t) + pairs[e.key] + value.slice(t), s + 1, t + 1)
      return
    }
    if (e.key === 'Backspace' && s === t && s > 0) {
      const a = value.lastIndexOf('\n', s - 1) + 1
      const before = value.slice(a, s)
      if (before.length >= unit.length && /^ +$/.test(before) && before.length % unit.length === 0) {
        e.preventDefault()
        set(value.slice(0, s - unit.length) + value.slice(t), s - unit.length)
      }
    }
  }

  return (
    <div className="ce">
      <div ref={gutter} className="ce-gutter" aria-hidden>
        {Array.from({ length: lines }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <textarea
        ref={ta}
        className="ce-text"
        value={value}
        rows={lines}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        readOnly={readOnly}
        aria-label={label || 'Код'}
        onKeyDown={onKeyDown}
        onScroll={(e) => {
          if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop
        }}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
