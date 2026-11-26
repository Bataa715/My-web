import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/** Диаграмын хүрээ: гарчиг, тайлбар, удирдлагын мөр. SVG-үүд viewBox-оор өргөжинө. */
export function Frame({ title, caption, controls, children }) {
  return (
    <figure className="dg">
      <figcaption className="dg-title">{title}</figcaption>
      <div className="dg-stage">{children}</div>
      {controls && <div className="dg-controls">{controls}</div>}
      {caption && <p className="dg-cap">{caption}</p>}
    </figure>
  )
}

/** Сегмент товчнууд — aria-pressed-тэй, keyboard-оор ажиллана */
export function Seg({ value, options, onChange, label }) {
  return (
    <div className="dg-segwrap">
      {label && <span className="dg-seglabel">{label}</span>}
      <div className="dg-seg" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className={value === o.value ? 'on' : ''}
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Btn({ children, onClick, disabled, kind = 'ghost', label }) {
  return (
    <button type="button" className={`dg-btn ${kind}`} onClick={onClick} disabled={disabled} aria-label={label}>
      {children}
    </button>
  )
}

/** Алхам алхмаар явдаг диаграмын төлөв: next / prev / reset / auto */
export function useStepper(count, { auto = false, ms = 1400 } = {}) {
  const reduce = useReducedMotion()
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return undefined
    if (reduce) {
      setStep(count - 1)
      setPlaying(false)
      return undefined
    }
    const id = setInterval(() => {
      setStep((s) => {
        if (s >= count - 1) {
          setPlaying(false)
          return s
        }
        return s + 1
      })
    }, ms)
    return () => clearInterval(id)
  }, [playing, count, ms, reduce])

  useEffect(() => {
    if (auto) setPlaying(true)
  }, [auto])

  return {
    step,
    playing,
    last: step >= count - 1,
    next: () => setStep((s) => Math.min(count - 1, s + 1)),
    prev: () => setStep((s) => Math.max(0, s - 1)),
    reset: () => {
      setPlaying(false)
      setStep(0)
    },
    toggle: () => {
      if (step >= count - 1) setStep(0)
      setPlaying((p) => !p)
    },
    set: setStep,
  }
}

export function StepControls({ s, count }) {
  return (
    <>
      <Btn onClick={s.prev} disabled={s.step === 0} label="Өмнөх алхам">
        ◀
      </Btn>
      <Btn onClick={s.toggle} kind="primary">
        {s.playing ? '⏸ Зогсоох' : s.last ? '↺ Дахин' : '▶ Тоглуулах'}
      </Btn>
      <Btn onClick={s.next} disabled={s.last} label="Дараагийн алхам">
        ▶
      </Btn>
      <span className="dg-count" aria-live="polite">
        {s.step + 1} / {count}
      </span>
    </>
  )
}

/** SVG-д дахин ашиглах өнгө/хэв маяг */
export const C = {
  ink: 'var(--text)',
  dim: 'var(--text-dim)',
  line: 'var(--line)',
  soft: 'var(--line-soft)',
  surface: 'var(--surface)',
  surface2: 'var(--surface-2)',
  accent: 'var(--blue)',
  ok: 'var(--green)',
  bad: 'var(--red)',
  warn: 'var(--amber)',
  purple: 'var(--purple)',
}

export function Node({ x, y, w = 110, h = 52, label, sub, icon, active, tone = 'accent', onClick, ariaLabel }) {
  const color = active ? C[tone] || C.accent : C.line
  const interactive = typeof onClick === 'function'
  return (
    <g
      transform={`translate(${x},${y})`}
      onClick={onClick}
      onKeyDown={interactive ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick()) : undefined}
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? 'button' : undefined}
      aria-label={interactive ? ariaLabel || label : undefined}
      style={{ cursor: interactive ? 'pointer' : 'default', outline: 'none' }}
      className={interactive ? 'dg-focus' : undefined}
    >
      <rect
        width={w}
        height={h}
        fill={active ? 'color-mix(in srgb, ' + (C[tone] || C.accent) + ' 12%, var(--surface))' : C.surface}
        stroke={color}
        strokeWidth={active ? 2.5 : 1.5}
        style={{ transition: 'all .25s' }}
      />
      {icon && (
        <text x={14} y={h / 2 + 7} fontSize="20">
          {icon}
        </text>
      )}
      <text x={icon ? 40 : w / 2} y={sub ? h / 2 - 2 : h / 2 + 5} fontSize="13" fontWeight="700" fill={C.ink} textAnchor={icon ? 'start' : 'middle'}>
        {label}
      </text>
      {sub && (
        <text x={icon ? 40 : w / 2} y={h / 2 + 14} fontSize="10.5" fill={C.dim} textAnchor={icon ? 'start' : 'middle'}>
          {sub}
        </text>
      )}
    </g>
  )
}
