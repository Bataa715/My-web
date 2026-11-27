import { useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Frame, Seg, Btn, Node, C, useStepper, StepControls } from './core.jsx'

/* ======================================================= client → server */

const CS_STEPS = [
  { at: 'browser', text: 'Хэрэглэгч хаяг бичээд Enter дарна: shop.mn/products' },
  { at: 'dns', text: 'DNS «shop.mn» нэрийг IP хаяг (203.0.113.7) руу хөрвүүлнэ.' },
  { at: 'server', text: 'Browser серверт HTTP хүсэлт илгээнэ: GET /products', packet: 'GET /products' },
  { at: 'db', text: 'Сервер өгөгдлийн сангаас бүтээгдэхүүнийг асууна: SELECT * FROM products', packet: 'SELECT …' },
  { at: 'server', text: 'DB мөрүүдийг буцаана. Сервер тэднээс HTML (эсвэл JSON) бэлддэг.', packet: 'rows' },
  { at: 'browser', text: 'Сервер «200 OK» + HTML хариулна. Browser хуудсыг зурна.', packet: '200 OK' },
]
const CS_POS = { browser: [20, 120], dns: [255, 14], server: [265, 120], db: [490, 120] }

export function ClientServer() {
  const s = useStepper(CS_STEPS.length, { ms: 1700 })
  const cur = CS_STEPS[s.step]
  const [px, py] = CS_POS[cur.at]
  return (
    <Frame
      title="Вэб хэрхэн ажилладаг вэ: хүсэлт → хариу"
      caption={cur.text}
      controls={<StepControls s={s} count={CS_STEPS.length} />}
    >
      <svg viewBox="0 0 640 230" role="img" aria-label="Browser, DNS, сервер, өгөгдлийн сангийн хүсэлтийн урсгал">
        <defs>
          <marker id="cs-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0L10 5L0 10z" fill={C.dim} />
          </marker>
        </defs>
        <line x1="130" y1="146" x2="265" y2="146" stroke={C.dim} strokeWidth="1.5" markerEnd="url(#cs-arr)" />
        <line x1="375" y1="146" x2="480" y2="146" stroke={C.dim} strokeWidth="1.5" markerEnd="url(#cs-arr)" />
        <line x1="75" y1="118" x2="265" y2="48" stroke={C.soft} strokeWidth="1.5" strokeDasharray="5 5" />
        <Node x={20} y={120} w={110} h={52} icon="💻" label="Browser" sub="клиент" active={cur.at === 'browser'} />
        <Node x={255} y={14} w={130} h={44} icon="📖" label="DNS" sub="нэр → IP хаяг" active={cur.at === 'dns'} tone="purple" />
        <Node x={265} y={120} w={110} h={52} icon="🖥️" label="Сервер" sub="back-end" active={cur.at === 'server'} />
        <Node x={480} y={120} w={150} h={52} icon="🗄️" label="Өгөгдлийн сан" sub="DB" active={cur.at === 'db'} tone="warn" />
        {cur.packet && (
          <motion.g initial={false} animate={{ x: px, y: py - 34 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }}>
            <rect width="104" height="24" fill="#111" />
            <text x="52" y="16" fill="#fff" fontSize="11.5" fontWeight="700" textAnchor="middle">
              {cur.packet}
            </text>
          </motion.g>
        )}
        <text x="20" y="214" fontSize="11" fill={C.dim}>
          Алхам {s.step + 1}: {cur.at === 'browser' ? 'клиент' : cur.at === 'server' ? 'сервер' : cur.at === 'dns' ? 'DNS' : 'өгөгдлийн сан'}
        </text>
      </svg>
    </Frame>
  )
}

/* ================================================================ DOM tree */

const DOM_CODE = [
  '<html>',
  '  <body>',
  '    <h1 id="t">Сайн уу</h1>',
  '    <ul>',
  '      <li>Нэг</li>',
  '      <li>Хоёр</li>',
  '    </ul>',
  '  </body>',
  '</html>',
]
const DOM_NODES = [
  { id: 'html', label: 'html', x: 250, y: 6, lines: [0, 8], kind: 'element', info: 'Язгуур элемент — document.documentElement' },
  { id: 'body', label: 'body', x: 250, y: 66, lines: [1, 7], kind: 'element', info: 'Харагдах агуулгыг хадгална — document.body' },
  { id: 'h1', label: 'h1', x: 110, y: 126, lines: [2], kind: 'element', info: 'Гарчгийн элемент. id="t" нь түүний attribute — document.getElementById("t")' },
  { id: 'ul', label: 'ul', x: 390, y: 126, lines: [3, 6], kind: 'element', info: 'Жагсаалт. Хүүхэд нь 2 ширхэг li — ul.children.length === 2' },
  { id: 'h1t', label: '"Сайн уу"', x: 110, y: 190, lines: [2], kind: 'text', info: 'Text node — элемент биш, h1.firstChild / h1.textContent' },
  { id: 'li1', label: 'li', x: 320, y: 190, lines: [4], kind: 'element', info: 'Жагсаалтын 1-р зүйл' },
  { id: 'li2', label: 'li', x: 440, y: 190, lines: [5], kind: 'element', info: 'Жагсаалтын 2-р зүйл — li1.nextElementSibling' },
]
const DOM_EDGES = [['html', 'body'], ['body', 'h1'], ['body', 'ul'], ['h1', 'h1t'], ['ul', 'li1'], ['ul', 'li2']]

export function DomTree() {
  const [sel, setSel] = useState('body')
  const cur = DOM_NODES.find((n) => n.id === sel)
  const byId = Object.fromEntries(DOM_NODES.map((n) => [n.id, n]))
  return (
    <Frame title="HTML → DOM мод" caption={`${cur.kind === 'text' ? 'Text node' : 'Элемент'}: ${cur.info}`}>
      <div className="dg-split">
        <pre className="dg-code" aria-label="HTML код" style={{ flex: '0 1 250px' }}>
          {DOM_CODE.map((l, i) => (
            <span key={i} className={cur.lines.length === 2 ? (i >= cur.lines[0] && i <= cur.lines[1] ? 'hl' : '') : cur.lines.includes(i) ? 'hl' : ''}>
              {l}
              {'\n'}
            </span>
          ))}
        </pre>
        <svg viewBox="60 0 460 250" role="group" aria-label="DOM модны зангилаанууд" style={{ flex: '1 1 340px', minWidth: 300 }}>
          {DOM_EDGES.map(([a, b]) => (
            <line key={a + b} x1={byId[a].x + 40} y1={byId[a].y + 36} x2={byId[b].x + 40} y2={byId[b].y} stroke={C.dim} strokeWidth="1.5" />
          ))}
          {DOM_NODES.map((n) => (
            <Node
              key={n.id}
              x={n.x}
              y={n.y}
              w={n.kind === 'text' ? 104 : 80}
              h={38}
              label={n.label}
              active={sel === n.id}
              tone={n.kind === 'text' ? 'warn' : 'accent'}
              onClick={() => setSel(n.id)}
              ariaLabel={`${n.label} зангилаа`}
            />
          ))}
        </svg>
      </div>
    </Frame>
  )
}

/* ================================================================ Box model */

export function BoxModel() {
  const [m, setM] = useState(16)
  const [b, setB] = useState(4)
  const [p, setP] = useState(16)
  const cw = 120
  const ch = 52
  const W = cw + 2 * (p + b + m)
  const H = ch + 2 * (p + b + m)
  const pad = 14
  return (
    <Frame
      title="CSS box model"
      caption="Элемент бүр хайрцаг: агуулга (content) → padding → border → margin. Гулсуураар тохируулж харна уу."
      controls={
        <>
          {[
            ['margin', m, setM, '#f2a65a'],
            ['border', b, setB, '#e4c15a'],
            ['padding', p, setP, '#8bc78b'],
          ].map(([name, val, set]) => (
            <label key={name} className="dg-range">
              <span>
                {name}: <b>{val}px</b>
              </span>
              <input type="range" min="0" max="40" value={val} onChange={(e) => set(Number(e.target.value))} aria-label={`${name} хэмжээ`} />
            </label>
          ))}
        </>
      }
    >
      <div className="dg-split">
        <svg viewBox={`0 0 ${W + pad * 2} ${H + pad * 2}`} style={{ maxWidth: 360, width: '100%' }} role="img" aria-label="Box model-ийн давхаргууд">
          <g transform={`translate(${pad},${pad})`}>
            <rect width={W} height={H} fill="#f6dfc4" stroke="#c8a77d" strokeDasharray="4 3" />
            <rect x={m} y={m} width={W - 2 * m} height={H - 2 * m} fill="#ecd88c" stroke="#8a6d1f" strokeWidth={Math.max(b, 0.5)} />
            <rect x={m + b} y={m + b} width={W - 2 * (m + b)} height={H - 2 * (m + b)} fill="#cfe6c9" />
            <rect x={m + b + p} y={m + b + p} width={cw} height={ch} fill="#7fb4e8" stroke="#2c5f93" />
            <text x={m + b + p + cw / 2} y={m + b + p + ch / 2 + 4} fontSize="13" fontWeight="800" textAnchor="middle" fill="#0b2a47">
              content
            </text>
            <text x={4} y={12} fontSize="10" fill="#7a5a2a">
              margin
            </text>
          </g>
        </svg>
        <pre className="dg-code">
          {`.card {\n  margin: ${m}px;\n  border: ${b}px solid;\n  padding: ${p}px;\n  width: ${cw}px;\n}\n\n/* нийт өргөн =\n   ${cw} + 2×${p} + 2×${b} = ${cw + 2 * p + 2 * b}px\n   (margin нэмбэл ${cw + 2 * p + 2 * b + 2 * m}px) */`}
        </pre>
      </div>
    </Frame>
  )
}

/* ================================================================ Flexbox */

export function FlexDemo() {
  const [dir, setDir] = useState('row')
  const [just, setJust] = useState('flex-start')
  const [align, setAlign] = useState('flex-start')
  return (
    <Frame
      title="Flexbox тоглоомын талбай"
      caption="Үндсэн тэнхлэг (justify-content) ба хөндлөн тэнхлэг (align-items) хоёр өөр. direction-ыг солиход тэнхлэгүүд солигдоно."
      controls={
        <>
          <Seg label="flex-direction" value={dir} onChange={setDir} options={[{ value: 'row', label: 'row' }, { value: 'column', label: 'column' }]} />
          <Seg
            label="justify-content"
            value={just}
            onChange={setJust}
            options={['flex-start', 'center', 'space-between', 'space-around'].map((v) => ({ value: v, label: v }))}
          />
          <Seg label="align-items" value={align} onChange={setAlign} options={['flex-start', 'center', 'flex-end'].map((v) => ({ value: v, label: v }))} />
        </>
      }
    >
      <div className="dg-split">
        <div className="dg-flexbox" style={{ flexDirection: dir, justifyContent: just, alignItems: align }} aria-label="Flex container-ийн жишээ">
          {['A', 'B', 'C'].map((l, i) => (
            <motion.div layout key={l} className="dg-flexitem" style={{ background: ['#e8a0a0', '#e4c15a', '#8bc78b'][i], height: 28 + i * 14, width: 40 + i * 6 }}>
              {l}
            </motion.div>
          ))}
        </div>
        <pre className="dg-code">{`.container {\n  display: flex;\n  flex-direction: ${dir};\n  justify-content: ${just};\n  align-items: ${align};\n}`}</pre>
      </div>
    </Frame>
  )
}

/* =============================================================== Event bubble */

export function EventBubble() {
  const reduce = useReducedMotion()
  const [log, setLog] = useState([])
  const [active, setActive] = useState(null)
  const timers = useRef([])

  const run = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setLog([])
    const seq = [
      ['capture', 'outer'], ['capture', 'middle'], ['target', 'inner'], ['bubble', 'middle'], ['bubble', 'outer'],
    ]
    seq.forEach(([phase, who], i) => {
      timers.current.push(
        setTimeout(() => {
          setActive(who)
          setLog((l) => [...l, `${i + 1}. ${phase === 'capture' ? '⬇ capture' : phase === 'target' ? '🎯 target' : '⬆ bubble'} → ${who}`])
          if (i === seq.length - 1) timers.current.push(setTimeout(() => setActive(null), 500))
        }, reduce ? 0 : i * 650),
      )
    })
  }

  const box = (who, label, children, pad) => (
    <div className={`dg-evbox${active === who ? ' on' : ''}`} style={{ padding: pad }}>
      <span className="dg-evlabel">{label}</span>
      {children}
    </div>
  )

  return (
    <Frame
      title="Event: capture → target → bubble"
      caption="Click хийхэд event эхлээд дээрээс доош (capture), зорилтот элемент дээр (target), дараа нь дээш (bubble) явна. addEventListener-ийн default нь bubble."
      controls={<Btn kind="primary" onClick={run}>👆 Дотоод хайрцгийг дар</Btn>}
    >
      <div className="dg-split">
        <button type="button" className="dg-evwrap" onClick={run} aria-label="Дотоод хайрцагт click хийх">
          {box('outer', 'div#outer', box('middle', 'div#middle', box('inner', 'button#inner', null, 14), 18), 18)}
        </button>
        <ol className="dg-log" aria-live="polite">
          {log.length === 0 ? <li className="faint">Click хийж урсгалыг харна уу</li> : log.map((l) => <li key={l}>{l}</li>)}
        </ol>
      </div>
    </Frame>
  )
}

/* =============================================================== Array methods */

const ARR = [1, 2, 3, 4, 5]
const ARR_METHODS = {
  map: { code: 'arr.map(x => x * 2)', run: () => ARR.map((x) => x * 2), mark: () => true, result: (r) => `[${r.join(', ')}]`, note: 'Элемент бүрийг хувиргаж ШИНЭ массив буцаана (урт хэвээр).' },
  filter: { code: 'arr.filter(x => x % 2 === 0)', run: () => ARR.filter((x) => x % 2 === 0), mark: (x) => x % 2 === 0, result: (r) => `[${r.join(', ')}]`, note: 'Нөхцөлд таарсныг үлдээнэ — урт багасч болно.' },
  reduce: { code: 'arr.reduce((acc, x) => acc + x, 0)', run: () => ARR.reduce((a, x) => a + x, 0), mark: () => true, result: (r) => String(r), note: 'Бүгдийг НЭГ утга болгон нэгтгэнэ (нийлбэр, дундаж, обьект …).' },
  find: { code: 'arr.find(x => x > 3)', run: () => ARR.find((x) => x > 3), mark: (x) => x === 4, result: (r) => String(r), note: 'Нөхцөлд эхэлж таарсан НЭГ элемент (олдохгүй бол undefined).' },
}

export function ArrayMethods() {
  const [m, setM] = useState('map')
  const cfg = ARR_METHODS[m]
  const res = cfg.run()
  return (
    <Frame
      title="Массивын методууд: map · filter · reduce · find"
      caption={cfg.note}
      controls={<Seg label="Метод" value={m} onChange={setM} options={Object.keys(ARR_METHODS).map((k) => ({ value: k, label: k }))} />}
    >
      <div className="dg-arr">
        <div className="dg-arrrow" aria-label="Эх массив">
          {ARR.map((x) => (
            <span key={x} className={`dg-cell${cfg.mark(x) ? ' pass' : ' skip'}`}>
              {x}
            </span>
          ))}
        </div>
        <div className="dg-arrow" aria-hidden>
          ⬇ <code>{cfg.code}</code>
        </div>
        <motion.div key={m} className="dg-arrrow" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} aria-label="Үр дүн">
          {Array.isArray(res) ? (
            res.length === 0 ? <span className="faint">[]</span> : res.map((x, i) => <span key={i} className="dg-cell out">{x}</span>)
          ) : (
            <span className="dg-cell out">{String(res)}</span>
          )}
        </motion.div>
        <div className="dg-res">→ {cfg.result(res)}</div>
      </div>
    </Frame>
  )
}

/* =============================================================== HTTP status */

const STATUS = [
  { cls: '1xx', name: 'Мэдээлэл', icon: 'ℹ️', color: '#6b7a99', items: [['100', 'Continue — үргэлжлүүл'], ['101', 'Switching Protocols']] },
  { cls: '2xx', name: 'Амжилттай', icon: '✅', color: '#15803d', items: [['200', 'OK'], ['201', 'Created — шинэ нөөц үүсэв'], ['204', 'No Content']] },
  { cls: '3xx', name: 'Чиглүүлэлт', icon: '↪️', color: '#2563eb', items: [['301', 'Moved Permanently'], ['302', 'Found (түр шилжсэн)'], ['304', 'Not Modified']] },
  { cls: '4xx', name: 'Клиентийн алдаа', icon: '⚠️', color: '#b45309', items: [['400', 'Bad Request'], ['401', 'Unauthorized — нэвтрээгүй'], ['403', 'Forbidden — эрхгүй'], ['404', 'Not Found'], ['405', 'Method Not Allowed']] },
  { cls: '5xx', name: 'Серверийн алдаа', icon: '💥', color: '#b91c1c', items: [['500', 'Internal Server Error'], ['502', 'Bad Gateway'], ['503', 'Service Unavailable']] },
]

export function HttpStatus() {
  const [open, setOpen] = useState('2xx')
  const cur = STATUS.find((s) => s.cls === open)
  return (
    <Frame title="HTTP статус кодын ангилал" caption="Эхний цифр нь ангиллыг заана: 2 = амжилт, 4 = та алдсан, 5 = сервер алдсан.">
      <div className="dg-status" role="tablist" aria-label="Статус кодын ангилал">
        {STATUS.map((s) => (
          <button
            key={s.cls}
            role="tab"
            aria-selected={open === s.cls}
            className={open === s.cls ? 'on' : ''}
            style={{ '--c': s.color }}
            onClick={() => setOpen(s.cls)}
          >
            <span aria-hidden>{s.icon}</span>
            <b>{s.cls}</b>
            <small>{s.name}</small>
          </button>
        ))}
      </div>
      <ul className="dg-codes" style={{ '--c': cur.color }}>
        {cur.items.map(([code, text]) => (
          <li key={code}>
            <b>{code}</b> {text}
          </li>
        ))}
      </ul>
    </Frame>
  )
}

/* =============================================================== Flask flow */

const FLASK_CODE = [
  '@app.route("/hello/<name>")',
  'def hello(name):',
  '    return f"Сайн уу, {name}!"',
]
const FLASK_STEPS = [
  { box: 0, lines: [], text: 'Browser: GET /hello/Bat хүсэлт Flask сервер рүү ирнэ.' },
  { box: 1, lines: [0], text: 'Flask URL-ыг route-уудтай харьцуулна: "/hello/<name>" таарна, name = "Bat".' },
  { box: 2, lines: [1, 2], text: 'Таарсан view функц hello("Bat") дуудагдаж, хариуг бүрдүүлнэ.' },
  { box: 3, lines: [], text: 'Flask Response үүсгэнэ: 200 OK + "Сайн уу, Bat!". Browser үүнийг харуулна.' },
]
const FLASK_BOXES = [['Request', 'GET /hello/Bat', '🌐'], ['Route', 'URL таарна', '🧭'], ['View функц', 'hello(name)', '🐍'], ['Response', '200 OK', '📨']]

export function FlaskFlow() {
  const s = useStepper(FLASK_STEPS.length, { ms: 1800 })
  const cur = FLASK_STEPS[s.step]
  return (
    <Frame title="Flask: request → route → view → response" caption={cur.text} controls={<StepControls s={s} count={FLASK_STEPS.length} />}>
      <div className="dg-split">
        <svg viewBox="0 0 330 250" style={{ flex: '1 1 300px', minWidth: 260 }} role="img" aria-label="Flask хүсэлтийн дөрвөн алхам">
          {FLASK_BOXES.map(([l, sub, icon], i) => (
            <g key={l}>
              {i > 0 && <line x1="165" y1={i * 62 - 8} x2="165" y2={i * 62 + 6} stroke={C.dim} strokeWidth="2" />}
              <Node x={55} y={i * 62 + 4} w={220} h={46} icon={icon} label={l} sub={sub} active={cur.box === i} />
            </g>
          ))}
        </svg>
        <pre className="dg-code" aria-label="Flask код">
          {FLASK_CODE.map((l, i) => (
            <span key={i} className={cur.lines.includes(i) ? 'hl' : ''}>
              {l}
              {'\n'}
            </span>
          ))}
        </pre>
      </div>
    </Frame>
  )
}

/* =============================================================== REST CRUD */

const REST = [
  { crud: 'Create', method: 'POST', route: '/books', status: '201 Created', req: '{ "title": "Dune" }', res: '{ "id": 7, "title": "Dune" }' },
  { crud: 'Read', method: 'GET', route: '/books/7', status: '200 OK', req: '—', res: '{ "id": 7, "title": "Dune" }' },
  { crud: 'Update', method: 'PUT', route: '/books/7', status: '200 OK', req: '{ "title": "Dune (2nd ed.)" }', res: '{ "id": 7, "title": "Dune (2nd ed.)" }' },
  { crud: 'Delete', method: 'DELETE', route: '/books/7', status: '204 No Content', req: '—', res: '(хоосон)' },
]
const METHOD_COLOR = { GET: '#2563eb', POST: '#15803d', PUT: '#b45309', DELETE: '#b91c1c' }

export function RestCrud() {
  const [i, setI] = useState(0)
  const r = REST[i]
  return (
    <Frame title="REST API: CRUD ↔ HTTP method" caption="Нөөц (resource) нэр үгээр, үйлдэл нь HTTP method-оор илэрнэ. Мөрийг сонгож хүсэлт/хариуг харна уу.">
      <div className="dg-rest" role="tablist" aria-label="CRUD үйлдэл">
        {REST.map((x, k) => (
          <button key={x.crud} role="tab" aria-selected={i === k} className={i === k ? 'on' : ''} onClick={() => setI(k)}>
            <b>{x.crud}</b>
            <span className="dg-method" style={{ background: METHOD_COLOR[x.method] }}>
              {x.method}
            </span>
            <code>{x.route}</code>
          </button>
        ))}
      </div>
      <div className="dg-split">
        <pre className="dg-code">{`${r.method} ${r.route}\nContent-Type: application/json\n\n${r.req === '—' ? '' : r.req}`}</pre>
        <pre className="dg-code">{`HTTP ${r.status}\n\n${r.res}`}</pre>
      </div>
    </Frame>
  )
}

/* =============================================================== Unit test */

export function UnitTest() {
  const [buggy, setBuggy] = useState(false)
  const [ran, setRan] = useState(false)
  const fn = buggy ? (a, b) => a - b : (a, b) => a + b
  const tests = useMemo(
    () => [
      ['add(2, 3) == 5', [2, 3], 5],
      ['add(-1, 1) == 0', [-1, 1], 0],
      ['add(0, 0) == 0', [0, 0], 0],
    ],
    [],
  )
  const results = tests.map(([label, args, want]) => ({ label, got: fn(...args), want, pass: fn(...args) === want }))
  const fails = results.filter((r) => !r.pass).length
  return (
    <Frame
      title="Unit test: PASS эсвэл FAIL"
      caption="Тест нь функцийн зан үйлийг автоматаар шалгана. Кодод алдаа орвол ядаж нэг тест FAIL болж, алдааг шууд мэдэгдэнэ."
      controls={
        <>
          <Btn kind="primary" onClick={() => setRan(true)}>
            ▶ Тест ажиллуулах
          </Btn>
          <Btn
            onClick={() => {
              setBuggy((b) => !b)
              setRan(false)
            }}
          >
            🐛 {buggy ? 'Алдааг засах' : 'Алдаа оруулах'}
          </Btn>
        </>
      }
    >
      <div className="dg-split">
        <pre className="dg-code">{`def add(a, b):\n    return a ${buggy ? '-' : '+'} b`}</pre>
        <div style={{ flex: 1, minWidth: 0 }}>
          <ul className="dg-tests" aria-live="polite">
            {results.map((r) => (
              <li key={r.label} className={ran ? (r.pass ? 'pass' : 'fail') : ''}>
                <span aria-hidden>{ran ? (r.pass ? '✅' : '❌') : '⏳'}</span>
                <code>{r.label}</code>
                <b>{ran ? (r.pass ? 'PASS' : `FAIL (${r.got})`) : '—'}</b>
              </li>
            ))}
          </ul>
          {ran && (
            <div className={`dg-summary ${fails ? 'fail' : 'pass'}`} role="status">
              {fails ? `❌ ${fails} тест унав — алдааг засаарай` : '✅ Бүх тест давлаа'}
            </div>
          )}
        </div>
      </div>
    </Frame>
  )
}
