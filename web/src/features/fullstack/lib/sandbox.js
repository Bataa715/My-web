// Кодыг тусгаарлагдсан орчинд ажиллуулах хөдөлгүүр (compiler / runner).
//
//  - JavaScript: Web Worker дотор — хуудсыг гацаахгүй, хугацаа хэтэрвэл worker-ийг устгана
//  - Python:     Pyodide (CPython → WebAssembly), тусдаа worker, нэг удаа ачаалагдана
//  - SQL:        sql.js (SQLite → WebAssembly), тусдаа worker
//  - HTML/CSS:   sandbox iframe (components/CodeLab.jsx)
//
// Хэрэглэгчийн код сервер рүү огт явахгүй — бүгд browser дотор ажиллана.

export const PYODIDE_VERSION = '0.29.5'
export const SQLJS_VERSION = '1.12.0'
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`
const SQLJS_URL = `https://cdn.jsdelivr.net/npm/sql.js@${SQLJS_VERSION}/dist/`

/* ------------------------------------------------------------ shared (pure) */

export function deepEqual(a, b) {
  if (a === b) return true
  if (typeof a === 'number' && typeof b === 'number') {
    if (Number.isNaN(a) && Number.isNaN(b)) return true
    return Math.abs(a - b) < 1e-9
  }
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const ka = Object.keys(a)
  const kb = Object.keys(b)
  return ka.length === kb.length && ka.every((k) => deepEqual(a[k], b[k]))
}

/** Утгыг уншихуйц мөр болгоно (console.log-ийн гаралт, тестийн хүлээгдэж буй утга) */
export function show(v, lang = 'js') {
  if (lang === 'py') return pyRepr(v)
  if (typeof v === 'string') return JSON.stringify(v)
  if (v === undefined) return 'undefined'
  try {
    return JSON.stringify(v)
  } catch {
    return String(v)
  }
}

export function pyRepr(v) {
  if (v === null || v === undefined) return 'None'
  if (v === true) return 'True'
  if (v === false) return 'False'
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
  if (Array.isArray(v)) return `[${v.map(pyRepr).join(', ')}]`
  if (typeof v === 'object') return `{${Object.entries(v).map(([k, x]) => `${pyRepr(k)}: ${pyRepr(x)}`).join(', ')}}`
  return String(v)
}

/* ------------------------------------------------------------ JavaScript */

// Worker-ийн код (мөр хэлбэрээр — bundler тохиргоо шаардахгүй)
const JS_WORKER = `
const fmt = (v, depth = 0) => {
  if (typeof v === 'string') return depth ? JSON.stringify(v) : v
  if (v === undefined) return 'undefined'
  if (typeof v === 'function') return '[Function ' + (v.name || 'anonymous') + ']'
  if (typeof v === 'bigint') return v + 'n'
  if (typeof v === 'symbol') return v.toString()
  if (v instanceof Error) return v.name + ': ' + v.message
  if (v instanceof Map) return 'Map(' + v.size + ') {' + [...v].map(([k, x]) => fmt(k, 1) + ' => ' + fmt(x, 1)).join(', ') + '}'
  if (v instanceof Set) return 'Set(' + v.size + ') {' + [...v].map(x => fmt(x, 1)).join(', ') + '}'
  if (Array.isArray(v)) return depth > 3 ? '[Array]' : '[' + v.map(x => fmt(x, depth + 1)).join(', ') + ']'
  if (v && typeof v === 'object') {
    if (depth > 3) return '[Object]'
    const name = v.constructor && v.constructor.name !== 'Object' ? v.constructor.name + ' ' : ''
    return name + '{ ' + Object.entries(v).map(([k, x]) => k + ': ' + fmt(x, depth + 1)).join(', ') + ' }'
  }
  return String(v)
}
const logs = []
const push = (level) => (...a) => { if (logs.length < 500) logs.push({ level, text: a.map(x => fmt(x)).join(' ') }) }
self.console = { log: push('log'), info: push('log'), debug: push('log'), warn: push('warn'), error: push('error'), table: push('log') }
const deepEqual = ${deepEqual.toString()}
const show = (v) => { if (typeof v === 'string') return JSON.stringify(v); if (v === undefined) return 'undefined'; try { return JSON.stringify(v) } catch { return String(v) } }
self.onmessage = async (e) => {
  const { source, fn, cases, stdin } = e.data
  const lines = String(stdin || '').split('\\n'); let li = 0
  self.prompt = () => (li < lines.length ? lines[li++] : null)
  const t0 = performance.now()
  try {
    if (!fn) {
      const run = new Function('"use strict";\\nreturn (async () => {\\n' + source + '\\n})()')
      await run()
      postMessage({ logs, ms: performance.now() - t0 })
      return
    }
    const factory = new Function('"use strict";\\n' + source + '\\n;return typeof ' + fn + ' === "function" ? ' + fn + ' : null;')
    const f = factory()
    if (typeof f !== 'function') { postMessage({ logs, error: '\`' + fn + '\` нэртэй функц олдсонгүй. Функцийн нэрээ шалгаарай.', results: [] }); return }
    const results = []
    for (const c of cases) {
      const label = fn + '(' + c.args.map(show).join(', ') + ')'
      try {
        let got = f(...JSON.parse(JSON.stringify(c.args)))
        if (got && typeof got.then === 'function') got = await got
        results.push({ label, pass: deepEqual(got, c.expect), got: show(got), expect: show(c.expect), hidden: !!c.hidden })
      } catch (err) {
        results.push({ label, pass: false, got: 'Алдаа: ' + (err && err.message), expect: show(c.expect), hidden: !!c.hidden })
      }
    }
    postMessage({ logs, results, ms: performance.now() - t0 })
  } catch (err) {
    const syntax = err instanceof SyntaxError
    postMessage({ logs, error: (syntax ? 'Синтаксийн алдаа: ' : (err && err.name ? err.name + ': ' : '')) + (err && err.message), results: [] })
  }
}
`

let jsWorkerUrl = null
const workerUrl = (code) => URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))

function timeoutMessage(ms) {
  return `Хугацаа хэтэрлээ (${(ms / 1000).toFixed(0)} сек). Хязгааргүй давталт байна уу, эсвэл нөхцөл нь хэзээ ч худал болдоггүй юу гэдгийг шалгаарай.`
}

/**
 * JavaScript ажиллуулна.
 *  - fn өгөхгүй бол: код бүхэлдээ ажиллаж, console гаралт буцна
 *  - fn + cases өгвөл: функцийг тест кейс бүрээр шалгана
 * @returns {Promise<{logs:{level:string,text:string}[], error?:string, results?:object[], ms?:number, timedOut?:boolean}>}
 */
export function runJs({ source, fn, cases = [], stdin = '', timeoutMs = 3000 }) {
  jsWorkerUrl ??= workerUrl(JS_WORKER)
  return new Promise((resolve) => {
    const w = new Worker(jsWorkerUrl)
    const timer = setTimeout(() => {
      w.terminate()
      resolve({ logs: [], error: timeoutMessage(timeoutMs), results: [], timedOut: true })
    }, timeoutMs)
    w.onmessage = (e) => {
      clearTimeout(timer)
      w.terminate()
      resolve({ results: [], ...e.data })
    }
    w.onerror = (e) => {
      clearTimeout(timer)
      w.terminate()
      resolve({ logs: [], error: e.message || 'Алдаа гарлаа', results: [] })
    }
    w.postMessage({ source, fn, cases, stdin })
  })
}

/** Тестийн үр дүнг нэг мөрөөр дүгнэнэ */
export function summarize(res) {
  if (res.error) return { ok: false, passed: 0, total: res.results?.length ?? 0 }
  const total = res.results?.length ?? 0
  const passed = res.results?.filter((r) => r.pass).length ?? 0
  return { ok: total > 0 && passed === total, passed, total }
}

/* ------------------------------------------------------------ Python */

const PY_WORKER = `
importScripts('${PYODIDE_URL}pyodide.js')
let pyodide = null
const ready = (async () => { pyodide = await loadPyodide({ indexURL: '${PYODIDE_URL}' }); postMessage({ type: 'ready' }) })()
const deepEqual = ${deepEqual.toString()}
const pyRepr = ${pyRepr.toString()}
self.onmessage = async (e) => {
  const { id, source, fn, cases, stdin } = e.data
  try { await ready } catch (err) { postMessage({ id, logs: [], error: 'Python ачаалж чадсангүй (интернэт шаардлагатай): ' + err.message }); return }
  const logs = []
  const out = (level) => ({ batched: (s) => { if (logs.length < 500) logs.push({ level, text: s }) } })
  pyodide.setStdout(out('log'))
  pyodide.setStderr(out('error'))
  const lines = String(stdin || '').split('\\n'); let li = 0
  pyodide.setStdin({ stdin: () => (li < lines.length ? lines[li++] : null) })
  const t0 = performance.now()
  // Run every program in a fresh namespace so earlier runs do not leak
  const ns = pyodide.globals.get('dict')()
  try {
    await pyodide.loadPackagesFromImports(source)
    await pyodide.runPythonAsync(source, { globals: ns })
    if (!fn) { postMessage({ id, logs, ms: performance.now() - t0 }); return }
    const f = ns.get(fn)
    if (!f || typeof f.call !== 'function') { postMessage({ id, logs, error: '\`' + fn + '\` нэртэй функц олдсонгүй. def ' + fn + '(...) гэж тодорхойлсон эсэхээ шалгаарай.', results: [] }); return }
    const results = []
    for (const c of cases) {
      const label = fn + '(' + c.args.map(pyRepr).join(', ') + ')'
      try {
        const args = c.args.map(a => pyodide.toPy(JSON.parse(JSON.stringify(a))))
        let got = f(...args)
        args.forEach(a => a && a.destroy && a.destroy())
        if (got && typeof got.toJs === 'function') { const js = got.toJs({ dict_converter: Object.fromEntries, create_pyproxies: false }); got.destroy(); got = js }
        if (got instanceof Map) got = Object.fromEntries(got)
        results.push({ label, pass: deepEqual(got === undefined ? null : got, c.expect), got: pyRepr(got), expect: pyRepr(c.expect), hidden: !!c.hidden })
      } catch (err) {
        results.push({ label, pass: false, got: 'Алдаа: ' + String(err.message || err).trim().split('\\n').slice(-1)[0], expect: pyRepr(c.expect), hidden: !!c.hidden })
      }
    }
    f.destroy && f.destroy()
    postMessage({ id, logs, results, ms: performance.now() - t0 })
  } catch (err) {
    // Keep only the useful end of a Python traceback
    const msg = String(err.message || err).trim().split('\\n')
    const i = msg.findIndex(l => l.includes('File "<exec>"'))
    postMessage({ id, logs, error: (i >= 0 ? msg.slice(i) : msg.slice(-3)).join('\\n'), results: [] })
  } finally {
    ns.destroy()
  }
}
`

let py = null // { worker, ready: Promise, pending: Map }
let pyStatus = 'idle'
const statusListeners = new Set()
const setPyStatus = (s) => {
  pyStatus = s
  statusListeners.forEach((f) => f(s))
}
export const pythonStatus = () => pyStatus
export function onPythonStatus(f) {
  statusListeners.add(f)
  return () => statusListeners.delete(f)
}

function startPython() {
  const worker = new Worker(workerUrl(PY_WORKER))
  const pending = new Map()
  setPyStatus('loading')
  const ready = new Promise((resolve) => {
    worker.addEventListener('message', function onReady(e) {
      if (e.data?.type === 'ready') {
        setPyStatus('ready')
        worker.removeEventListener('message', onReady)
        resolve()
      }
    })
  })
  worker.addEventListener('message', (e) => {
    const job = e.data?.id && pending.get(e.data.id)
    if (job) {
      pending.delete(e.data.id)
      job(e.data)
    }
  })
  worker.onerror = () => setPyStatus('error')
  py = { worker, ready, pending }
  return py
}

/** Python-ыг урьдчилан ачаалж эхлүүлнэ (≈10 MB, анх удаа хэдэн секунд) */
export function preloadPython() {
  if (!py) startPython()
}

/**
 * Python ажиллуулна (Pyodide). Анхны ачаалалт удаан тул timeout нь зөвхөн
 * ачаалсны дараах ажиллах хугацаанд хамаарна. Хугацаа хэтэрвэл worker-ийг
 * дахин эхлүүлнэ.
 */
export async function runPython({ source, fn, cases = [], stdin = '', timeoutMs = 6000 }) {
  const p = py ?? startPython()
  await Promise.race([p.ready, new Promise((r) => setTimeout(r, 60000))])
  if (pyStatus !== 'ready') return { logs: [], error: 'Python ачаалж чадсангүй. Интернэт холболтоо шалгаад дахин оролдоно уу.', results: [] }
  const id = Math.random().toString(36).slice(2)
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      p.pending.delete(id)
      p.worker.terminate()
      py = null
      setPyStatus('idle')
      resolve({ logs: [], error: timeoutMessage(timeoutMs), results: [], timedOut: true })
    }, timeoutMs)
    p.pending.set(id, (data) => {
      clearTimeout(timer)
      resolve({ results: [], ...data })
    })
    p.worker.postMessage({ id, source, fn, cases, stdin })
  })
}

/* ------------------------------------------------------------ SQL */

const SQL_WORKER = `
importScripts('${SQLJS_URL}sql-wasm.js')
const SQLready = initSqlJs({ locateFile: f => '${SQLJS_URL}' + f })
self.onmessage = async (e) => {
  const { source, setup } = e.data
  let SQL
  try { SQL = await SQLready } catch (err) { postMessage({ error: 'SQL хөдөлгүүр ачаалж чадсангүй (интернэт шаардлагатай).' }); return }
  const db = new SQL.Database()
  const t0 = performance.now()
  try {
    if (setup) db.run(setup)
    const tables = db.exec(source).map(r => ({ columns: r.columns, rows: r.values }))
    postMessage({ tables, changes: db.getRowsModified(), ms: performance.now() - t0 })
  } catch (err) {
    postMessage({ error: 'SQL алдаа: ' + err.message })
  } finally {
    db.close()
  }
}
`
let sqlWorkerUrl = null

/** SQL ажиллуулна. setup — хүснэгт үүсгэх, өгөгдөл оруулах скрипт (дасгал бүрт шинэ өгөгдлийн сан) */
export function runSql({ source, setup = '', timeoutMs = 8000 }) {
  sqlWorkerUrl ??= workerUrl(SQL_WORKER)
  return new Promise((resolve) => {
    const w = new Worker(sqlWorkerUrl)
    const timer = setTimeout(() => {
      w.terminate()
      resolve({ error: timeoutMessage(timeoutMs) })
    }, timeoutMs)
    w.onmessage = (e) => {
      clearTimeout(timer)
      w.terminate()
      resolve(e.data)
    }
    w.postMessage({ source, setup })
  })
}

/** SQL үр дүнг хүлээгдэж буй мөрүүдтэй харьцуулна (дараалал чухал бол ordered) */
export function sqlMatches(table, expectRows, { ordered = false } = {}) {
  if (!table) return expectRows.length === 0
  const norm = (rows) => rows.map((r) => JSON.stringify(r.map((x) => (typeof x === 'number' ? Math.round(x * 1e6) / 1e6 : x))))
  const got = norm(table.rows)
  const want = norm(expectRows)
  if (got.length !== want.length) return false
  return ordered ? got.every((r, i) => r === want[i]) : [...got].sort().join('|') === [...want].sort().join('|')
}

/* ------------------------------------------------------------ HTML */

/** iframe-д оруулах HTML: console.log/алдааг эцэг цонх руу дамжуулна */
export function htmlDocument(html, css = '', js = '') {
  const bridge = `<script>(function(){var send=function(level,args){try{parent.postMessage({__lab:1,level:level,text:Array.prototype.map.call(args,function(a){try{return typeof a==='string'?a:JSON.stringify(a)}catch(e){return String(a)}}).join(' ')},'*')}catch(e){}};['log','info','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){send(k==='info'?'log':k,arguments);o&&o.apply(console,arguments)}});window.addEventListener('error',function(e){send('error',[e.message+(e.lineno?' (мөр '+e.lineno+')':'')])})})();<\/script>`
  return `<!doctype html><html><head><meta charset="utf-8">${bridge}<style>${css}</style></head><body>${html}<script>${js.replace(/<\/script/gi, '<\\/script')}<\/script></body></html>`
}
