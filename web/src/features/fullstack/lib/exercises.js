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

/* ------------------------------------------------------- live html + JS */

// Runs INSIDE a sandboxed iframe (allow-scripts only, opaque origin): performs the
// exercise's actions (click / type / submit), then the checks, and posts the results
// to the parent. Kept as plain source text on purpose — a minifier must not rename it.
const CHECKER_SRC = `
(function () {
  var cfg = __CFG__;
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function norm(c) { var p = document.createElement('span'); p.style.color = c; document.body.appendChild(p); var v = getComputedStyle(p).color; p.remove(); return v; }
  function check(c) {
    try {
      if (c.exists) { var n = document.querySelectorAll(c.exists).length; return n >= (c.min == null ? 1 : c.min) && (c.max == null || n <= c.max); }
      if (c.text) {
        var els = Array.prototype.slice.call(document.querySelectorAll(c.text));
        if (c.equals != null) return els.some(function (el) { return (el.textContent || '').trim() === String(c.equals); });
        return els.some(function (el) { return (el.textContent || '').toLowerCase().indexOf(String(c.contains).toLowerCase()) >= 0; });
      }
      if (c.style) { var e = document.querySelector(c.style.sel); if (!e) return false; var a = getComputedStyle(e)[c.style.prop]; return c.style.prop.toLowerCase().indexOf('color') >= 0 ? norm(c.style.value) === a : String(a) === String(c.style.value); }
      if (c.attr) { var x = document.querySelector(c.attr.sel); var v = x ? x.getAttribute(c.attr.name) : null; return c.attr.nonEmpty ? !!(v && v.trim()) : v === c.attr.value; }
      if (c.hasClass) { var h = document.querySelector(c.hasClass.sel); return !!h && h.classList.contains(c.hasClass.name) === (c.hasClass.not ? false : true); }
      if (c.value) { var f = document.querySelector(c.value.sel); return !!f && f.value === c.value.equals; }
    } catch (err) { return false; }
    return false;
  }
  async function act(a) {
    var el;
    if (a.click) { el = document.querySelector(a.click); if (el) el.click(); }
    if (a.type) { el = document.querySelector(a.type[0]); if (el) { el.value = a.type[1]; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } }
    if (a.submit) { el = document.querySelector(a.submit); if (el) { if (el.requestSubmit) el.requestSubmit(); else el.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); } }
    if (a.key) { el = document.querySelector(a.key[0]); if (el) el.dispatchEvent(new KeyboardEvent('keydown', { key: a.key[1], bubbles: true })); }
    await sleep(a.wait || 30);
  }
  var errors = [];
  window.addEventListener('error', function (e) { errors.push(e.message); });
  window.addEventListener('load', async function () {
    await sleep(60);
    for (var i = 0; i < (cfg.actions || []).length; i++) await act(cfg.actions[i]);
    await sleep(cfg.settle || 80);
    var results = cfg.checks.map(function (c) { return { label: c.label, pass: check(c) }; });
    parent.postMessage({ __lhcheck: cfg.id, results: results, errors: errors }, '*');
  });
})();
`

/** srcdoc for a script exercise: the user's page plus the checker at the very end. */
export function scriptCheckDoc(source, { id, checks, actions, settle }) {
  const cfg = JSON.stringify({ id, checks, actions: actions || [], settle }).replace(/</g, '\u003c')
  return `${source}\n<script>${CHECKER_SRC.replace('__CFG__', cfg)}<\/script>`
}
