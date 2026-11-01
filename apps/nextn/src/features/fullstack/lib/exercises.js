// Шинэ дасгалын төрлүүдэд зориулсан цэвэр (UI-гүй) логик.

import { shuffled } from './shuffle.js'

/* ------------------------------------------------------------------ terminal */

/** Командыг харьцуулахад бэлтгэнэ: давхар зайг нэг болгоно, хашилтыг нэгтгэнэ */
export function normalizeCmd(s, { caseSensitive = false } = {}) {
  let out = String(s || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
  if (!caseSensitive) out = out.toLowerCase()
  return out
}

/**
 * accept: string | { re: 'regexp' }  жагсаалт.  Жишээ: ['pip install flask', { re: '^git commit -m .+$' }]
 */
export function matchCommand(input, accept, opts) {
  const got = normalizeCmd(input, opts)
  if (!got) return false
  return accept.some((a) => {
    if (typeof a === 'string') return normalizeCmd(a, opts) === got
    try {
      return new RegExp(a.re, opts?.caseSensitive ? '' : 'i').test(String(input).trim().replace(/\s+/g, ' '))
    } catch {
      return false
    }
  })
}

/* ------------------------------------------------------------------ live html */

const sameColor = (doc, win, expected, actual) => {
  const probe = doc.createElement('span')
  probe.style.color = expected
  doc.body.appendChild(probe)
  const want = win.getComputedStyle(probe).color
  probe.remove()
  return want === actual
}

/**
 * checks: [{ label, ... }] — дараахын аль нэг:
 *   { exists: 'h1' }                         элемент байх
 *   { exists: 'li', min: 3 }                 дор хаяж N ширхэг
 *   { text: 'h1', contains: 'Сайн' }         агуулга
 *   { style: { sel: 'h1', prop: 'color', value: 'red' } }   computed style (өнгийг нормчилно)
 *   { attr: { sel: 'img', name: 'alt', nonEmpty: true } }   attribute
 */
export function runLiveChecks(doc, win, checks) {
  return checks.map((c) => {
    let pass = false
    try {
      if (c.exists) {
        const n = doc.querySelectorAll(c.exists).length
        pass = n >= (c.min ?? 1)
      } else if (c.text) {
        pass = [...doc.querySelectorAll(c.text)].some((el) => (el.textContent || '').toLowerCase().includes(String(c.contains).toLowerCase()))
      } else if (c.style) {
        const el = doc.querySelector(c.style.sel)
        if (el) {
          const actual = win.getComputedStyle(el)[c.style.prop]
          pass = c.style.prop.toLowerCase().includes('color') ? sameColor(doc, win, c.style.value, actual) : String(actual) === String(c.style.value)
        }
      } else if (c.attr) {
        const el = doc.querySelector(c.attr.sel)
        const v = el ? el.getAttribute(c.attr.name) : null
        pass = c.attr.nonEmpty ? Boolean(v && v.trim()) : v === c.attr.value
      }
    } catch {
      pass = false
    }
    return { label: c.label, pass }
  })
}

/* ----------------------------------------------------------------- code order */

/** Тогтмол seed-ээр холино; анхны дараалалтай ижил гарвал дахин холино */
export function shuffleLines(lines, seed) {
  const idx = lines.map((_, i) => i)
  for (let k = 0; k < 24; k++) {
    const out = shuffled(idx, seed + k * 7919)
    if (out.some((x, i) => lines[x] !== lines[i])) return out
  }
  return [...idx].reverse()
}

/** Зөв дараалал мөн эсэх (давхардсан мөрүүдийг текстээр нь харьцуулна) */
export function isLineOrderCorrect(order, lines) {
  return Array.isArray(order) && order.length === lines.length && order.every((srcIdx, pos) => lines[srcIdx] === lines[pos])
}

/* -------------------------------------------------------------------- predict */

export function isPredictCorrect(ex, v) {
  if (ex.options) return v === ex.a
  const got = normalizeCmd(v, { caseSensitive: true })
  return (ex.accept || []).some((a) => normalizeCmd(a, { caseSensitive: true }) === got)
}
