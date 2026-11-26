import { useState } from 'react'
import { motion } from 'framer-motion'
import { Frame, Seg, Btn, Node, C, useStepper, StepControls } from './core.jsx'

/* =============================================================== SDLC cycle */

const SDLC = [
  { id: 'plan', label: 'Planning', mn: 'Төлөвлөлт', icon: '📝', text: 'Шаардлага цуглуулж, шинжилж SRS баримт бичнэ. Зардал, хугацааг тооцно.' },
  { id: 'design', label: 'Design', mn: 'Зохиомж', icon: '📐', text: 'Архитектур, UML, prototype. «Яаж бүтээх вэ?» гэдгийг шийднэ.' },
  { id: 'dev', label: 'Development', mn: 'Хөгжүүлэлт', icon: '⌨️', text: 'Кодчилол, code review, хувилбарын удирдлага (Git).' },
  { id: 'test', label: 'Testing', mn: 'Тестлэлт', icon: '🧪', text: 'Unit, integration, system, acceptance тест. Алдааг хэрэглэгчээс өмнө олно.' },
  { id: 'deploy', label: 'Deployment', mn: 'Байршуулалт', icon: '🚀', text: 'Production орчинд гаргаж хэрэглэгчдэд хүргэнэ (release).' },
  { id: 'maint', label: 'Maintenance', mn: 'Засвар үйлчилгээ', icon: '🔧', text: 'Алдаа засах, шинэ боломж нэмэх — шинэ мөчлөг дахин эхэлнэ.' },
]

export function SdlcCycle() {
  const s = useStepper(SDLC.length, { ms: 1600 })
  const cur = SDLC[s.step]
  const cx = 230
  const cy = 128
  const R = 100
  const pos = (i) => {
    const a = (-90 + i * 60) * (Math.PI / 180)
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)]
  }
  return (
    <Frame title="SDLC — хөгжүүлэлтийн амьдралын мөчлөг" caption={`${cur.mn}: ${cur.text}`} controls={<StepControls s={s} count={SDLC.length} />}>
      <svg viewBox="0 -4 460 262" role="img" aria-label="SDLC-ийн зургаан үе шат мөчлөг үүсгэнэ">
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.soft} strokeWidth="2" strokeDasharray="6 6" />
        <motion.circle
          cx={cx}
          cy={cy}
          r={R}
          fill="none"
          stroke={C.accent}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={2 * Math.PI * R}
          initial={false}
          animate={{ strokeDashoffset: 2 * Math.PI * R * (1 - (s.step + 1) / SDLC.length) }}
          transform={`rotate(-90 ${cx} ${cy})`}
          transition={{ duration: 0.5 }}
        />
        {SDLC.map((p, i) => {
          const [x, y] = pos(i)
          return (
            <Node
              key={p.id}
              x={x - 64}
              y={y - 20}
              w={128}
              h={40}
              icon={p.icon}
              label={p.label}
              active={s.step === i}
              onClick={() => s.set(i)}
              ariaLabel={`${i + 1}. ${p.mn}`}
            />
          )
        })}
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize="12" fill={C.dim}>
          алхам
        </text>
        <text x={cx} y={cy + 18} textAnchor="middle" fontSize="22" fontWeight="800" fill={C.ink}>
          {s.step + 1}/{SDLC.length}
        </text>
      </svg>
    </Frame>
  )
}

/* =================================================================== V-model */

const V_PAIRS = [
  { left: 'Бизнес шаардлага', right: 'Acceptance тест', text: 'Хэрэглэгч «энэ миний хүссэн зүйл мөн үү?» гэж шалгана.' },
  { left: 'Системийн шаардлага', right: 'System тест', text: 'Бүхэл системийг шаардлагатай харьцуулж шалгана.' },
  { left: 'Архитектурын зохиомж', right: 'Integration тест', text: 'Модуль хоорондын холболт зөв ажиллаж байгааг шалгана.' },
  { left: 'Модулийн зохиомж', right: 'Unit тест', text: 'Тус тусдаа функц, класс бүрийг шалгана.' },
]

export function VModel() {
  const [i, setI] = useState(3)
  const pair = V_PAIRS[i]
  const L = (k) => ({ x: 6 + k * 44, y: 10 + k * 50 })
  const Rt = (k) => ({ x: 444 - k * 44, y: 10 + k * 50 })
  return (
    <Frame
      title="V-загвар: тест бүр өөрийн шатны зохиомжтой холбогдоно"
      caption={`«${pair.left}» ↔ «${pair.right}»: ${pair.text}`}
    >
      <svg viewBox="0 0 600 270" role="group" aria-label="V хэлбэртэй хөгжүүлэлтийн загвар">
        {V_PAIRS.map((_, k) => (
          <line key={k} x1={L(k).x + 150} y1={L(k).y + 18} x2={Rt(k).x} y2={Rt(k).y + 18} stroke={i === k ? C.accent : C.soft} strokeWidth={i === k ? 2.5 : 1.5} strokeDasharray="5 4" />
        ))}
        {V_PAIRS.map((p, k) => (
          <g key={p.left}>
            <Node x={L(k).x} y={L(k).y} w={150} h={36} label={p.left} active={i === k} onClick={() => setI(k)} ariaLabel={`${p.left} ↔ ${p.right}`} />
            <Node x={Rt(k).x} y={Rt(k).y} w={150} h={36} label={p.right} active={i === k} tone="ok" onClick={() => setI(k)} ariaLabel={`${p.right} ↔ ${p.left}`} />
          </g>
        ))}
        <Node x={230} y={216} w={140} h={34} icon="⌨️" label="Кодчилол" active={false} />
        <line x1="288" y1="190" x2="250" y2="216" stroke={C.dim} strokeWidth="1.5" />
        <line x1="312" y1="190" x2="350" y2="216" stroke={C.dim} strokeWidth="1.5" />
        <text x="6" y="266" fontSize="11" fill={C.dim}>
          ⬇ Зохиомжийн чиглэл
        </text>
        <text x="594" y="266" fontSize="11" fill={C.dim} textAnchor="end">
          ⬆ Тестийн чиглэл
        </text>
      </svg>
    </Frame>
  )
}

/* ============================================================ Waterfall / Agile */

const WF = ['Шаардлага', 'Зохиомж', 'Хөгжүүлэлт', 'Тест', 'Байршуулалт']
const AGILE = ['Backlog', 'Sprint (1–4 долоо хоног)', 'Demo', 'Санал хүсэлт']

export function Methodology({ mode: initialMode = 'waterfall' }) {
  const [mode, setMode] = useState(initialMode)
  return (
    <Frame
      title="Waterfall ба Agile"
      caption={
        mode === 'waterfall'
          ? 'Waterfall: үе шат бүр дуусаж байж дараагийнх эхэлнэ. Эргэж засахад үнэтэй, хэрэглэгч төгсгөлд л бүтээгдэхүүнээ харна.'
          : 'Agile: богино Sprint-ээр жижиг хэсгийг гаргаж, хэрэглэгчээс санал авч, дараагийн Sprint-ийг тохируулна.'
      }
      controls={<Seg label="Аргачлал" value={mode} onChange={setMode} options={[{ value: 'waterfall', label: '🌊 Waterfall' }, { value: 'agile', label: '🔁 Agile' }]} />}
    >
      <svg viewBox="0 0 560 230" role="img" aria-label={mode === 'waterfall' ? 'Waterfall: шаталсан үе шатууд' : 'Agile: давтагдах Sprint-ийн мөчлөг'}>
        {mode === 'waterfall' ? (
          <g>
            {WF.map((w, k) => (
              <motion.g key={w} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.1 }}>
                <Node x={10 + k * 100} y={10 + k * 38} w={130} h={34} label={w} active={false} />
                {k < WF.length - 1 && <path d={`M${10 + k * 100 + 100} ${10 + k * 38 + 34} v4 h30 v0`} stroke={C.dim} strokeWidth="1.5" fill="none" />}
              </motion.g>
            ))}
            <text x="10" y="222" fontSize="11" fill={C.dim}>
              Нэг чиглэлтэй: өмнөх үе рүү буцахгүй
            </text>
          </g>
        ) : (
          <g>
            {AGILE.map((a, k) => {
              const ang = (-90 + k * 90) * (Math.PI / 180)
              const x = 280 + 112 * Math.cos(ang) - 70
              const y = 115 + 78 * Math.sin(ang) - 17
              return (
                <motion.g key={a} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: k * 0.1 }}>
                  <Node x={x} y={y} w={140} h={34} label={a} active={k === 1} />
                </motion.g>
              )
            })}
            <ellipse cx="280" cy="115" rx="112" ry="78" fill="none" stroke={C.soft} strokeWidth="2" strokeDasharray="6 6" />
            <motion.text
              x="280"
              y="120"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill={C.accent}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2.2, repeat: Infinity }}
            >
              ↻ давтана
            </motion.text>
          </g>
        )}
      </svg>
    </Frame>
  )
}

/* ==================================================================== Git flow */

const GIT_STEPS = [
  { text: 'main салбар дээр анхны commit-ууд (A, B).', commits: ['A', 'B'] },
  { text: 'git switch -c feature/login — шинэ салбар үүсгэнэ. main-д нөлөөлөхгүй.', commits: ['A', 'B'], branch: true },
  { text: 'feature дээр өөрийн commit-ууд (C, D). Зэрэгцээгээр main дээр E commit орно.', commits: ['A', 'B', 'E'], feat: ['C', 'D'], branch: true },
  { text: 'git merge feature/login — хоёр салбарыг нэгтгэж merge commit (M) үүснэ.', commits: ['A', 'B', 'E', 'M'], feat: ['C', 'D'], branch: true, merged: true },
]

export function GitFlow() {
  const s = useStepper(GIT_STEPS.length, { ms: 1900 })
  const cur = GIT_STEPS[s.step]
  const mx = (k) => 84 + k * 88
  return (
    <Frame title="Git: салбар үүсгэх ба нэгтгэх" caption={cur.text} controls={<StepControls s={s} count={GIT_STEPS.length} />}>
      <svg viewBox="0 0 520 190" role="img" aria-label="Git commit-ын граф">
        <text x="6" y="48" fontSize="11" fontWeight="700" fill={C.dim}>
          main
        </text>
        <text x="6" y="138" fontSize="11" fontWeight="700" fill={C.dim}>
          feature
        </text>
        <line x1={mx(0)} y1="44" x2={mx(Math.max(0, cur.commits.length - 1))} y2="44" stroke={C.ink} strokeWidth="3" />
        {cur.branch && (
          <>
            <path d={`M${mx(1)} 44 C ${mx(1) + 30} 44, ${mx(1) + 30} 134, ${mx(2)} 134`} stroke={C.accent} strokeWidth="3" fill="none" />
            {cur.feat && <line x1={mx(2)} y1="134" x2={mx(2 + (cur.feat.length - 1))} y2="134" stroke={C.accent} strokeWidth="3" />}
          </>
        )}
        {cur.merged && <path d={`M${mx(3)} 134 C ${mx(3) + 40} 134, ${mx(3) + 40} 44, ${mx(4)} 44`} stroke={C.accent} strokeWidth="3" fill="none" strokeDasharray="1 0" />}
        {cur.commits.map((c, k) => {
          const x = c === 'M' ? mx(4) : mx(k)
          return (
            <motion.g key={c} initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ transformOrigin: `${x}px 44px` }}>
              <circle cx={x} cy="44" r="15" fill={c === 'M' ? C.accent : C.surface} stroke={C.ink} strokeWidth="2.5" />
              <text x={x} y="49" textAnchor="middle" fontSize="13" fontWeight="800" fill={c === 'M' ? '#fff' : C.ink}>
                {c}
              </text>
            </motion.g>
          )
        })}
        {cur.feat?.map((c, k) => (
          <motion.g key={c} initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ transformOrigin: `${mx(2 + k)}px 134px` }}>
            <circle cx={mx(2 + k)} cy="134" r="15" fill={C.surface} stroke={C.accent} strokeWidth="2.5" />
            <text x={mx(2 + k)} y="139" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.ink}>
              {c}
            </text>
          </motion.g>
        ))}
      </svg>
    </Frame>
  )
}

/* ================================================================== CI/CD */

const PIPE = ['Commit', 'Build', 'Test', 'Staging', 'Production']
const ENVS = [
  { name: 'Development', who: 'Хөгжүүлэгч', text: 'Өөрийн компьютер — чөлөөтэй туршина, алдаа гарсан ч хамаагүй.' },
  { name: 'Testing', who: 'QA баг', text: 'Автомат ба гар тест — алдаа олох орчин.' },
  { name: 'Staging', who: 'Баг, тайлан', text: 'Production-тэй адил орчин — сүүлчийн шалгалт.' },
  { name: 'Production', who: 'Жинхэнэ хэрэглэгч', text: 'Бодит хэрэглэгч, бодит өгөгдөл — хамгийн болгоомжтой.' },
]

export function Pipeline({ mode: initialMode = 'cicd' }) {
  const [mode, setMode] = useState(initialMode)
  const [fail, setFail] = useState(false)
  const [env, setEnv] = useState(3)
  const s = useStepper(PIPE.length + 1, { ms: 900 })
  const reached = fail ? Math.min(s.step, 2) : s.step
  return (
    <Frame
      title={mode === 'cicd' ? 'CI/CD pipeline' : 'Орчнууд: dev → test → staging → production'}
      caption={
        mode === 'cicd'
          ? fail
            ? 'Тест унавал pipeline тэнд зогсож, алдаатай код production руу ХЭЗЭЭ Ч хүрэхгүй.'
            : 'Commit бүр автоматаар build → test → deploy замаар явна: гараар хийх алдаа багасна.'
          : `${ENVS[env].name} (${ENVS[env].who}): ${ENVS[env].text}`
      }
      controls={
        <>
          <Seg label="Төрөл" value={mode} onChange={setMode} options={[{ value: 'cicd', label: 'CI/CD' }, { value: 'env', label: 'Орчнууд' }]} />
          {mode === 'cicd' && (
            <>
              <Btn kind="primary" onClick={s.toggle}>
                {s.playing ? '⏸' : '▶ Ажиллуулах'}
              </Btn>
              <Btn onClick={() => { s.reset(); setFail((f) => !f) }}>🐞 {fail ? 'Тест давдаг болгох' : 'Тест унагах'}</Btn>
            </>
          )}
        </>
      }
    >
      <svg viewBox="0 0 560 130" role="img" aria-label={mode === 'cicd' ? 'CI/CD-ийн таван шат' : 'Дөрвөн орчин'}>
        {mode === 'cicd'
          ? PIPE.map((p, k) => {
              const done = k < reached
              const failed = fail && k === 2 && s.step >= 3
              return (
                <g key={p}>
                  {k > 0 && <line x1={k * 108 + 4} y1="62" x2={k * 108 + 14} y2="62" stroke={C.dim} strokeWidth="2" />}
                  <Node x={k * 108 + 14} y={36} w={92} h={52} label={p} sub={failed ? '❌ унав' : done ? '✅ давав' : k === reached && s.playing ? '⏳ …' : '·'} active={done || failed} tone={failed ? 'bad' : 'ok'} />
                </g>
              )
            })
          : ENVS.map((e, k) => (
              <g key={e.name}>
                {k > 0 && <line x1={k * 140 - 6} y1="62" x2={k * 140 + 6} y2="62" stroke={C.dim} strokeWidth="2" />}
                <Node x={k * 140 + 6} y={34} w={128} h={56} label={e.name} sub={e.who} active={env === k} tone={k === 3 ? 'bad' : 'accent'} onClick={() => setEnv(k)} />
              </g>
            ))}
      </svg>
    </Frame>
  )
}

/* ================================================================== Stacks */

const STACKS = {
  LAMP: [['Front-end', 'HTML · CSS · JS'], ['Back-end', 'PHP'], ['Server', 'Apache'], ['Database', 'MySQL'], ['OS', 'Linux']],
  MEAN: [['Front-end', 'Angular'], ['Back-end', 'Express.js'], ['Runtime', 'Node.js'], ['Database', 'MongoDB']],
  MERN: [['Front-end', 'React'], ['Back-end', 'Express.js'], ['Runtime', 'Node.js'], ['Database', 'MongoDB']],
}

export function StackLayers() {
  const [k, setK] = useState('MERN')
  const layers = STACKS[k]
  return (
    <Frame
      title="Software stack: давхаргууд"
      caption={k === 'LAMP' ? 'LAMP: Linux + Apache + MySQL + PHP — хамгийн эртний, найдвартай стек.' : k === 'MEAN' ? 'MEAN: бүх давхарга JavaScript (Angular front-end).' : 'MERN: MEAN-тэй адил боловч front-end нь React.'}
      controls={<Seg label="Стек" value={k} onChange={setK} options={Object.keys(STACKS).map((v) => ({ value: v, label: v }))} />}
    >
      <ul className="dg-stack" aria-label={`${k} стекийн давхарга`}>
        {layers.map(([role, tech], i) => (
          <motion.li key={`${k}-${role}`} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }} style={{ '--i': i }}>
            <span>{role}</span>
            <b>{tech}</b>
          </motion.li>
        ))}
      </ul>
    </Frame>
  )
}

/* ============================================================== Architecture */

export function Architecture() {
  const [k, setK] = useState('mono')
  const text = {
    mono: 'Monolith: бүх зүйл нэг дор. Эхэндээ хялбар, гэхдээ өсөхөд нэг хэсгийг тусад нь өргөтгөх боломжгүй.',
    tier: '3-tier: харагдац / логик / өгөгдөл тусдаа давхарга — нэг давхаргыг өөрчлөхөд бусад нь хөндөгдөхгүй.',
    micro: 'Microservices: жижиг, бие даасан сервисүүд. Тус бүрийг тусад нь байршуулж, өргөтгөнө — гэхдээ сүлжээ, төвөгтэй байдал нэмэгдэнэ.',
  }[k]
  return (
    <Frame
      title="Архитектурын хэв маяг"
      caption={text}
      controls={<Seg label="Хэв маяг" value={k} onChange={setK} options={[{ value: 'mono', label: 'Monolith' }, { value: 'tier', label: '3-tier' }, { value: 'micro', label: 'Microservices' }]} />}
    >
      <svg viewBox="0 0 520 210" role="img" aria-label="Архитектурын хэв маягийн схем">
        {k === 'mono' && (
          <g>
            <rect x="140" y="14" width="240" height="180" fill={C.surface} stroke={C.ink} strokeWidth="2" />
            {['UI', 'Бизнес логик', 'Өгөгдөлд хандалт'].map((t, i) => (
              <Node key={t} x={165} y={30 + i * 52} w={190} h={40} label={t} active={false} />
            ))}
            <text x="260" y="206" textAnchor="middle" fontSize="11" fill={C.dim}>
              нэг программ · нэг deploy
            </text>
          </g>
        )}
        {k === 'tier' && (
          <g>
            {[['Presentation', 'UI / browser'], ['Application', 'бизнес логик'], ['Data', 'өгөгдлийн сан']].map(([t, sub], i) => (
              <g key={t}>
                <Node x={150} y={10 + i * 66} w={220} h={50} label={t} sub={sub} active={i === 1} />
                {i < 2 && <path d={`M260 ${60 + i * 66} v16`} stroke={C.dim} strokeWidth="2" markerEnd="" />}
              </g>
            ))}
          </g>
        )}
        {k === 'micro' && (
          <g>
            <Node x={20} y={80} w={90} h={50} icon="🚪" label="API gateway" active />
            {['Хэрэглэгч', 'Захиалга', 'Төлбөр', 'Мэдэгдэл'].map((t, i) => (
              <g key={t}>
                <line x1="110" y1="105" x2="190" y2={30 + i * 48} stroke={C.dim} strokeWidth="1.5" />
                <Node x={190} y={10 + i * 48} w={120} h={40} label={t} active={false} />
                <line x1="310" y1={30 + i * 48} x2="350" y2={30 + i * 48} stroke={C.soft} strokeWidth="1.5" />
                <text x="360" y={35 + i * 48} fontSize="18">
                  🗄️
                </text>
              </g>
            ))}
            <text x="360" y="206" fontSize="11" fill={C.dim}>
              сервис бүр өөрийн DB-тэй
            </text>
          </g>
        )}
      </svg>
    </Frame>
  )
}

/* ================================================================= Variables */

export function VariableBox() {
  const [kw, setKw] = useState('let')
  const [age, setAge] = useState(25)
  const [err, setErr] = useState(false)
  const bump = () => {
    if (kw === 'const') {
      setErr(true)
      return
    }
    setErr(false)
    setAge((a) => a + 1)
  }
  return (
    <Frame
      title="Хувьсагч = нэртэй хайрцаг"
      caption={kw === 'let' ? 'let: утгыг дараа нь өөрчилж болно.' : 'const: нэг удаа онооно — дахин оноохыг оролдвол алдаа гарна.'}
      controls={
        <>
          <Seg label="Түлхүүр үг" value={kw} onChange={(v) => { setKw(v); setErr(false) }} options={[{ value: 'let', label: 'let' }, { value: 'const', label: 'const' }]} />
          <Btn kind="primary" onClick={bump}>
            age = age + 1
          </Btn>
          <Btn onClick={() => { setAge(25); setErr(false) }}>↺</Btn>
        </>
      }
    >
      <div className="dg-split" style={{ alignItems: 'center' }}>
        <motion.div key={age} className="dg-var" initial={{ scale: 0.85 }} animate={{ scale: 1 }} aria-label={`age хувьсагч, утга ${age}`}>
          <span className="dg-vname">age</span>
          <b>{age}</b>
          <span className="dg-vtype">number</span>
        </motion.div>
        <pre className="dg-code" style={{ flex: 1 }}>{`${kw} age = 25;\nage = age + 1;   // ${kw === 'let' ? `→ ${age}` : 'TypeError!'}`}</pre>
      </div>
      {err && (
        <div className="dg-summary fail" role="alert">
          ❌ TypeError: Assignment to constant variable.
        </div>
      )}
    </Frame>
  )
}
