'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  CloudOff,
  Download,
  Heart,
  ImagePlus,
  Laptop,
  Loader2,
  Share2,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  AREA_BY_ID,
  AREAS,
  FEELINGS,
  isoDate,
  isVague,
  normalizeMeta,
  normalizePerson,
  normalizeShared,
  overlap,
  PLACES,
  pruneChecks,
  STEPS,
  stepsDone,
  toggleLimited,
  weekDates,
  weekScore,
  type Actions,
  type BoardMeta,
  type PersonPart,
  type SharedPart,
  type Side,
} from './vision-model';
import {
  createRoom,
  fileToJpeg,
  forgetRoom,
  imageUrl,
  isLocalRoom,
  listRooms,
  rememberRoom,
  shareLink,
  uploadImage,
  useRoom,
  type RoomRef,
} from './room';
import { renderWallpaper } from './wallpaper';
import { downloadDataUrl } from './strip';

const ME_KEY = (id: string) => `vision-me:${id}`;
const other = (s: Side): Side => (s === 'a' ? 'b' : 'a');
const MAX_IMAGES = 12;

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

// ---------------------------------------------------------------- styles

const paper = 'bg-[#f6f1e7] text-[#231f1a]';
const btn =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#231f1a] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#f6f1e7] transition hover:bg-black disabled:opacity-40';
const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-full border border-[#231f1a]/20 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition hover:border-[#231f1a]/70 disabled:opacity-40';
const field =
  'w-full rounded-xl border border-[#231f1a]/12 bg-white/70 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[#231f1a]/35 focus:border-[#d69a1f] focus:bg-white';
const label = 'mb-1.5 block text-[10px] font-bold uppercase tracking-[0.2em] text-[#231f1a]/55';

// =====================================================================================

export default function VisionBoardApp() {
  const params = useSearchParams();
  const id = params.get('v');
  return id ? <Board id={id} /> : <Home />;
}

// =====================================================================================
// Home

function Home() {
  const router = useRouter();
  const [me, setMe] = useState('');
  const [partner, setPartner] = useState('');
  const [title, setTitle] = useState('Бидний 2026');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rooms, setRooms] = useState<RoomRef[]>([]);
  useEffect(() => setRooms(listRooms('board')), []);

  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      const meta: BoardMeta = { year: 2026, title: title.trim() || 'Бидний 2026', names: { a: me.trim() || 'Би', b: partner.trim() || 'Хайрт' } };
      const { id } = await createRoom('board', meta as unknown as Record<string, unknown>);
      writeLS(ME_KEY(id), 'a');
      rememberRoom({ id, kind: 'board', title: meta.title, me: 'a' });
      router.push(`/tools/vision?v=${id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className={cn('min-h-screen', paper)}>
      <TopBar />
      <main className="mx-auto grid max-w-6xl gap-14 px-4 pb-24 pt-6 sm:px-8 lg:grid-cols-[1.15fr_1fr]">
        <section>
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#d69a1f]">2026 · хоёулаа</p>
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-[clamp(3rem,8vw,6rem)] font-semibold italic leading-[0.9]">
            Vision board
            <br />
            <span className="not-italic">хамтдаа</span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed opacity-75">
            Canva, Pinterest-ээс өмнө <b>өөрөөсөө</b> асуу. Хоёулаа тус тусын мэдрэмж, чиглэл, зураг, тод үг,
            өдөр тутмын алхмаа бичээд — <b>нэг самбарт</b> нэгтгэнэ. Холбоосоор хамтдаа засна.
          </p>

          <div className="mt-10 max-w-md space-y-4 rounded-3xl bg-white/60 p-6 shadow-[0_20px_50px_-30px_rgba(60,40,10,0.35)]">
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className={label}>Чиний нэр</span>
                <input className={field} value={me} maxLength={20} onChange={e => setMe(e.target.value)} placeholder="Бат" />
              </label>
              <label>
                <span className={label}>Хайртын чинь нэр</span>
                <input className={field} value={partner} maxLength={20} onChange={e => setPartner(e.target.value)} placeholder="Саруул" />
              </label>
            </div>
            <label className="block">
              <span className={label}>Самбарын нэр</span>
              <input className={field} value={title} maxLength={40} onChange={e => setTitle(e.target.value)} />
            </label>
            {error && <p className="text-sm text-red-700">{error}</p>}
            <button className={cn(btn, 'w-full')} onClick={() => void create()} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Самбар эхлүүлэх
            </button>
          </div>

          {rooms.length > 0 && (
            <div className="mt-10 max-w-md">
              <p className={label}>Миний самбарууд</p>
              <ul className="divide-y divide-[#231f1a]/10 border-y border-[#231f1a]/10">
                {rooms.map(r => (
                  <li key={r.id} className="flex items-center gap-2 py-2.5">
                    <Link href={`/tools/vision?v=${r.id}`} className="flex-1 truncate text-sm font-semibold hover:underline">
                      {r.title}
                    </Link>
                    <button aria-label="Жагсаалтаас хасах" className="p-1 opacity-40 hover:opacity-100" onClick={() => (forgetRoom(r.id), setRooms(listRooms('board')))}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="space-y-4">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              className={cn(i % 2 ? 'lg:ml-10' : 'lg:mr-10')}
            >
              <NoteCard title={`${s.n}. ${s.title}`}>{STEP_INTRO[i]}</NoteCard>
            </motion.div>
          ))}
        </section>
      </main>
    </div>
  );
}

const STEP_INTRO = [
  '2026 онд би яаж мэдрэхийг хүсэж байна вэ? Миний нэг өдөр ямар харагдах вэ? Юуг үргэлжлүүлж, юуг орхих вэ?',
  'Хэт олон зорилго = анхаарал сарнина. Эрүүл мэнд, ажил, аялал, харилцаа, дотоод тайван байдал…',
  'Зөвхөн гоё биш, боломжтой зураг: очих газар, хэвшүүлэх дадал, таалагддаг орчин.',
  '«Амжилт» → «Дуртай ажлаасаа тогтмол орлого». Үг нь зургийг газарт буулгана.',
  'Утасны wallpaper, laptop background, орны дэргэд. Харагдахгүй бол нөлөөлөхгүй 😅',
  'Өдөр бүр 1 дадал, долоо хоногт 1 зүйл, сард 1 алхам. Зорилго + үйлдэл = үр дүн.',
];

function TopBar({ right }: { right?: React.ReactNode }) {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
      <Link href="/#tools" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] opacity-60 hover:opacity-100">
        <ArrowLeft className="h-4 w-4" /> Хэрэгслүүд
      </Link>
      {right}
    </header>
  );
}

/** A soft "notes app" card — the visual motif of the board. */
function NoteCard({ title, children, className, action }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <div className={cn('overflow-hidden rounded-[22px] bg-[#fffdf8] shadow-[0_18px_40px_-24px_rgba(60,40,10,0.4)]', className)}>
      <div className="flex items-center justify-between border-b-2 border-[#e6b54a]/70 px-5 py-2.5 text-[13px] font-semibold text-[#d69a1f]">
        <span className="inline-flex items-center gap-0.5">
          <ChevronLeft className="h-4 w-4" /> Тэмдэглэл
        </span>
        {action ?? <span>Болсон</span>}
      </div>
      <div className="px-5 pb-5 pt-4">
        {title && <h3 className="mb-2 text-[17px] font-extrabold uppercase leading-tight tracking-tight">{title}</h3>}
        <div className="text-sm leading-relaxed opacity-80">{children}</div>
      </div>
    </div>
  );
}

// =====================================================================================
// Board

function Board({ id }: { id: string }) {
  const router = useRouter();
  const room = useRoom(id);
  const [me, setMe] = useState<Side | null>(null);
  const [step, setStep] = useState(0); // 0..5 steps, 6 = board
  const [shareMsg, setShareMsg] = useState<string | null>(null);

  useEffect(() => {
    const s = readLS(ME_KEY(id));
    setMe(s === 'a' || s === 'b' ? s : null);
    const saved = Number(readLS(`vision-step:${id}`));
    if (Number.isInteger(saved) && saved >= 0 && saved <= 6) setStep(saved);
  }, [id]);
  useEffect(() => writeLS(`vision-step:${id}`, String(step)), [id, step]);

  const meta = normalizeMeta(room.fields?.meta);
  const mine = useMemo(() => normalizePerson(me ? room.fields?.[me] : null), [room.fields, me]);
  const theirs = useMemo(() => normalizePerson(me ? room.fields?.[other(me)] : null), [room.fields, me]);
  const shared = useMemo(() => normalizeShared(room.fields?.shared), [room.fields]);

  useEffect(() => {
    if (me && room.fields) rememberRoom({ id, kind: 'board', title: meta.title, me });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, me, !!room.fields, meta.title]);

  if (room.error && !room.fields) {
    return (
      <div className={cn('min-h-screen', paper)}>
        <TopBar />
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <p className="text-lg font-bold">Самбар нээгдсэнгүй</p>
          <p className="mt-2 text-sm opacity-70">{room.error}</p>
          <button className={cn(btn, 'mt-6')} onClick={() => router.push('/tools/vision')}>
            Шинэ самбар
          </button>
        </div>
      </div>
    );
  }
  if (!room.fields) {
    return (
      <div className={cn('flex min-h-screen items-center justify-center', paper)}>
        <Loader2 className="h-6 w-6 animate-spin opacity-50" />
      </div>
    );
  }

  if (!me) {
    return (
      <WhoAmI
        meta={meta}
        onPick={(side, name) => {
          writeLS(ME_KEY(id), side);
          if (name && name !== meta.names[side]) room.setField('meta', { ...meta, names: { ...meta.names, [side]: name } });
          setMe(side);
        }}
      />
    );
  }

  const setMine = (fn: (p: PersonPart) => PersonPart) => room.setField<PersonPart>(me, prev => fn(normalizePerson(prev)));
  const setShared = (fn: (s: SharedPart) => SharedPart) => room.setField<SharedPart>('shared', prev => fn(normalizeShared(prev)));
  const names = { me: meta.names[me], them: meta.names[other(me)] };

  const share = async () => {
    await room.flushAll();
    const url = `${window.location.origin}/tools/vision?v=${id}`;
    const r = await shareLink(url, `${names.me}: 2026 оны vision board-оо хамт хийе 💛`);
    setShareMsg(r === 'copied' ? 'Холбоос хуулагдлаа' : r === 'shared' ? 'Илгээлээ' : url);
    setTimeout(() => setShareMsg(null), 4000);
  };

  const myDone = stepsDone(mine);
  myDone[4] = shared.places.length > 0;

  return (
    <div className={cn('min-h-screen', paper)}>
      <TopBar
        right={
          <div className="flex items-center gap-2">
            <SaveBadge state={room.save} local={isLocalRoom(id)} />
            {!isLocalRoom(id) && (
              <button className={btnGhost} onClick={() => void share()}>
                <Share2 className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{names.them}-д илгээх</span>
              </button>
            )}
          </div>
        }
      />
      {shareMsg && <p className="mx-auto -mt-2 max-w-6xl truncate px-4 text-right text-xs font-semibold text-[#d69a1f] sm:px-8">{shareMsg}</p>}

      <main className="mx-auto max-w-6xl px-4 pb-28 sm:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#d69a1f]">{meta.year} · vision board</p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-[clamp(2.2rem,6vw,3.6rem)] font-semibold italic leading-none">{meta.title}</h1>
            <p className="mt-2 text-sm opacity-60">
              {meta.names.a} <Heart className="mx-1 inline h-3.5 w-3.5 fill-[#e06b7a] text-[#e06b7a]" /> {meta.names.b}
            </p>
          </div>
          <Progress mine={myDone} theirs={stepsDone(theirs)} names={names} />
        </div>

        {/* step tabs */}
        <nav className="-mx-4 mb-8 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" aria-label="Алхмууд">
          {STEPS.map((s, i) => (
            <button
              key={s.n}
              onClick={() => setStep(i)}
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition',
                step === i ? 'border-[#231f1a] bg-[#231f1a] text-[#f6f1e7]' : 'border-[#231f1a]/15 hover:border-[#231f1a]/50'
              )}
            >
              <span className={cn('flex h-4 w-4 items-center justify-center rounded-full text-[9px]', myDone[i] ? 'bg-[#d69a1f] text-white' : 'bg-[#231f1a]/10')}>
                {myDone[i] ? <Check className="h-2.5 w-2.5" /> : s.n}
              </span>
              {s.short}
            </button>
          ))}
          <button
            onClick={() => setStep(6)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition',
              step === 6 ? 'border-[#d69a1f] bg-[#d69a1f] text-white' : 'border-[#d69a1f]/50 text-[#b07d12] hover:border-[#d69a1f]'
            )}
          >
            <Sparkles className="h-3.5 w-3.5" /> Самбар
          </button>
        </nav>

        {step < 6 && (
          <h2 className="mb-6 text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
            {STEPS[step].n}. {STEPS[step].title}
          </h2>
        )}

        {step === 0 && <StepClarity mine={mine} theirs={theirs} shared={shared} names={names} setMine={setMine} setShared={setShared} />}
        {step === 1 && <StepAreas mine={mine} theirs={theirs} shared={shared} names={names} setMine={setMine} setShared={setShared} />}
        {step === 2 && <StepImages id={id} mine={mine} theirs={theirs} shared={shared} names={names} setMine={setMine} />}
        {step === 3 && <StepWords mine={mine} theirs={theirs} shared={shared} names={names} setMine={setMine} setShared={setShared} />}
        {step === 4 && <StepVisible id={id} meta={meta} me={me} mine={mine} theirs={theirs} shared={shared} setShared={setShared} />}
        {step === 5 && <StepActions mine={mine} theirs={theirs} shared={shared} names={names} setMine={setMine} setShared={setShared} />}
        {step === 6 && <BoardView id={id} meta={meta} me={me} mine={mine} theirs={theirs} shared={shared} />}

        {step < 6 && (
          <div className="mt-12 flex justify-between">
            <button className={btnGhost} disabled={step === 0} onClick={() => setStep(step - 1)}>
              <ArrowLeft className="h-3.5 w-3.5" /> Өмнөх
            </button>
            <button className={btn} onClick={() => setStep(step + 1)}>
              {step === 5 ? 'Самбар харах' : 'Дараах'} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

function SaveBadge({ state, local }: { state: string; local: boolean }) {
  if (local)
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold opacity-60" title="Хуваалцах сервер тохируулаагүй — зөвхөн энэ төхөөрөмж дээр">
        <CloudOff className="h-3.5 w-3.5" /> Энэ төхөөрөмж
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold opacity-60">
      {state === 'saving' ? <Loader2 className="h-3 w-3 animate-spin" /> : state === 'error' ? <AlertTriangle className="h-3 w-3 text-red-600" /> : <Check className="h-3 w-3" />}
      {state === 'saving' ? 'Хадгалж байна' : state === 'error' ? 'Хадгалагдсангүй' : 'Хадгалсан'}
    </span>
  );
}

function Progress({ mine, theirs, names }: { mine: boolean[]; theirs: boolean[]; names: { me: string; them: string } }) {
  const row = (n: string, d: boolean[]) => (
    <div className="flex items-center gap-2">
      <span className="w-20 truncate text-right text-[11px] font-bold opacity-60">{n}</span>
      <div className="flex gap-1">
        {d.map((x, i) => (
          <span key={i} className={cn('h-1.5 w-5 rounded-full', x ? 'bg-[#d69a1f]' : 'bg-[#231f1a]/10')} />
        ))}
      </div>
    </div>
  );
  return (
    <div className="space-y-1.5">
      {row(names.me, mine)}
      {row(names.them, theirs)}
    </div>
  );
}

// =====================================================================================
// Who am I

function WhoAmI({ meta, onPick }: { meta: BoardMeta; onPick: (side: Side, name: string) => void }) {
  const [side, setSide] = useState<Side | null>(null);
  const [name, setName] = useState('');
  return (
    <div className={cn('min-h-screen', paper)}>
      <TopBar />
      <div className="mx-auto max-w-lg px-4 pt-16 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#d69a1f]">{meta.title}</p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl font-semibold italic">Чи хэн бэ?</h1>
        <p className="mt-3 text-sm opacity-60">Энэ төхөөрөмж дээр нэг удаа л асууна.</p>
        <div className="mt-10 grid grid-cols-2 gap-4">
          {(['a', 'b'] as Side[]).map(s => (
            <button
              key={s}
              onClick={() => {
                setSide(s);
                setName(meta.names[s]);
              }}
              className={cn('rounded-3xl border-2 bg-white/60 px-4 py-8 transition', side === s ? 'border-[#d69a1f]' : 'border-transparent hover:border-[#231f1a]/20')}
            >
              <span className="block font-[family-name:var(--font-display)] text-3xl font-semibold italic">{meta.names[s]}</span>
            </button>
          ))}
        </div>
        {side && (
          <div className="mx-auto mt-8 max-w-xs text-left">
            <label className={label}>Нэрээ засах бол</label>
            <input className={field} value={name} maxLength={20} onChange={e => setName(e.target.value)} />
            <button className={cn(btn, 'mt-5 w-full')} onClick={() => onPick(side, name.trim())}>
              Эхлэх <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// =====================================================================================
// Shared bits

type Names = { me: string; them: string };
type SetMine = (fn: (p: PersonPart) => PersonPart) => void;
type SetShared = (fn: (s: SharedPart) => SharedPart) => void;

function Columns({ mine, theirs, names }: { mine: React.ReactNode; theirs: React.ReactNode; names: Names }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
      <div>
        <p className={label}>{names.me} (чи)</p>
        {mine}
      </div>
      <div>
        <p className={label}>{names.them}</p>
        <div className="rounded-3xl border border-dashed border-[#231f1a]/15 p-5">{theirs}</div>
      </div>
    </div>
  );
}

function Empty({ who }: { who: string }) {
  return <p className="text-sm italic opacity-50">{who} хараахан бичээгүй байна…</p>;
}

function Chip({ on, children, onClick, disabled }: { on: boolean; children: React.ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'rounded-full border px-3.5 py-1.5 text-sm font-semibold transition disabled:cursor-default',
        on ? 'border-[#231f1a] bg-[#231f1a] text-[#f6f1e7]' : 'border-[#231f1a]/15 bg-white/50 hover:border-[#231f1a]/50'
      )}
    >
      {children}
    </button>
  );
}

function Area({ id }: { id: string }) {
  const a = AREA_BY_ID.get(id);
  return a ? (
    <span>
      {a.emoji} {a.label}
    </span>
  ) : null;
}

/** Areas a statement/action can be written for: mine first, then our shared ones. */
const areaList = (mine: PersonPart) => mine.areas;

// =====================================================================================
// Step 1 — clarity

function StepClarity({ mine, theirs, shared, names, setMine, setShared }: { mine: PersonPart; theirs: PersonPart; shared: SharedPart; names: Names; setMine: SetMine; setShared: SetShared }) {
  return (
    <div className="space-y-10">
      <Columns
        names={names}
        mine={
          <NoteCard>
            <p className="font-semibold">2026 онд би яаж мэдрэхийг хүсэж байна вэ? (3 хүртэл)</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {FEELINGS.map(f => (
                <Chip key={f} on={mine.feel.includes(f)} onClick={() => setMine(p => ({ ...p, feel: toggleLimited(p.feel, f, 3) }))}>
                  {f}
                </Chip>
              ))}
            </div>
            <label className="mt-6 block">
              <span className="font-semibold">Миний нэг өдөр ямар харагдах вэ?</span>
              <textarea
                className={cn(field, 'mt-2 min-h-24')}
                value={mine.day}
                maxLength={600}
                onChange={e => setMine(p => ({ ...p, day: e.target.value }))}
                placeholder="07:00 сэрээд кофе уугаад гүйнэ, 9 цагаас дуртай ажлаа…"
              />
            </label>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label>
                <span className="font-semibold">Үргэлжлүүлэх</span>
                <input className={cn(field, 'mt-2')} value={mine.keep} maxLength={160} onChange={e => setMine(p => ({ ...p, keep: e.target.value }))} placeholder="Өглөөний гүйлт" />
              </label>
              <label>
                <span className="font-semibold">Орхих</span>
                <input className={cn(field, 'mt-2')} value={mine.drop} maxLength={160} onChange={e => setMine(p => ({ ...p, drop: e.target.value }))} placeholder="Шөнө утас гүйлгэх" />
              </label>
            </div>
          </NoteCard>
        }
        theirs={
          theirs.feel.length || theirs.day ? (
            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap gap-1.5">
                {theirs.feel.map(f => (
                  <span key={f} className="rounded-full bg-[#231f1a]/8 px-3 py-1 font-semibold">
                    {f}
                  </span>
                ))}
              </div>
              {theirs.day && <p className="whitespace-pre-line opacity-80">{theirs.day}</p>}
              {theirs.keep && <p>➕ {theirs.keep}</p>}
              {theirs.drop && <p>➖ {theirs.drop}</p>}
            </div>
          ) : (
            <Empty who={names.them} />
          )
        }
      />
      <NoteCard title="Бидний 2026" className="border-2 border-[#e6b54a]/40">
        <p>2026 онд бид хоёр ямар хос байхыг хүсэж байна вэ? Хоёулаа засаж болно.</p>
        <textarea
          className={cn(field, 'mt-3 min-h-24')}
          value={shared.us}
          maxLength={600}
          onChange={e => setShared(s => ({ ...s, us: e.target.value }))}
          placeholder="Бие биенээ дэмждэг, хамтдаа шинэ газар нээдэг, маргааныг тэр өдөртөө шийддэг…"
        />
      </NoteCard>
    </div>
  );
}

// =====================================================================================
// Step 2 — areas

function StepAreas({ mine, theirs, shared, names, setMine, setShared }: { mine: PersonPart; theirs: PersonPart; shared: SharedPart; names: Names; setMine: SetMine; setShared: SetShared }) {
  const both = overlap(mine.areas, theirs.areas);
  return (
    <div className="space-y-10">
      <Columns
        names={names}
        mine={
          <NoteCard>
            <p>
              <b>3–5</b> чиглэл сонго. Хэт олон зорилго = анхаарал сарнина.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {AREAS.map(a => (
                <Chip key={a.id} on={mine.areas.includes(a.id)} onClick={() => setMine(p => ({ ...p, areas: toggleLimited(p.areas, a.id, 5) }))}>
                  {a.emoji} {a.label}
                </Chip>
              ))}
            </div>
            <p className={cn('mt-4 text-xs font-bold', mine.areas.length < 3 ? 'text-[#b07d12]' : 'text-emerald-700')}>
              {mine.areas.length}/5 {mine.areas.length < 3 ? `· дор хаяж ${3 - mine.areas.length} нэмээрэй` : '· сайн байна'}
            </p>
          </NoteCard>
        }
        theirs={
          theirs.areas.length ? (
            <div className="flex flex-wrap gap-2">
              {theirs.areas.map(a => (
                <span key={a} className={cn('rounded-full px-3 py-1.5 text-sm font-semibold', mine.areas.includes(a) ? 'bg-[#d69a1f] text-white' : 'bg-[#231f1a]/8')}>
                  <Area id={a} />
                </span>
              ))}
            </div>
          ) : (
            <Empty who={names.them} />
          )
        }
      />

      <NoteCard title="Бидний хамтын чиглэл (3 хүртэл)" className="border-2 border-[#e6b54a]/40">
        {both.length > 0 && (
          <p className="mb-3">
            Хоёулаа сонгосон: <b>{both.map(a => AREA_BY_ID.get(a)?.label).join(', ')}</b> — хамтдаа зорих сайхан эхлэл.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {AREAS.map(a => (
            <Chip key={a.id} on={shared.areas.includes(a.id)} onClick={() => setShared(s => ({ ...s, areas: toggleLimited(s.areas, a.id, 3) }))}>
              {a.emoji} {a.label}
              {both.includes(a.id) && ' ✦'}
            </Chip>
          ))}
        </div>
      </NoteCard>
    </div>
  );
}

// =====================================================================================
// Step 3 — images

function StepImages({ id, mine, theirs, shared, names, setMine }: { id: string; mine: PersonPart; theirs: PersonPart; shared: SharedPart; names: Names; setMine: SetMine }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const targets = [...mine.areas, ...shared.areas.filter(a => !mine.areas.includes(a)).map(a => `us:${a}`)];

  const add = async (area: string, files: FileList) => {
    setError(null);
    const room = MAX_IMAGES - mine.images.length;
    const list = Array.from(files).slice(0, room);
    if (!list.length) {
      setError(`Хамгийн ихдээ ${MAX_IMAGES} зураг. Хуучнаасаа устгаад нэмнэ үү.`);
      return;
    }
    try {
      for (let i = 0; i < list.length; i++) {
        setBusy(`${i + 1}/${list.length} зураг хуулж байна…`);
        const data = await fileToJpeg(list[i]);
        const img = await uploadImage(id, data);
        setMine(p => ({ ...p, images: [...p.images, { id: img, area, caption: '' }] }));
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (!targets.length)
    return (
      <NoteCard title="Эхлээд чиглэлээ сонго">
        2-р алхамд 3–5 чиглэл сонгосны дараа чиглэл бүрт зураг нэмнэ.
      </NoteCard>
    );

  return (
    <div className="space-y-8">
      <NoteCard title="Зөвхөн гоё биш, боломжтой зураг">
        <ul className="list-disc space-y-1 pl-5">
          <li>Очих боломжтой газрууд</li>
          <li>Хэвшүүлж чадах дадлууд</li>
          <li>Чамд таалагддаг энерги, орчин</li>
        </ul>
        <p className="mt-2 text-xs opacity-70">Pinterest-ээс хадгалсан зураг, өөрийн зураг — утасны галерейгаас сонгоно. {mine.images.length}/{MAX_IMAGES}</p>
      </NoteCard>
      {error && <p className="text-sm text-red-700">{error}</p>}
      {busy && (
        <p className="flex items-center gap-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" /> {busy}
        </p>
      )}

      {targets.map(t => {
        const areaId = t.replace(/^us:/, '');
        const imgs = mine.images.filter(i => i.area === t);
        const theirImgs = theirs.images.filter(i => i.area === t || i.area === areaId);
        return (
          <section key={t}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-lg font-extrabold">
                <Area id={areaId} /> {t.startsWith('us:') && <span className="ml-1 rounded-full bg-[#d69a1f] px-2 py-0.5 text-[10px] font-bold uppercase text-white">бидний</span>}
              </h3>
              <UploadButton disabled={!!busy || mine.images.length >= MAX_IMAGES} onFiles={f => void add(t, f)} />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {imgs.map(img => (
                <figure key={img.id} className="group relative overflow-hidden rounded-2xl bg-white shadow-sm">
                  <img src={imageUrl(id, img.id)} alt={img.caption} className="aspect-[4/5] w-full object-cover" />
                  <button
                    aria-label="Устгах"
                    className="absolute right-2 top-2 rounded-full bg-black/55 p-1.5 text-white opacity-80 hover:opacity-100"
                    onClick={() => setMine(p => ({ ...p, images: p.images.filter(x => x.id !== img.id) }))}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  <input
                    className="w-full border-0 bg-white px-3 py-2 text-xs outline-none placeholder:opacity-40"
                    value={img.caption}
                    maxLength={60}
                    placeholder="Тайлбар…"
                    onChange={e => setMine(p => ({ ...p, images: p.images.map(x => (x.id === img.id ? { ...x, caption: e.target.value } : x)) }))}
                  />
                </figure>
              ))}
              {theirImgs.map(img => (
                <figure key={img.id} className="relative overflow-hidden rounded-2xl opacity-90">
                  <img src={imageUrl(id, img.id)} alt={img.caption} className="aspect-[4/5] w-full object-cover" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 px-3 pb-2 pt-6 text-[11px] font-semibold text-white">
                    {names.them}
                    {img.caption && ` · ${img.caption}`}
                  </figcaption>
                </figure>
              ))}
              {!imgs.length && !theirImgs.length && (
                <div className="col-span-2 flex aspect-[8/5] items-center justify-center rounded-2xl border-2 border-dashed border-[#231f1a]/15 text-xs opacity-50 sm:col-span-1 sm:aspect-[4/5]">
                  Зураг алга
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function UploadButton({ onFiles, disabled }: { onFiles: (f: FileList) => void; disabled?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button className={btnGhost} disabled={disabled} onClick={() => ref.current?.click()}>
        <ImagePlus className="h-3.5 w-3.5" /> Зураг
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={e => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </>
  );
}

// =====================================================================================
// Step 4 — concrete words

function WordInput({ area, value, onChange }: { area: string; value: string; onChange: (v: string) => void }) {
  const a = AREA_BY_ID.get(area)!;
  const vague = isVague(value);
  return (
    <div className="rounded-2xl bg-white/70 p-4">
      <p className="text-sm font-extrabold">
        {a.emoji} {a.label}
      </p>
      <p className="mt-1 text-xs opacity-60">
        «{a.example[0]}» → {a.example[1]}
      </p>
      <input className={cn(field, 'mt-3', vague && 'border-[#d69a1f]')} value={value} maxLength={140} onChange={e => onChange(e.target.value)} placeholder={a.example[1]} />
      {vague && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#b07d12]">
          <AlertTriangle className="h-3.5 w-3.5" /> Бүдэг үг байна — хэзээ, хэр их, яг юу гэдгийг нэм.
        </p>
      )}
    </div>
  );
}

function StepWords({ mine, theirs, shared, names, setMine, setShared }: { mine: PersonPart; theirs: PersonPart; shared: SharedPart; names: Names; setMine: SetMine; setShared: SetShared }) {
  if (!mine.areas.length && !shared.areas.length)
    return <NoteCard title="Эхлээд чиглэлээ сонго">2-р алхамд чиглэл сонгоно.</NoteCard>;
  return (
    <div className="space-y-10">
      <NoteCard title="Бүдэг үг биш, тод үг">
        <ul className="list-disc space-y-1 pl-5">
          <li>«Амжилт» → Тогтмол орлого, дуртай ажлаасаа</li>
          <li>«Тайван» → Удаан өглөө, тод хил хязгаар</li>
        </ul>
        <p className="mt-2">Үг нь зургийг газарт буулгадаг.</p>
      </NoteCard>
      <Columns
        names={names}
        mine={
          <div className="space-y-3">
            {areaList(mine).map(a => (
              <WordInput key={a} area={a} value={mine.words[a] ?? ''} onChange={v => setMine(p => ({ ...p, words: { ...p.words, [a]: v } }))} />
            ))}
          </div>
        }
        theirs={
          theirs.areas.some(a => theirs.words[a]) ? (
            <ul className="space-y-3 text-sm">
              {theirs.areas
                .filter(a => theirs.words[a])
                .map(a => (
                  <li key={a}>
                    <p className="text-xs font-bold opacity-60">
                      <Area id={a} />
                    </p>
                    <p className="font-semibold">{theirs.words[a]}</p>
                  </li>
                ))}
            </ul>
          ) : (
            <Empty who={names.them} />
          )
        }
      />
      {shared.areas.length > 0 && (
        <div>
          <p className={label}>Бидний</p>
          <div className="grid gap-3 md:grid-cols-2">
            {shared.areas.map(a => (
              <WordInput key={a} area={a} value={shared.words[a] ?? ''} onChange={v => setShared(s => ({ ...s, words: { ...s.words, [a]: v } }))} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================================================================
// Step 5 — keep it visible (wallpapers)

function boardContent(id: string, who: 'me' | 'us', meta: BoardMeta, me: Side, mine: PersonPart, theirs: PersonPart, shared: SharedPart) {
  if (who === 'me') {
    return {
      title: meta.names[me],
      subtitle: meta.title,
      feelings: mine.feel,
      items: mine.areas.map(a => ({ emoji: AREA_BY_ID.get(a)!.emoji, label: AREA_BY_ID.get(a)!.label, text: mine.words[a] || AREA_BY_ID.get(a)!.label })),
      daily: mine.areas.map(a => mine.actions[a]?.daily).filter((x): x is string => !!x?.trim()),
      images: mine.images.map(i => imageUrl(id, i.id)),
    };
  }
  const both = [...mine.images, ...theirs.images];
  return {
    title: meta.title,
    subtitle: `${meta.names.a} ♥ ${meta.names.b}`,
    feelings: [...new Set([...mine.feel, ...theirs.feel])].slice(0, 4),
    items: shared.areas.map(a => ({ emoji: AREA_BY_ID.get(a)!.emoji, label: AREA_BY_ID.get(a)!.label, text: shared.words[a] || AREA_BY_ID.get(a)!.label })),
    daily: shared.areas.map(a => shared.actions[a]?.daily).filter((x): x is string => !!x?.trim()),
    images: [...both.filter(i => i.area.startsWith('us:')), ...both.filter(i => !i.area.startsWith('us:'))].map(i => imageUrl(id, i.id)),
  };
}

function StepVisible({ id, meta, me, mine, theirs, shared, setShared }: { id: string; meta: BoardMeta; me: Side; mine: PersonPart; theirs: PersonPart; shared: SharedPart; setShared: SetShared }) {
  const [who, setWho] = useState<'me' | 'us'>('me');
  const [preview, setPreview] = useState<{ url: string; kind: 'phone' | 'laptop' } | null>(null);
  const [busy, setBusy] = useState(false);

  const make = async (kind: 'phone' | 'laptop') => {
    setBusy(true);
    try {
      const c = boardContent(id, who, meta, me, mine, theirs, shared);
      const size = kind === 'phone' ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 };
      const url = await renderWallpaper({ ...size, year: meta.year, ...c });
      setPreview({ url, kind });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-2">
        <NoteCard title="Үргэлж харагддаг газар байлгах">
          <p>Хаана байрлуулахаа хамтдаа тэмдэглэ:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PLACES.map(p => (
              <Chip key={p} on={shared.places.includes(p)} onClick={() => setShared(s => ({ ...s, places: s.places.includes(p) ? s.places.filter(x => x !== p) : [...s.places, p] }))}>
                {p}
              </Chip>
            ))}
          </div>
          <p className="mt-3 text-xs opacity-60">👀 Харагдахгүй бол нөлөөлөхгүй шүү 😂</p>
        </NoteCard>

        <div className="rounded-3xl bg-white/60 p-6">
          <p className={label}>Wallpaper үүсгэх</p>
          <div className="flex gap-2">
            <Chip on={who === 'me'} onClick={() => setWho('me')}>
              Миний
            </Chip>
            <Chip on={who === 'us'} onClick={() => setWho('us')}>
              Бидний
            </Chip>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className={btn} disabled={busy} onClick={() => void make('phone')}>
              <Smartphone className="h-4 w-4" /> Утас
            </button>
            <button className={btn} disabled={busy} onClick={() => void make('laptop')}>
              <Laptop className="h-4 w-4" /> Laptop
            </button>
            {busy && <Loader2 className="h-5 w-5 animate-spin self-center" />}
          </div>
          <p className="mt-3 text-xs opacity-60">Зураг, тод үг, өдөр тутмын дадал чинь нэг дор. Хэвлэж орныхоо дэргэд ч наагаарай.</p>
        </div>
      </div>

      {preview && (
        <div className="flex flex-col items-center gap-4">
          <img
            src={preview.url}
            alt="Wallpaper"
            className={cn('rounded-[28px] shadow-[0_30px_60px_-30px_rgba(60,40,10,0.6)]', preview.kind === 'phone' ? 'w-[min(70vw,300px)]' : 'w-full max-w-3xl rounded-2xl')}
          />
          <button className={btn} onClick={() => downloadDataUrl(preview.url, `vision-${meta.year}-${who}-${preview.kind}.jpg`)}>
            <Download className="h-4 w-4" /> Татаж авах
          </button>
        </div>
      )}
    </div>
  );
}

// =====================================================================================
// Step 6 — actions + weekly check-in

function ActionInputs({ area, value, onChange }: { area: string; value: Actions | undefined; onChange: (v: Actions) => void }) {
  const a = AREA_BY_ID.get(area)!;
  const v = value ?? { daily: '', weekly: '', monthly: '' };
  const row = (k: keyof Actions, t: string) => (
    <label className="grid grid-cols-[88px_1fr] items-center gap-2">
      <span className="text-[11px] font-bold uppercase tracking-wide opacity-55">{t}</span>
      <input className={cn(field, 'py-2')} value={v[k]} maxLength={80} placeholder={a.hint[k]} onChange={e => onChange({ ...v, [k]: e.target.value })} />
    </label>
  );
  return (
    <div className="space-y-2 rounded-2xl bg-white/70 p-4">
      <p className="text-sm font-extrabold">
        {a.emoji} {a.label}
      </p>
      {row('daily', 'Өдөр бүр')}
      {row('weekly', '7 хоногт')}
      {row('monthly', 'Сард')}
    </div>
  );
}

function StepActions({ mine, theirs, shared, names, setMine, setShared }: { mine: PersonPart; theirs: PersonPart; shared: SharedPart; names: Names; setMine: SetMine; setShared: SetShared }) {
  const dates = weekDates();
  const today = isoDate(new Date());
  const daily = mine.areas.filter(a => mine.actions[a]?.daily?.trim());
  const theirDaily = theirs.areas.filter(a => theirs.actions[a]?.daily?.trim());
  const toggle = (d: string, a: string) =>
    setMine(p => {
      const cur = p.checks[d] ?? [];
      const next = cur.includes(a) ? cur.filter(x => x !== a) : [...cur, a];
      return { ...p, checks: pruneChecks({ ...p.checks, [d]: next }) };
    });
  const dayLabel = ['Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя', 'Ня'];

  return (
    <div className="space-y-10">
      <NoteCard title="Үйлдэлтэй холбох (хамгийн чухал нь)">
        <p>Чиглэл бүрт: өдөр бүр хийх 1 дадал, долоо хоногт хийх 1 зүйл, сард хийх 1 алхам.</p>
        <p className="mt-2 font-semibold">👉 Зорилго + үйлдэл = үр дүн.</p>
      </NoteCard>

      {!mine.areas.length ? (
        <NoteCard title="Эхлээд чиглэлээ сонго">2-р алхамд чиглэл сонгоно.</NoteCard>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {mine.areas.map(a => (
            <ActionInputs key={a} area={a} value={mine.actions[a]} onChange={v => setMine(p => ({ ...p, actions: { ...p.actions, [a]: v } }))} />
          ))}
        </div>
      )}

      {shared.areas.length > 0 && (
        <div>
          <p className={label}>Бидний хамтын алхмууд</p>
          <div className="grid gap-3 md:grid-cols-2">
            {shared.areas.map(a => (
              <ActionInputs key={a} area={a} value={shared.actions[a]} onChange={v => setShared(s => ({ ...s, actions: { ...s.actions, [a]: v } }))} />
            ))}
          </div>
        </div>
      )}

      {daily.length > 0 && (
        <section className="rounded-3xl bg-white/60 p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className={label}>Энэ 7 хоног</p>
              <h3 className="text-xl font-extrabold">Өдөр бүрийн дадал</h3>
            </div>
            <div className="w-56 space-y-2 text-xs font-bold">
              <Bar name={names.me} value={weekScore(mine, dates)} />
              <Bar name={names.them} value={weekScore(theirs, dates)} muted={!theirDaily.length} />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-separate border-spacing-y-1.5 text-sm">
              <thead>
                <tr>
                  <th />
                  {dates.map((d, i) => (
                    <th key={d} className={cn('w-10 text-center text-[11px] font-bold', d === today ? 'text-[#d69a1f]' : 'opacity-50')}>
                      {dayLabel[i]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {daily.map(a => (
                  <tr key={a}>
                    <td className="pr-3">
                      <span className="text-xs opacity-60">{AREA_BY_ID.get(a)!.emoji}</span> <span className="font-semibold">{mine.actions[a].daily}</span>
                    </td>
                    {dates.map(d => {
                      const on = (mine.checks[d] ?? []).includes(a);
                      const future = d > today;
                      return (
                        <td key={d} className="text-center">
                          <button
                            aria-label={`${d} ${mine.actions[a].daily}`}
                            disabled={future}
                            onClick={() => toggle(d, a)}
                            className={cn(
                              'mx-auto flex h-8 w-8 items-center justify-center rounded-full border-2 transition',
                              on ? 'border-[#d69a1f] bg-[#d69a1f] text-white' : 'border-[#231f1a]/15 hover:border-[#d69a1f]',
                              future && 'opacity-30'
                            )}
                          >
                            {on && <Check className="h-4 w-4" />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

function Bar({ name, value, muted }: { name: string; value: number; muted?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2', muted && 'opacity-40')}>
      <span className="w-16 truncate">{name}</span>
      <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#231f1a]/10">
        <span className="block h-full rounded-full bg-[#d69a1f] transition-all" style={{ width: `${Math.round(value * 100)}%` }} />
      </span>
      <span className="w-8 text-right">{Math.round(value * 100)}%</span>
    </div>
  );
}

// =====================================================================================
// The finished board

function BoardView({ id, meta, me, mine, theirs, shared }: { id: string; meta: BoardMeta; me: Side; mine: PersonPart; theirs: PersonPart; shared: SharedPart }) {
  const people: [string, PersonPart][] = me === 'a' ? [[meta.names.a, mine], [meta.names.b, theirs]] : [[meta.names.a, theirs], [meta.names.b, mine]];
  const ourImages = [...mine.images, ...theirs.images].filter(i => i.area.startsWith('us:'));

  return (
    <div className="space-y-12">
      {/* shared header */}
      <section className="relative overflow-hidden rounded-[32px] bg-[#231f1a] p-6 text-[#f6f1e7] sm:p-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#e6b54a]">Бидний {meta.year}</p>
        <p className="mt-3 max-w-2xl font-[family-name:var(--font-display)] text-[clamp(1.6rem,4vw,2.6rem)] italic leading-tight">
          {shared.us || 'Хамтдаа ямар хос байхыг хүсэж байгаагаа 1-р алхамд бичээрэй.'}
        </p>
        {shared.areas.length > 0 && (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {shared.areas.map(a => (
              <div key={a} className="rounded-2xl bg-white/8 p-4">
                <p className="text-xs font-bold opacity-70">
                  <Area id={a} />
                </p>
                <p className="mt-1 font-semibold">{shared.words[a] || '—'}</p>
                {shared.actions[a]?.daily && <p className="mt-2 text-xs opacity-70">Өдөр бүр: {shared.actions[a].daily}</p>}
              </div>
            ))}
          </div>
        )}
        {ourImages.length > 0 && (
          <div className="mt-8 flex gap-3 overflow-x-auto pb-1">
            {ourImages.map(i => (
              <img key={i.id} src={imageUrl(id, i.id)} alt={i.caption} className="h-40 w-32 shrink-0 rounded-xl object-cover" />
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
        {people.map(([name, p], k) => (
          <section key={k}>
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <h3 className="font-[family-name:var(--font-display)] text-4xl font-semibold italic">{name}</h3>
              <div className="flex flex-wrap justify-end gap-1.5">
                {p.feel.map(f => (
                  <span key={f} className="rounded-full border border-[#231f1a]/20 px-2.5 py-0.5 text-xs font-semibold">
                    {f}
                  </span>
                ))}
              </div>
            </div>
            {p.areas.length === 0 && <Empty who={name} />}
            <div className="columns-2 gap-3 [&>*]:mb-3">
              {p.areas.map(a => {
                const img = p.images.find(i => i.area === a);
                return (
                  <article key={a} className="break-inside-avoid overflow-hidden rounded-2xl bg-white shadow-[0_12px_30px_-22px_rgba(60,40,10,0.5)]">
                    {img && <img src={imageUrl(id, img.id)} alt={img.caption} className="w-full object-cover" />}
                    <div className="p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-wide opacity-50">
                        <Area id={a} />
                      </p>
                      <p className="mt-1 text-sm font-bold leading-snug">{p.words[a] || '—'}</p>
                      {p.actions[a]?.daily && <p className="mt-2 text-xs opacity-60">☀ {p.actions[a].daily}</p>}
                    </div>
                  </article>
                );
              })}
              {p.images
                .filter(i => !p.areas.includes(i.area) && !i.area.startsWith('us:'))
                .map(i => (
                  <img key={i.id} src={imageUrl(id, i.id)} alt={i.caption} className="w-full break-inside-avoid rounded-2xl object-cover" />
                ))}
            </div>
            {(p.keep || p.drop) && (
              <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
                {p.keep && <p className="rounded-2xl bg-white/60 p-3">➕ {p.keep}</p>}
                {p.drop && <p className="rounded-2xl bg-white/60 p-3">➖ {p.drop}</p>}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
