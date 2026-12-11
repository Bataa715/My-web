'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Droplets, Eraser, Lightbulb, Loader2, Music2, PartyPopper, Pause, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSyncedState } from '@/hooks/use-synced-state';
import { newYearInfo, splitLeft } from './countdown';
import {
  daysDry,
  EMPTY_TREE,
  garland,
  health,
  MAX_ORNAMENTS,
  onTree,
  sanitizeTree,
  streak,
  water,
  type LightMode,
  type Ornament,
  type OrnamentKind,
  type TreeState,
} from './tree-model';

const COLORS = ['#e63946', '#f5c451', '#4cc9f0', '#c77dff', '#80ed99', '#ff8fab'];
const TOOLS: { kind: OrnamentKind; label: string; emoji?: string }[] = [
  { kind: 'ball', label: 'Бөмбөлөг' },
  { kind: 'bell', label: 'Хонх', emoji: '🔔' },
  { kind: 'candy', label: 'Чихэр', emoji: '🍬' },
  { kind: 'star', label: 'Од', emoji: '⭐' },
  { kind: 'heart', label: 'Зүрх', emoji: '💝' },
  { kind: 'snow', label: 'Цас', emoji: '❄️' },
  { kind: 'gift', label: 'Бэлэг', emoji: '🎁' },
  { kind: 'wish', label: 'Хүсэл', emoji: '📜' },
];
const EMOJI = Object.fromEntries(TOOLS.filter(t => t.emoji).map(t => [t.kind, t.emoji!])) as Record<OrnamentKind, string>;
const LIGHTS: { id: LightMode; label: string }[] = [
  { id: 'twinkle', label: 'Анивчих' },
  { id: 'chase', label: 'Гүйх' },
  { id: 'steady', label: 'Тогтмол' },
  { id: 'off', label: 'Унтраах' },
];
const BULB_COLORS = ['#ff4d5e', '#ffd166', '#3ddc97', '#4cc9f0', '#f72585'];

const uid = () => Math.random().toString(36).slice(2, 10);

export default function TreeApp() {
  const [raw, setRaw] = useSyncedState<TreeState>('newyear-tree', EMPTY_TREE);
  const tree = useMemo(() => sanitizeTree(raw), [raw]);
  const setTree = useCallback((fn: (t: TreeState) => TreeState) => setRaw(prev => fn(sanitizeTree(prev))), [setRaw]);

  const [tool, setTool] = useState<OrnamentKind | 'erase'>('ball');
  const [color, setColor] = useState(COLORS[0]);
  const [wishDraft, setWishDraft] = useState<{ x: number; y: number } | null>(null);
  const [wishText, setWishText] = useState('');
  const [reading, setReading] = useState<Ornament | null>(null);
  const [drops, setDrops] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [fireworks, setFireworks] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: string; moved: boolean } | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const info = newYearInfo(now);
  const left = splitLeft(info.ms);
  // midnight: start the show
  const wasCounting = useRef(!info.celebrating);
  useEffect(() => {
    if (info.celebrating && wasCounting.current) setFireworks(true);
    wasCounting.current = !info.celebrating;
  }, [info.celebrating]);
  useEffect(() => {
    if (info.celebrating) setFireworks(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hp = health(tree.watered, now);
  const dry = daysDry(tree.watered, now);
  const wateredToday = dry === 0;
  const lights = useMemo(() => garland(), []);

  // ------------------------------------------------------------ pointer on the tree

  const toTree = (e: React.PointerEvent | React.MouseEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: p.x, y: p.y };
  };

  const place = (e: React.PointerEvent<SVGSVGElement>) => {
    if (drag.current) return;
    const { x, y } = toTree(e);
    if (!onTree(x, y) || tool === 'erase') return;
    if (tree.ornaments.length >= MAX_ORNAMENTS) return;
    if (tool === 'wish') {
      setWishDraft({ x, y });
      setWishText('');
      return;
    }
    setTree(t => ({ ...t, ornaments: [...t.ornaments, { id: uid(), kind: tool, color, x, y }] }));
  };

  const startDrag = (e: React.PointerEvent, o: Ornament) => {
    e.stopPropagation();
    if (tool === 'erase') {
      setTree(t => ({ ...t, ornaments: t.ornaments.filter(x => x.id !== o.id) }));
      return;
    }
    drag.current = { id: o.id, moved: false };
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const moveDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const { x, y } = toTree(e);
    if (!onTree(x, y)) return;
    d.moved = true;
    setTree(t => ({ ...t, ornaments: t.ornaments.map(o => (o.id === d.id ? { ...o, x, y } : o)) }));
  };
  const endDrag = (o: Ornament) => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved && o.kind === 'wish') setReading(o);
  };

  const doWater = () => {
    setTree(t => water(t, new Date()));
    setDrops(n => n + 1);
  };

  const saveWish = () => {
    if (!wishDraft || !wishText.trim()) return;
    setTree(t => ({ ...t, ornaments: [...t.ornaments, { id: uid(), kind: 'wish', color: '#fff4d6', x: wishDraft.x, y: wishDraft.y, wish: wishText.trim().slice(0, 140) }] }));
    setWishDraft(null);
  };

  // tree look follows its health
  const sat = 0.45 + (hp / 100) * 0.55;
  const droop = hp < 50 ? 1.04 : 1;
  const wishes = tree.ornaments.filter(o => o.kind === 'wish').length;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(900px_500px_at_50%_0%,#1d2b5c_0%,#0a1024_60%,#060914_100%)] text-[#eef1ff]">
      <SkyCanvas fireworks={fireworks} />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
        <Link href="/#tools" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white/60 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Хэрэгслүүд
        </Link>
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#f5c451]/80">the tree i can keep alive</span>
      </header>

      <main className="relative z-10 mx-auto grid max-w-6xl gap-8 px-4 pb-24 sm:px-8 lg:grid-cols-[1fr_380px]">
        {/* ---------------- the tree */}
        <section className="flex flex-col items-center">
          <Countdown info={info} left={left} />
          <div className="relative w-full max-w-[520px]">
            <svg
              ref={svgRef}
              viewBox="0 0 400 520"
              className={cn('w-full touch-none select-none', tool === 'erase' ? 'cursor-crosshair' : 'cursor-copy')}
              onPointerDown={place}
              onPointerMove={moveDrag}
              role="img"
              aria-label="Гацуур мод"
            >
              <defs>
                <linearGradient id="leaf" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#2f9e5b" />
                  <stop offset="1" stopColor="#0f5c33" />
                </linearGradient>
                <radialGradient id="glow">
                  <stop offset="0" stopColor="#fff6c7" />
                  <stop offset="1" stopColor="#f5c451" stopOpacity="0" />
                </radialGradient>
                <filter id="soft">
                  <feGaussianBlur stdDeviation="2.2" />
                </filter>
              </defs>

              {/* snow ground */}
              <ellipse cx="200" cy="492" rx="190" ry="26" fill="#e9f1ff" opacity="0.9" />
              {/* presents */}
              <g>
                <rect x="96" y="452" width="44" height="34" rx="3" fill="#e63946" />
                <rect x="114" y="452" width="8" height="34" fill="#f5c451" />
                <rect x="262" y="458" width="38" height="28" rx="3" fill="#4cc9f0" />
                <rect x="277" y="458" width="8" height="28" fill="#fff" />
                <rect x="232" y="466" width="26" height="20" rx="3" fill="#c77dff" />
              </g>
              {/* trunk */}
              <rect x="182" y="430" width="36" height="46" rx="4" fill="#6b3f22" />

              {/* foliage */}
              <g style={{ filter: `saturate(${sat})`, transformOrigin: '200px 440px', transform: `scaleY(${droop})`, transition: 'filter 1s, transform 1s' }}>
                {[
                  [200, 70, 62, 175],
                  [200, 120, 108, 265],
                  [200, 190, 150, 355],
                  [200, 260, 175, 445],
                ].map(([cx, top, half, base], i) => (
                  <path
                    key={i}
                    d={`M${cx} ${top} L${cx + half} ${base} Q${cx} ${base + 18} ${cx - half} ${base} Z`}
                    fill="url(#leaf)"
                    stroke="#0b3d22"
                    strokeWidth="2"
                  />
                ))}
                {/* snow on the branches */}
                {[
                  [200, 175, 62],
                  [200, 265, 108],
                  [200, 355, 150],
                  [200, 445, 175],
                ].map(([cx, y, half], i) => (
                  <path key={i} d={`M${cx - half + 6} ${y - 2} Q${cx} ${y + 16} ${cx + half - 6} ${y - 2}`} stroke="#fff" strokeOpacity="0.85" strokeWidth="5" fill="none" strokeLinecap="round" />
                ))}
              </g>

              {/* garland lights */}
              {tree.lights !== 'off' &&
                lights.map(b => (
                  <g key={b.i}>
                    <circle cx={b.x} cy={b.y} r="9" fill={BULB_COLORS[b.i % 5]} opacity="0.35" filter="url(#soft)" className={cn(`bulb-${tree.lights}`)} style={{ animationDelay: tree.lights === 'chase' ? `${b.i * 0.09}s` : `${(b.i % 7) * 0.3}s` }} />
                    <circle cx={b.x} cy={b.y} r="4.2" fill={BULB_COLORS[b.i % 5]} className={cn(`bulb-${tree.lights}`)} style={{ animationDelay: tree.lights === 'chase' ? `${b.i * 0.09}s` : `${(b.i % 7) * 0.3}s` }} />
                  </g>
                ))}

              {/* ornaments */}
              {tree.ornaments.map(o => (
                <g
                  key={o.id}
                  onPointerDown={e => startDrag(e, o)}
                  onPointerUp={() => endDrag(o)}
                  className={cn('cursor-grab', tool === 'erase' && 'cursor-pointer')}
                  style={{ transformOrigin: `${o.x}px ${o.y}px` }}
                >
                  {o.kind === 'ball' ? (
                    <>
                      <line x1={o.x} y1={o.y - 14} x2={o.x} y2={o.y - 8} stroke="#d9c27a" strokeWidth="1.5" />
                      <circle cx={o.x} cy={o.y} r="9" fill={o.color} stroke="rgba(0,0,0,0.25)" />
                      <circle cx={o.x - 3} cy={o.y - 3} r="2.6" fill="#fff" opacity="0.7" />
                    </>
                  ) : o.kind === 'wish' ? (
                    <>
                      <line x1={o.x} y1={o.y - 12} x2={o.x} y2={o.y - 6} stroke="#d9c27a" strokeWidth="1.2" />
                      <rect x={o.x - 9} y={o.y - 6} width="18" height="22" rx="2" fill="#fff4d6" stroke="#c9a85a" transform={`rotate(-8 ${o.x} ${o.y})`} />
                      <path d={`M${o.x - 5} ${o.y + 1} h10 M${o.x - 5} ${o.y + 5} h10 M${o.x - 5} ${o.y + 9} h6`} stroke="#b08a3a" strokeWidth="1" transform={`rotate(-8 ${o.x} ${o.y})`} />
                    </>
                  ) : (
                    <text x={o.x} y={o.y} fontSize="20" textAnchor="middle" dominantBaseline="central">
                      {EMOJI[o.kind]}
                    </text>
                  )}
                </g>
              ))}

              {/* star */}
              <g className="tree-star" style={{ transformOrigin: '200px 58px' }}>
                <circle cx="200" cy="58" r="34" fill="url(#glow)" opacity="0.8" />
                <path d={starPath(200, 58, 22, 9)} fill="#f5c451" stroke="#fff3c4" strokeWidth="1.5" />
              </g>
            </svg>

            {/* watering drops */}
            <AnimatePresence>
              {drops > 0 && (
                <motion.div key={drops} className="pointer-events-none absolute inset-0" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.6, delay: 0.6 }}>
                  {Array.from({ length: 16 }, (_, i) => (
                    <motion.span
                      key={i}
                      className="absolute text-lg"
                      style={{ left: `${30 + Math.random() * 40}%`, top: '10%' }}
                      initial={{ y: 0, opacity: 0 }}
                      animate={{ y: 380, opacity: [0, 1, 1, 0] }}
                      transition={{ duration: 1.2, delay: i * 0.05 }}
                    >
                      💧
                    </motion.span>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <p className="mt-2 text-center text-xs text-white/50">
            Модон дээр дарж чимэглэл зүү · чирж зөө · {tool === 'erase' ? 'дарж арилга' : '«Арилгах»-аар хас'} · {tree.ornaments.length}/{MAX_ORNAMENTS}
          </p>
        </section>

        {/* ---------------- controls */}
        <aside className="space-y-5">
          <Panel>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Амьд байлгах</p>
                <p className="mt-1 text-lg font-extrabold">
                  {hp >= 85 ? 'Шинэхэн, ногоон 🌲' : hp >= 60 ? 'Жаахан цангаж байна' : 'Усаа нэхэж байна 🥀'}
                </p>
              </div>
              <button
                onClick={doWater}
                disabled={wateredToday}
                className="inline-flex items-center gap-2 rounded-full bg-[#4cc9f0] px-4 py-2.5 text-xs font-black uppercase tracking-wide text-[#06223a] transition hover:brightness-110 disabled:opacity-50"
              >
                <Droplets className="h-4 w-4" /> {wateredToday ? 'Усалсан' : 'Услах'}
              </button>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-[#80ed99] to-[#2f9e5b] transition-all duration-700" style={{ width: `${hp}%` }} />
            </div>
            <p className="mt-2 text-xs text-white/50">
              {streak(tree.watered, now) > 0 ? `${streak(tree.watered, now)} өдөр дараалан усалсан. ` : ''}Өдөрт нэг удаа усал — 3 хоног мартвал шарлаж унжина.
            </p>
          </Panel>

          <Panel>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Чимэглэл</p>
            <div className="grid grid-cols-4 gap-2">
              {TOOLS.map(t => (
                <button
                  key={t.kind}
                  onClick={() => setTool(t.kind)}
                  className={cn('flex flex-col items-center gap-1 rounded-2xl border py-2 text-[10px] font-bold transition', tool === t.kind ? 'border-[#f5c451] bg-[#f5c451]/15' : 'border-white/10 hover:border-white/30')}
                >
                  <span className="text-xl leading-none">{t.emoji ?? <span className="inline-block h-4 w-4 rounded-full" style={{ background: color }} />}</span>
                  {t.label}
                </button>
              ))}
            </div>
            {tool === 'ball' && (
              <div className="mt-3 flex gap-2">
                {COLORS.map(c => (
                  <button key={c} aria-label={c} onClick={() => setColor(c)} className={cn('h-7 w-7 rounded-full border-2', color === c ? 'border-white' : 'border-transparent')} style={{ background: c }} />
                ))}
              </div>
            )}
            <div className="mt-3 flex gap-2">
              <button onClick={() => setTool('erase')} className={cn('inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border py-2 text-xs font-bold', tool === 'erase' ? 'border-[#ff8a8a] text-[#ff8a8a]' : 'border-white/15 text-white/70')}>
                <Eraser className="h-3.5 w-3.5" /> Арилгах
              </button>
              <button onClick={() => setTree(t => ({ ...t, ornaments: [] }))} className="rounded-full border border-white/15 px-3 py-2 text-xs font-bold text-white/60 hover:text-white">
                Бүгдийг
              </button>
            </div>
            {wishes > 0 && <p className="mt-3 text-xs text-white/50">📜 {wishes} хүсэл өлгөсөн — дээр нь дарж унш.</p>}
          </Panel>

          <Panel>
            <p className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
              <Lightbulb className="h-3.5 w-3.5" /> Гэрэл
            </p>
            <div className="flex flex-wrap gap-2">
              {LIGHTS.map(l => (
                <button
                  key={l.id}
                  onClick={() => setTree(t => ({ ...t, lights: l.id }))}
                  className={cn('rounded-full border px-3.5 py-1.5 text-xs font-bold', tree.lights === l.id ? 'border-[#f5c451] bg-[#f5c451] text-[#0a1024]' : 'border-white/15 text-white/75')}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </Panel>

          <Panel>
            <div className="flex flex-wrap gap-2">
              <SingButton />
              <button onClick={() => setFireworks(f => !f)} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-xs font-black uppercase tracking-wide hover:border-white/50">
                <PartyPopper className="h-4 w-4" /> {fireworks ? 'Салют зогсоох' : 'Салют'}
              </button>
              <Link href="/tools/voice" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-xs font-black uppercase tracking-wide hover:border-white/50">
                <Sparkles className="h-4 w-4" /> Дуучин
              </Link>
            </div>
          </Panel>
        </aside>
      </main>

      {/* wish editor */}
      <AnimatePresence>
        {wishDraft && (
          <Modal onClose={() => setWishDraft(null)}>
            <p className="font-[family-name:var(--font-display)] text-3xl italic">Хүслээ бич</p>
            <p className="mt-1 text-sm text-[#3b3122]/70">2027 онд юу биелээсэй гэж хүсэж байна вэ?</p>
            <textarea autoFocus value={wishText} maxLength={140} onChange={e => setWishText(e.target.value)} className="mt-4 min-h-28 w-full rounded-xl border border-[#c9a85a]/50 bg-white/70 p-3 text-sm outline-none focus:border-[#b08a3a]" />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setWishDraft(null)} className="rounded-full px-4 py-2 text-xs font-bold text-[#3b3122]/70">
                Болих
              </button>
              <button onClick={saveWish} disabled={!wishText.trim()} className="rounded-full bg-[#3b3122] px-5 py-2 text-xs font-bold uppercase tracking-wide text-[#fff4d6] disabled:opacity-40">
                Өлгөх
              </button>
            </div>
          </Modal>
        )}
        {reading && (
          <Modal onClose={() => setReading(null)}>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#b08a3a]">хүсэл</p>
            <p className="mt-3 whitespace-pre-line font-[family-name:var(--font-display)] text-2xl italic leading-snug">{reading.wish}</p>
            <div className="mt-5 flex justify-end">
              <button onClick={() => setReading(null)} className="rounded-full bg-[#3b3122] px-5 py-2 text-xs font-bold uppercase tracking-wide text-[#fff4d6]">
                Хаах
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      <style>{`
        .bulb-twinkle { animation: tw 1.8s ease-in-out infinite; }
        .bulb-chase { animation: ch 1.6s linear infinite; }
        @keyframes tw { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
        @keyframes ch { 0%,100% { opacity: .25 } 15% { opacity: 1 } 40% { opacity: .25 } }
        .tree-star { animation: star 3.5s ease-in-out infinite; }
        @keyframes star { 0%,100% { transform: scale(1) rotate(0deg) } 50% { transform: scale(1.08) rotate(6deg) } }
        @media (prefers-reduced-motion: reduce) { .bulb-twinkle, .bulb-chase, .tree-star { animation: none } }
      `}</style>
    </div>
  );
}

function starPath(cx: number, cy: number, R: number, r: number) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${cx + Math.cos(a) * rad} ${cy + Math.sin(a) * rad} `;
  }
  return d + 'Z';
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">{children}</div>;
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        initial={{ y: 30, rotate: -2, opacity: 0 }}
        animate={{ y: 0, rotate: -1, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-[#fff4d6] p-6 text-[#3b3122] shadow-2xl"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

// ---------------------------------------------------------------- countdown

function Countdown({ info, left }: { info: ReturnType<typeof newYearInfo>; left: ReturnType<typeof splitLeft> }) {
  if (info.celebrating)
    return (
      <div className="mb-4 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#f5c451]">шинэ он</p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-[clamp(2.4rem,7vw,4.4rem)] font-semibold italic">Шинэ оны мэнд, {info.year}!</h1>
      </div>
    );
  const cells: [number, string][] = [
    [left.d, 'өдөр'],
    [left.h, 'цаг'],
    [left.m, 'минут'],
    [left.s, 'секунд'],
  ];
  return (
    <div className="mb-4 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#f5c451]">{info.year} он хүртэл</p>
      <div className="mt-2 flex justify-center gap-2 sm:gap-3">
        {cells.map(([v, l]) => (
          <div key={l} className="min-w-16 rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2 sm:min-w-20">
            <p className="text-3xl font-black tabular-nums sm:text-4xl">{String(v).padStart(2, '0')}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/50">{l}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- sing along (uses the synth)

function SingButton() {
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const stopRef = useRef<(() => void) | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => () => stopRef.current?.(), []);

  const toggle = async () => {
    if (state === 'playing') {
      stopRef.current?.();
      stopRef.current = null;
      setState('idle');
      return;
    }
    setState('loading');
    const [{ perform, PRESETS }, { parseSong, SONG_BY_ID }] = await Promise.all([import('@/features/voice/engine'), import('@/features/voice/songs')]);
    const song = SONG_BY_ID.get('jingle-bells')!;
    const ctx = ctxRef.current ?? new AudioContext();
    ctxRef.current = ctx;
    await ctx.resume();
    const perf = perform(
      ctx,
      ctx.destination,
      parseSong(song),
      { bpm: song.bpm, meter: song.meter },
      { preset: PRESETS[0], tempo: 1, transpose: 0, vibrato: 1, choir: true, accompaniment: true, bells: true, reverb: true },
      ctx.currentTime + 0.1
    );
    const t = setTimeout(() => setState('idle'), (perf.duration + 0.5) * 1000);
    stopRef.current = () => {
      clearTimeout(t);
      perf.stop();
    };
    setState('playing');
  };

  return (
    <button onClick={() => void toggle()} className="inline-flex items-center gap-2 rounded-full bg-[#f5c451] px-4 py-2.5 text-xs font-black uppercase tracking-wide text-[#0a1024] hover:brightness-110">
      {state === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : state === 'playing' ? <Pause className="h-4 w-4" /> : <Music2 className="h-4 w-4" />}
      {state === 'playing' ? 'Зогсоох' : 'Jingle Bells дуулуулах'}
    </button>
  );
}

// ---------------------------------------------------------------- snow + fireworks

function SkyCanvas({ fireworks }: { fireworks: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fw = useRef(fireworks);
  fw.current = fireworks;

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    type P = { x: number; y: number; vx: number; vy: number; life: number; color: string };
    const sparks: P[] = [];
    const flakes = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2, v: 0.0006 + Math.random() * 0.0012, p: Math.random() * 6 }));
    let nextBurst = 0;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const burst = () => {
      const x = w * (0.15 + Math.random() * 0.7);
      const y = h * (0.1 + Math.random() * 0.3);
      const color = ['#ff4d5e', '#ffd166', '#4cc9f0', '#c77dff', '#80ed99', '#ffffff'][Math.floor(Math.random() * 6)];
      for (let i = 0; i < 70; i++) {
        const a = (i / 70) * Math.PI * 2;
        const s = 1.5 + Math.random() * 2.8;
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
      }
    };
    const tick = (t: number) => {
      ctx.fillStyle = 'rgba(6,9,20,0.0)';
      ctx.clearRect(0, 0, w, h);
      if (!reduce) {
        for (const f of flakes) {
          f.y += f.v;
          f.p += 0.01;
          if (f.y > 1) {
            f.y = -0.02;
            f.x = Math.random();
          }
          ctx.beginPath();
          ctx.fillStyle = `rgba(255,255,255,${0.35 + f.r / 5})`;
          ctx.arc(f.x * w + Math.sin(f.p) * 8, f.y * h, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (fw.current && t > nextBurst) {
        burst();
        nextBurst = t + 500 + Math.random() * 700;
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.vx *= 0.985;
        s.life -= 0.012;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, s.y, 2.2, 2.2);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
