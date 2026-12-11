'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Camera,
  Check,
  Download,
  Heart,
  ImagePlus,
  Link2,
  Loader2,
  RefreshCw,
  RotateCcw,
  Send,
  Share2,
  SwitchCamera,
  Trash2,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  FILTERS,
  normalizeBoothMeta,
  normalizePart,
  PAPERS,
  shotSize,
  stripDate,
  type BoothFilter,
  type BoothMeta,
  type BoothMode,
  type BoothPaper,
} from './booth-model';
import { renderShot, shutterSound, useCamera } from './camera';
import {
  createRoom,
  forgetRoom,
  imageUrl,
  isLocalRoom,
  listRooms,
  loadImage,
  rememberRoom,
  shareLink,
  uploadImage,
  useRoom,
  type RoomRef,
} from './room';
import { composeStrip, downloadDataUrl, shareImage } from './strip';

type Role = 'a' | 'b' | 'solo';
type Screen = 'home' | 'shoot' | 'review' | 'sending' | 'wait' | 'join' | 'final';

const ROLE_KEY = (id: string) => `booth-role:${id}`;
const NAME_KEY = 'booth-name';

const readLS = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const writeLS = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* private mode */
  }
};

// =====================================================================================

export default function PhotoboothApp() {
  const router = useRouter();
  const params = useSearchParams();
  const roomId = params.get('b');
  const room = useRoom(roomId);

  const [screen, setScreen] = useState<Screen>('home');
  const [role, setRole] = useState<Role>('solo');
  const [localMeta, setLocalMeta] = useState<BoothMeta>(() => normalizeBoothMeta({}));
  const [shots, setShots] = useState<(string | null)[]>([]);
  const [retake, setRetake] = useState<number | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');

  useEffect(() => setName(readLS(NAME_KEY) ?? ''), []);

  const meta = roomId && room.fields ? normalizeBoothMeta(room.fields.meta) : localMeta;
  const partA = roomId ? normalizePart(room.fields?.a) : null;
  const partB = roomId ? normalizePart(room.fields?.b) : null;

  // Decide where an opened link lands.
  const routed = useRef<string | null>(null);
  useEffect(() => {
    if (!roomId || !room.fields || routed.current === roomId) return;
    routed.current = roomId;
    setShots(Array(normalizeBoothMeta(room.fields.meta).frames).fill(null));
    const stored = readLS(ROLE_KEY(roomId)) as Role | null;
    if (partA && partB) setScreen('final');
    else if (stored === 'a') setScreen(partA ? 'wait' : 'shoot');
    else if (partA) {
      setRole('b');
      setScreen('join');
    } else {
      // nobody has shot yet: whoever opens it first takes the left half
      writeLS(ROLE_KEY(roomId), 'a');
      setRole('a');
      setScreen('shoot');
    }
    if (stored === 'a' || stored === 'b') setRole(stored);
  }, [roomId, room.fields, partA, partB]);

  // The partner finished while we were waiting.
  useEffect(() => {
    if (screen === 'wait' && partB) setScreen('final');
  }, [screen, partB]);

  const goHome = () => {
    routed.current = null;
    setShots([]);
    setScreen('home');
    setError(null);
    router.replace('/tools/photobooth');
  };

  // ------------------------------------------------------------ start

  const start = async (mode: BoothMode, opts: { frames: 3 | 4; filter: BoothFilter; paper: BoothPaper; caption: string }) => {
    setError(null);
    writeLS(NAME_KEY, name.trim());
    const m: BoothMeta = { ...normalizeBoothMeta({}), ...opts, mode, names: { a: name.trim(), b: '' }, created: Date.now() };
    setShots(Array(m.frames).fill(null));
    if (mode === 'together') {
      setLocalMeta(m);
      setRole('solo');
      setScreen('shoot');
      return;
    }
    setBusy('Холбоос бэлдэж байна…');
    try {
      const { id } = await createRoom('booth', m as unknown as Record<string, unknown>);
      writeLS(ROLE_KEY(id), 'a');
      rememberRoom({ id, kind: 'booth', title: name.trim() || 'Photobooth', me: 'a' });
      routed.current = id;
      setRole('a');
      setScreen('shoot');
      router.replace(`/tools/photobooth?b=${id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const join = () => {
    if (!roomId) return;
    writeLS(NAME_KEY, name.trim());
    writeLS(ROLE_KEY(roomId), 'b');
    setRole('b');
    setShots(Array(meta.frames).fill(null));
    setScreen('shoot');
  };

  // ------------------------------------------------------------ send

  const send = async () => {
    if (role === 'solo') {
      setScreen('final');
      return;
    }
    if (!roomId) return;
    setScreen('sending');
    setError(null);
    try {
      const ids: string[] = [];
      for (let i = 0; i < shots.length; i++) {
        setBusy(`Зураг илгээж байна… ${i + 1}/${shots.length}`);
        ids.push(await uploadImage(roomId, shots[i]!));
      }
      const part = { name: name.trim(), shots: ids, at: Date.now() };
      room.setField(role, part);
      if (role === 'b' && name.trim()) room.setField('meta', { ...meta, names: { ...meta.names, b: name.trim() } });
      await room.flushAll();
      rememberRoom({ id: roomId, kind: 'booth', title: [meta.names.a, name.trim()].filter(Boolean).join(' ♥ ') || 'Photobooth', me: role });
      setScreen(role === 'a' ? 'wait' : 'final');
    } catch (e) {
      setError((e as Error).message);
      setScreen('review');
    } finally {
      setBusy(null);
    }
  };

  // ------------------------------------------------------------ render

  if (roomId && room.error && !room.fields) {
    return (
      <Frame onBack={goHome}>
        <div className="mx-auto max-w-md py-24 text-center">
          <p className="text-lg font-bold">Тууз нээгдсэнгүй</p>
          <p className="mt-2 text-sm opacity-70">{room.error}</p>
          <button className={btnDark} onClick={goHome}>
            Шинээр эхлэх
          </button>
        </div>
      </Frame>
    );
  }

  if (roomId && !room.fields) {
    return (
      <Frame onBack={goHome}>
        <div className="flex justify-center py-32">
          <Loader2 className="h-6 w-6 animate-spin opacity-60" />
        </div>
      </Frame>
    );
  }

  const partnerLeft = role === 'b' && partA ? partA.shots.map(s => imageUrl(roomId!, s)) : null;

  return (
    <Frame onBack={screen === 'home' ? undefined : goHome}>
      {error && (
        <div className="mx-auto mb-6 max-w-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      {screen === 'home' && <Home name={name} setName={setName} onStart={start} busy={busy} />}

      {screen === 'join' && partA && (
        <Join meta={meta} partA={partA.shots.map(s => imageUrl(roomId!, s))} from={partA.name || meta.names.a} name={name} setName={setName} onJoin={join} />
      )}

      {screen === 'shoot' && (
        <Shoot
          meta={meta}
          role={role}
          shots={shots}
          only={retake}
          partner={partnerLeft}
          onShot={(i, url) =>
            setShots(prev => {
              const next = [...prev];
              next[i] = url;
              return next;
            })
          }
          onDone={() => {
            setRetake(null);
            setScreen('review');
          }}
        />
      )}

      {screen === 'review' && (
        <Review
          meta={meta}
          role={role}
          shots={shots}
          partner={partnerLeft}
          onRetake={i => {
            setRetake(i);
            setScreen('shoot');
          }}
          onRetakeAll={() => {
            setShots(Array(meta.frames).fill(null));
            setRetake(null);
            setScreen('shoot');
          }}
          onSend={send}
        />
      )}

      {screen === 'sending' && (
        <div className="flex flex-col items-center gap-3 py-32 text-sm">
          <Loader2 className="h-6 w-6 animate-spin" />
          {busy}
        </div>
      )}

      {screen === 'wait' && roomId && partA && (
        <Waiting meta={meta} roomId={roomId} left={partA.shots.map(s => imageUrl(roomId, s))} local={isLocalRoom(roomId)} onHandOver={() => {
          setRole('b');
          setScreen('join');
        }} />
      )}

      {screen === 'final' && (
        <Final
          meta={meta}
          left={roomId ? (partA?.shots ?? []).map(s => imageUrl(roomId, s)) : (shots as string[])}
          right={roomId ? (partB?.shots ?? []).map(s => imageUrl(roomId, s)) : null}
          onAgain={goHome}
        />
      )}
    </Frame>
  );
}

// =====================================================================================
// Layout

const btnDark =
  'mt-6 inline-flex items-center justify-center gap-2 bg-[#111] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#f4efe6] transition hover:bg-black disabled:opacity-40';
const btnLight =
  'inline-flex items-center justify-center gap-2 border border-[#111]/25 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] transition hover:border-[#111] disabled:opacity-40';
const input =
  'w-full border-b-2 border-[#111]/20 bg-transparent px-1 py-2 text-base font-semibold outline-none placeholder:text-[#111]/35 focus:border-[#111]';

function Frame({ children, onBack }: { children: React.ReactNode; onBack?: () => void }) {
  return (
    <div className="min-h-screen bg-[#efeae1] text-[#141414] selection:bg-[#141414] selection:text-[#efeae1]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
        {onBack ? (
          <button onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] opacity-70 hover:opacity-100">
            <ArrowLeft className="h-4 w-4" /> Эхлэл
          </button>
        ) : (
          <Link href="/#tools" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] opacity-70 hover:opacity-100">
            <ArrowLeft className="h-4 w-4" /> Хэрэгслүүд
          </Link>
        )}
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-50">photobooth · for two</span>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-8">{children}</main>
    </div>
  );
}

// =====================================================================================
// Home

function Home({
  name,
  setName,
  onStart,
  busy,
}: {
  name: string;
  setName: (v: string) => void;
  onStart: (mode: BoothMode, opts: { frames: 3 | 4; filter: BoothFilter; paper: BoothPaper; caption: string }) => void;
  busy: string | null;
}) {
  const [mode, setMode] = useState<BoothMode>('remote');
  const [frames, setFrames] = useState<3 | 4>(4);
  const [filter, setFilter] = useState<BoothFilter>('bw');
  const [paper, setPaper] = useState<BoothPaper>('cream');
  const [caption, setCaption] = useState('');
  const [rooms, setRooms] = useState<RoomRef[]>([]);
  useEffect(() => setRooms(listRooms('booth')), []);

  return (
    <div className="grid items-start gap-12 pt-6 lg:grid-cols-[1fr_340px]">
      <section>
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] opacity-50">★ other half</p>
        <h1 className="mt-3 text-[clamp(2.6rem,9vw,6.5rem)] font-black uppercase leading-[0.86] tracking-[-0.04em]">
          Хоёулаа
          <br />
          нэг туузанд
        </h1>
        <p className="mt-6 max-w-lg text-sm leading-relaxed opacity-70">
          Хол байсан ч хамт. Чи туузын <b>зүүн хагасыг</b> авч холбоос илгээнэ — хайрт чинь утсаараа нээгээд
          чиний зургийн хажууд <b>өөрийн хагасаа</b> нэмнэ. Эсвэл нэг утсаар хамтдаа.
        </p>

        <div className="mt-10 grid max-w-xl gap-3 sm:grid-cols-2">
          {(
            [
              ['remote', Link2, 'Холоос', 'Хагасаа аваад холбоос илгээх'],
              ['together', Users, 'Хамтдаа', 'Нэг утсаар, нэг кадрт'],
            ] as const
          ).map(([id, Icon, title, sub]) => (
            <button
              key={id}
              onClick={() => setMode(id)}
              className={cn(
                'flex items-start gap-3 border-2 p-4 text-left transition',
                mode === id ? 'border-[#111] bg-[#111] text-[#efeae1]' : 'border-[#111]/15 hover:border-[#111]/50'
              )}
            >
              <Icon className="mt-0.5 h-5 w-5 shrink-0" />
              <span>
                <span className="block text-sm font-black uppercase tracking-wide">{title}</span>
                <span className="mt-1 block text-xs opacity-70">{sub}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="mt-8 grid max-w-xl gap-6 sm:grid-cols-2">
          <label className="block">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Чиний нэр</span>
            <input className={input} value={name} maxLength={24} onChange={e => setName(e.target.value)} placeholder="Жишээ: Бат" />
          </label>
          <label className="block">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Туузны бичиг (заавал биш)</span>
            <input className={input} value={caption} maxLength={32} onChange={e => setCaption(e.target.value)} placeholder="our first winter" />
          </label>
        </div>

        <div className="mt-8 flex max-w-xl flex-wrap gap-x-8 gap-y-5">
          <Picker label="Кадр" value={frames} options={[[3, '3'], [4, '4']]} onChange={setFrames} />
          <Picker label="Өнгө" value={filter} options={FILTERS.map(f => [f.id, f.label] as const)} onChange={setFilter} />
          <Picker label="Цаас" value={paper} options={(Object.keys(PAPERS) as BoothPaper[]).map(p => [p, PAPERS[p].label] as const)} onChange={setPaper} />
        </div>

        <button className={btnDark} disabled={!!busy} onClick={() => onStart(mode, { frames, filter, paper, caption })}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          {busy ?? 'Камер нээх'}
        </button>
        <p className="mt-3 text-[11px] opacity-50">Зураг зөвхөн энэ туузанд хадгалагдана; холбоос нь хоёр л хүнд.</p>
      </section>

      <aside className="hidden lg:block">
        <MiniStrip paper={paper} frames={frames} mode={mode} filter={filter} />
        {rooms.length > 0 && <Saved rooms={rooms} onForget={id => (forgetRoom(id), setRooms(listRooms('booth')))} />}
      </aside>
      {rooms.length > 0 && (
        <div className="lg:hidden">
          <Saved rooms={rooms} onForget={id => (forgetRoom(id), setRooms(listRooms('booth')))} />
        </div>
      )}
    </div>
  );
}

function Picker<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([v, l]) => (
          <button
            key={String(v)}
            onClick={() => onChange(v)}
            className={cn('border px-3 py-1.5 text-xs font-bold transition', value === v ? 'border-[#111] bg-[#111] text-[#efeae1]' : 'border-[#111]/20 hover:border-[#111]/60')}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

function MiniStrip({ paper, frames, mode, filter }: { paper: BoothPaper; frames: number; mode: BoothMode; filter: BoothFilter }) {
  const p = PAPERS[paper];
  const f = FILTERS.find(x => x.id === filter)!.css;
  return (
    <div className="mx-auto w-56 rotate-[2deg] p-3 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.45)]" style={{ background: p.bg }}>
      {Array.from({ length: frames }, (_, i) => (
        <div key={i} className="mb-2 flex aspect-[4/3] overflow-hidden bg-[#1a1a1a]">
          <div className="flex-1" style={{ background: 'linear-gradient(140deg,#c9b8a6,#7d6a5c)', filter: f }} />
          <div
            className={cn('flex-1', mode === 'remote' && i > 0 && 'bg-[#141414]')}
            style={mode === 'remote' && i > 0 ? undefined : { background: 'linear-gradient(200deg,#d8c7c2,#866f6a)', filter: f }}
          />
        </div>
      ))}
      <p className="pt-2 text-center font-[family-name:var(--font-display)] text-lg italic" style={{ color: p.ink }}>
        you & me
      </p>
    </div>
  );
}

function Saved({ rooms, onForget }: { rooms: RoomRef[]; onForget: (id: string) => void }) {
  return (
    <div className="mt-12">
      <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Өмнөх туузууд</p>
      <ul className="divide-y divide-[#111]/10 border-y border-[#111]/10">
        {rooms.map(r => (
          <li key={r.id} className="flex items-center gap-2 py-2.5">
            <Link href={`/tools/photobooth?b=${r.id}`} className="flex-1 truncate text-sm font-semibold hover:underline">
              {r.title} <span className="ml-1 text-xs font-normal opacity-50">{stripDate(r.at)}</span>
            </Link>
            <button aria-label="Жагсаалтаас хасах" onClick={() => onForget(r.id)} className="p-1 opacity-40 hover:opacity-100">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// =====================================================================================
// Join (partner opened the link)

function Join({
  meta,
  partA,
  from,
  name,
  setName,
  onJoin,
}: {
  meta: BoothMeta;
  partA: string[];
  from: string;
  name: string;
  setName: (v: string) => void;
  onJoin: () => void;
}) {
  return (
    <div className="grid items-center gap-10 pt-4 md:grid-cols-[1fr_auto_1fr]">
      <div className="order-2 md:order-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] opacity-50">★ other half</p>
        <h1 className="mt-3 text-[clamp(2.4rem,7vw,4.8rem)] font-black uppercase leading-[0.86] tracking-[-0.04em]">
          Чиний хагас
          <br />
          хүлээж байна
        </h1>
        <p className="mt-5 max-w-sm text-sm opacity-70">
          {from ? <b>{from}</b> : 'Хайрт чинь'} туузын зүүн талыг дүүргэчихлээ. Кадр бүрт түүний зургийг харж байгаад өөрийн хагасаа ав.
        </p>
        <label className="mt-8 block max-w-xs">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Чиний нэр</span>
          <input className={input} value={name} maxLength={24} onChange={e => setName(e.target.value)} placeholder="Жишээ: Саруул" />
        </label>
        <button className={btnDark} onClick={onJoin}>
          <Camera className="h-4 w-4" /> Хагасаа авах
        </button>
      </div>
      <div className="order-1 md:order-2">
        <StripPreview meta={meta} left={partA} right={null} waiting />
      </div>
      <div className="order-3 hidden md:block">
        <p className="text-right text-[clamp(1.6rem,3vw,2.6rem)] font-black uppercase leading-[0.9] tracking-[-0.03em]">
          But the very
          <br />
          next day
          <br />
          you took
          <br />
          the other half
        </p>
      </div>
    </div>
  );
}

// =====================================================================================
// Strip preview (HTML)

function StripPreview({
  meta,
  left,
  right,
  waiting,
  className,
}: {
  meta: BoothMeta;
  left: (string | null)[];
  right: (string | null)[] | null;
  waiting?: boolean;
  className?: string;
}) {
  const p = PAPERS[meta.paper];
  return (
    <div className={cn('mx-auto w-[min(78vw,300px)] p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.5)]', className)} style={{ background: p.bg }}>
      {Array.from({ length: meta.frames }, (_, i) => (
        <div key={i} className="mb-2.5 flex aspect-[4/3] overflow-hidden bg-[#161616]">
          {meta.mode === 'together' ? (
            left[i] ? <img src={left[i]!} alt="" className="h-full w-full object-cover" /> : null
          ) : (
            <>
              <div className="h-full w-1/2">{left[i] && <img src={left[i]!} alt="" className="h-full w-full object-cover" />}</div>
              <div className="relative h-full w-1/2">
                {right?.[i] ? (
                  <img src={right[i]!} alt="" className="h-full w-full object-cover" />
                ) : waiting ? (
                  <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold uppercase tracking-[0.25em] text-white/30">
                    {i === 0 ? 'чи?' : ''}
                  </span>
                ) : null}
              </div>
            </>
          )}
        </div>
      ))}
      <p className="pt-1 text-center font-[family-name:var(--font-display)] text-xl italic leading-tight" style={{ color: p.ink }}>
        {meta.caption || [meta.names.a, meta.names.b].filter(Boolean).join(' ♥ ') || 'you & me'}
      </p>
      <p className="pb-1 text-center text-[9px] font-bold uppercase tracking-[0.25em] opacity-60" style={{ color: p.ink }}>
        {stripDate(meta.created)}
      </p>
    </div>
  );
}

// =====================================================================================
// Shoot

function Shoot({
  meta,
  role,
  shots,
  only,
  partner,
  onShot,
  onDone,
}: {
  meta: BoothMeta;
  role: Role;
  shots: (string | null)[];
  only: number | null;
  partner: string[] | null;
  onShot: (i: number, url: string) => void;
  onDone: () => void;
}) {
  const cam = useCamera();
  const half = meta.mode === 'remote';
  const size = shotSize(meta.mode);
  const filterCss = FILTERS.find(f => f.id === meta.filter)!.css;
  const [count, setCount] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [running, setRunning] = useState(false);
  const cancel = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const shotsRef = useRef(shots);
  shotsRef.current = shots;

  useEffect(() => {
    void cam.start('user');
    return () => {
      cancel.current = true;
      cam.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nextIndex = only ?? shots.findIndex(s => !s);
  const current = nextIndex < 0 ? meta.frames - 1 : nextIndex;

  const capture = useCallback(
    (i: number) => {
      const v = cam.videoRef.current;
      if (!v || !v.videoWidth) return;
      const url = renderShot(v, v.videoWidth, v.videoHeight, size.w, size.h, meta.filter, cam.facing === 'user');
      onShot(i, url);
      shotsRef.current = shotsRef.current.map((s, k) => (k === i ? url : s));
    },
    [cam.videoRef, cam.facing, size.w, size.h, meta.filter, onShot]
  );

  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

  const run = async () => {
    if (running) return;
    setRunning(true);
    cancel.current = false;
    const targets = only !== null ? [only] : shotsRef.current.map((s, i) => (s ? -1 : i)).filter(i => i >= 0);
    for (const i of targets) {
      for (let n = 3; n >= 1; n--) {
        if (cancel.current) return;
        setCount(n);
        await sleep(800);
      }
      setCount(null);
      capture(i);
      shutterSound();
      setFlash(true);
      await sleep(160);
      setFlash(false);
      await sleep(900);
    }
    setRunning(false);
    if (!cancel.current) onDone();
  };

  const fromGallery = async (file: File) => {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      onShot(current, renderShot(img, img.naturalWidth, img.naturalHeight, size.w, size.h, meta.filter, false));
      if (only !== null || shotsRef.current.filter(Boolean).length + 1 >= meta.frames) onDone();
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const total = meta.frames;
  const taken = shots.filter(Boolean).length;
  const live = (
    <div className="relative h-full w-full overflow-hidden bg-[#0c0c0c]">
      <video
        ref={cam.videoRef}
        playsInline
        muted
        autoPlay
        className="h-full w-full object-cover"
        style={{ filter: filterCss, transform: cam.facing === 'user' ? 'scaleX(-1)' : undefined }}
      />
      {!cam.ready && !cam.error && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-white/60" />
        </div>
      )}
      <AnimatePresence>
        {count !== null && (
          <motion.span
            key={count}
            initial={{ scale: 1.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 flex items-center justify-center text-[clamp(5rem,20vw,9rem)] font-black text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="flex flex-col items-center">
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] opacity-60">
        {only !== null ? `${only + 1}-р кадрыг дахин` : `Кадр ${Math.min(taken + 1, total)} / ${total}`}
        {role === 'a' && ' · зүүн хагас'}
        {role === 'b' && ' · баруун хагас'}
      </p>

      {/* the frame being shot, at its real proportions */}
      <div className="relative w-full max-w-[720px] overflow-hidden bg-[#161616] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]">
        <div className="flex aspect-[4/3] w-full">
          {!half && live}
          {half && role !== 'b' && (
            <>
              <div className="h-full w-1/2">{live}</div>
              <div className="flex h-full w-1/2 flex-col items-center justify-center gap-2 bg-[#141414] text-center text-white/40">
                <Heart className="h-5 w-5" />
                <span className="px-4 text-[10px] font-bold uppercase tracking-[0.25em]">энд хайрт чинь орно</span>
              </div>
            </>
          )}
          {half && role === 'b' && (
            <>
              <div className="h-full w-1/2 bg-[#0c0c0c]">
                {partner?.[current] && <img src={partner[current]} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="h-full w-1/2">{live}</div>
            </>
          )}
        </div>
        <AnimatePresence>
          {flash && <motion.div initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="absolute inset-0 bg-white" />}
        </AnimatePresence>
      </div>

      {cam.error && (
        <div className="mt-5 max-w-xl border border-[#111]/20 bg-white/60 px-4 py-3 text-sm">
          {cam.error}
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={btnLight} onClick={() => void cam.start(cam.facing)}>
              <RefreshCw className="h-3.5 w-3.5" /> Дахин оролдох
            </button>
            <button className={btnLight} onClick={() => fileRef.current?.click()}>
              <ImagePlus className="h-3.5 w-3.5" /> Галерейгаас
            </button>
          </div>
        </div>
      )}

      {/* thumbnails */}
      <div className="mt-5 flex gap-2">
        {shots.map((s, i) => (
          <div key={i} className={cn('h-12 overflow-hidden border-2', half ? 'w-8' : 'w-16', i === current ? 'border-[#111]' : 'border-transparent', !s && 'bg-[#111]/10')}>
            {s && <img src={s} alt="" className="h-full w-full object-cover" />}
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button className={cn(btnDark, 'mt-0 h-14 min-w-44 rounded-full')} disabled={!cam.ready || running} onClick={() => void run()}>
          <Camera className="h-5 w-5" />
          {running ? 'Инээмсэглээрэй…' : taken === 0 && only === null ? `${total} кадр авах` : 'Үргэлжлүүлэх'}
        </button>
        <button className={btnLight} aria-label="Камер солих" onClick={cam.flip} disabled={running}>
          <SwitchCamera className="h-4 w-4" />
        </button>
        <button className={btnLight} aria-label="Галерейгаас сонгох" onClick={() => fileRef.current?.click()} disabled={running}>
          <ImagePlus className="h-4 w-4" />
        </button>
        {taken === total && !running && (
          <button className={btnLight} onClick={onDone}>
            <Check className="h-4 w-4" /> Болсон
          </button>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={e => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) void fromGallery(f);
        }}
      />
      <p className="mt-4 text-center text-[11px] opacity-50">
        {role === 'b' ? 'Зүүн талд хайртын чинь зураг — түүнтэй зохицуулж позло 😉' : 'Кадр бүрийн өмнө 3 секунд тоолно.'}
      </p>
    </div>
  );
}

// =====================================================================================
// Review

function Review({
  meta,
  role,
  shots,
  partner,
  onRetake,
  onRetakeAll,
  onSend,
}: {
  meta: BoothMeta;
  role: Role;
  shots: (string | null)[];
  partner: string[] | null;
  onRetake: (i: number) => void;
  onRetakeAll: () => void;
  onSend: () => void;
}) {
  const complete = shots.every(Boolean);
  const left = role === 'b' ? partner ?? [] : shots;
  const right = role === 'b' ? shots : null;
  return (
    <div className="grid items-start gap-10 md:grid-cols-[auto_1fr]">
      <StripPreview meta={meta} left={left} right={right} waiting={role === 'a'} />
      <div>
        <h2 className="text-3xl font-black uppercase leading-none tracking-[-0.03em]">Сайхан гарчээ</h2>
        <p className="mt-3 text-sm opacity-70">Аль нэг кадрыг дахин авах бол дээр нь дар.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {shots.map((s, i) => (
            <button key={i} onClick={() => onRetake(i)} className="group relative h-24 w-20 overflow-hidden bg-[#111]/10" aria-label={`${i + 1}-р кадрыг дахин авах`}>
              {s && <img src={s} alt="" className="h-full w-full object-cover" />}
              <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition group-hover:opacity-100">
                <RotateCcw className="h-5 w-5" />
              </span>
            </button>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <button className={cn(btnDark, 'mt-0')} disabled={!complete} onClick={onSend}>
            {role === 'a' ? <Send className="h-4 w-4" /> : <Check className="h-4 w-4" />}
            {role === 'a' ? 'Хагасаа илгээх' : role === 'b' ? 'Туузаа дуусгах' : 'Тууз хэвлэх'}
          </button>
          <button className={btnLight} onClick={onRetakeAll}>
            <RotateCcw className="h-4 w-4" /> Бүгдийг дахин
          </button>
        </div>
      </div>
    </div>
  );
}

// =====================================================================================
// Waiting for the partner

function Waiting({ meta, roomId, left, local, onHandOver }: { meta: BoothMeta; roomId: string; left: string[]; local: boolean; onHandOver: () => void }) {
  const [state, setState] = useState<string | null>(null);
  const url = typeof window !== 'undefined' ? `${window.location.origin}/tools/photobooth?b=${roomId}` : '';

  const share = async () => {
    const r = await shareLink(url, `${meta.names.a ? meta.names.a + ': ' : ''}Чиний хагас хүлээж байна 📸`);
    setState(r === 'copied' ? 'Холбоос хуулагдлаа' : r === 'shared' ? 'Илгээлээ' : 'Холбоосыг гараар хуулна уу');
  };

  return (
    <div className="grid items-center gap-10 pt-2 md:grid-cols-[1fr_auto_1fr]">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] opacity-50">★ other half</p>
        <h1 className="mt-3 text-[clamp(2.4rem,7vw,4.8rem)] font-black uppercase leading-[0.86] tracking-[-0.04em]">
          Your half
          <br />
          is waiting
        </h1>
        {local ? (
          <>
            <p className="mt-5 max-w-sm text-sm opacity-70">Хуваалцах сервер тохируулаагүй тул энэ утсан дээр үргэлжилнэ. Утсаа хайртдаа өг.</p>
            <button className={btnDark} onClick={onHandOver}>
              <Heart className="h-4 w-4" /> Хайртдаа өгөх
            </button>
          </>
        ) : (
          <>
            <p className="mt-5 max-w-sm text-sm opacity-70">Холбоосоо хайртдаа явуул. Тэр нээгээд хагасаа авмагц тууз энд автоматаар бүтэн болно.</p>
            <div className="mt-6 flex max-w-sm items-center gap-2 border-b-2 border-[#111]/20 py-2 text-xs">
              <span className="flex-1 truncate opacity-70">{url}</span>
            </div>
            <button className={btnDark} onClick={() => void share()}>
              <Share2 className="h-4 w-4" /> Холбоос илгээх
            </button>
            {state && <p className="mt-2 text-xs font-semibold">{state}</p>}
            <p className="mt-6 flex items-center gap-2 text-xs opacity-60">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Хүлээж байна…
            </p>
          </>
        )}
      </div>
      <StripPreview meta={meta} left={left} right={null} waiting />
      <p className="hidden text-right text-[clamp(1.6rem,3vw,2.6rem)] font-black uppercase leading-[0.9] tracking-[-0.03em] md:block">
        Хагас
        <br />
        нь чамд
        <br />
        үлдлээ
      </p>
    </div>
  );
}

// =====================================================================================
// Final

function Final({ meta, left, right, onAgain }: { meta: BoothMeta; left: string[]; right: string[] | null; onAgain: () => void }) {
  const [img, setImg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const key = useMemo(() => JSON.stringify([meta, left, right]), [meta, left, right]);

  useEffect(() => {
    let alive = true;
    setImg(null);
    composeStrip(meta, left, right)
      .then(url => alive && setImg(url))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const file = `photobooth-${stripDate(meta.created).replace(/\./g, '-')}.jpg`;

  return (
    <div className="grid items-center gap-10 md:grid-cols-[auto_1fr]">
      <motion.div initial={{ y: -40, opacity: 0, rotate: -4 }} animate={{ y: 0, opacity: 1, rotate: -2 }} transition={{ type: 'spring', stiffness: 80, damping: 14 }}>
        {img ? (
          <img src={img} alt="Бэлэн тууз" className="mx-auto w-[min(78vw,320px)] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)]" />
        ) : failed ? (
          <StripPreview meta={meta} left={left} right={right} />
        ) : (
          <div className="flex h-[480px] w-[min(78vw,320px)] items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin opacity-50" />
          </div>
        )}
      </motion.div>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] opacity-50">★ developed</p>
        <h1 className="mt-3 text-[clamp(2.4rem,7vw,4.8rem)] font-black uppercase leading-[0.86] tracking-[-0.04em]">
          Хоёулаа
          <br />
          нэг туузанд
        </h1>
        <p className="mt-4 text-sm opacity-70">{[meta.names.a, meta.names.b].filter(Boolean).join(' ♥ ')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button className={cn(btnDark, 'mt-0')} disabled={!img} onClick={() => img && downloadDataUrl(img, file)}>
            <Download className="h-4 w-4" /> Татах
          </button>
          <button className={btnLight} disabled={!img} onClick={() => img && void shareImage(img, file, 'photobooth for two 📸')}>
            <Share2 className="h-4 w-4" /> Хуваалцах
          </button>
          <button className={btnLight} onClick={onAgain}>
            <Camera className="h-4 w-4" /> Шинэ тууз
          </button>
        </div>
      </div>
    </div>
  );
}
