'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Reorder, useDragControls } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Eye,
  EyeOff,
  Flame,
  Globe2,
  GraduationCap,
  GripVertical,
  Heart,
  LayoutGrid,
  Lock,
  Newspaper,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { useSyncedState } from '@/hooks/use-synced-state';
import { useSupabase } from '@/supabase';
import { doc, getDoc } from '@/supabase/db';
import { useActivity } from '@/features/progress/ActivityProvider';
import { openCommandPalette } from '@/features/workspace/CommandPalette';
import AnalyticsApp from '@/features/analytics/AnalyticsApp';
import { TOOLS } from '@/lib/tools';
import { cn } from '@/lib/utils';
import { useUserCollection } from './data';
import { DEFAULT_LAYOUT, WIDGET_BY_ID, resolveWidgetLayout, type DashboardLayout } from './widgets';

const ControlPanel = dynamic(() => import('@/features/control/ControlPanel'), { ssr: false });

const SPAN: Record<number, string> = { 1: '', 2: 'lg:col-span-2', 3: 'md:col-span-2 lg:col-span-3' };
const WEEKDAYS = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];
const display = { fontFamily: 'var(--font-display), ui-serif, Georgia, serif' };

function greeting(h: number) {
  if (h < 5) return 'Шөнө оройтлоо';
  if (h < 12) return 'Өглөөний мэнд';
  if (h < 18) return 'Өдрийн мэнд';
  return 'Оройн мэнд';
}

interface Profile {
  name: string;
  role: string;
  image: string;
  isPublic: boolean;
}

/**
 * The one personal dashboard: who I am and how my site stands (profile,
 * level, the «Миний тухай» page and blog), my tool widgets, then the
 * activity report (what used to be the separate Analytics page).
 */
export default function Dashboard() {
  const [saved, setSaved] = useSyncedState<DashboardLayout>('dashboard-layout', DEFAULT_LAYOUT);
  const [editing, setEditing] = useState(false);
  const layout = resolveWidgetLayout(saved);
  const visible = layout.order.filter(id => !layout.hidden.includes(id));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-8">
      <ProfileHero />
      <ControlPanel />
      <MySite />

      <section aria-labelledby="widgets-h" className="mt-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-ink/15 pb-3">
          <h2 id="widgets-h" className="text-2xl sm:text-3xl" style={display}>
            Өнөөдөр
          </h2>
          <button
            type="button"
            onClick={() => setEditing(e => !e)}
            aria-pressed={editing}
            className={cn(
              'inline-flex items-center gap-2 border px-3 py-2 text-xs transition-colors',
              editing ? 'border-brand bg-brand text-white' : 'border-ink/30 hover:border-ink'
            )}
          >
            {editing ? <X className="h-3.5 w-3.5" /> : <SlidersHorizontal className="h-3.5 w-3.5" />}
            {editing ? 'Дуусгах' : 'Самбар тохируулах'}
          </button>
        </div>

        {editing && <LayoutEditor layout={layout} onChange={setSaved} />}

        {visible.length === 0 ? (
          <p className="border border-dashed border-ink/30 p-10 text-center text-sm text-ink/55">
            Бүх widget нуугдсан байна. «Самбар тохируулах» дээр дарж буцааж нээнэ үү.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visible.map(id => {
              const w = WIDGET_BY_ID.get(id)!;
              return (
                <div key={id} className={cn('min-w-0', SPAN[w.span])}>
                  <w.Component />
                </div>
              );
            })}
          </div>
        )}
      </section>

      <AnalyticsApp />
    </div>
  );
}

function ProfileHero() {
  const { firestore, user } = useSupabase();
  const { level, streak, today, preferences } = useActivity();
  const [p, setP] = useState<Profile | null>(null);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!firestore || !user) return;
    getDoc(doc(firestore, 'users', user.uid))
      .then(s => {
        const d = (s.exists() ? s.data() : {}) ?? {};
        setP({ name: String(d.name ?? ''), role: String(d.role ?? ''), image: String(d.profileImage ?? ''), isPublic: !!d.portfolioPublic });
      })
      .catch(() => setP({ name: '', role: '', image: '', isPublic: false }));
  }, [firestore, user]);

  const first = p?.name.split(/\s+/)[0] ?? '';
  const todayXp = today.reduce((s, e) => s + e.xp, 0);

  return (
    <section className="relative overflow-hidden border border-ink/15 bg-surface/80 p-5 sm:p-8">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/10 blur-3xl" />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
        <div className="flex items-center gap-5">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-brand/60 bg-ink/5 sm:h-24 sm:w-24">
            {p?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt="" className="h-full w-full object-cover" />
            ) : (
              <UserRound className="absolute inset-0 m-auto h-10 w-10 text-ink/30" aria-hidden />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-brand">
              {now ? `${now.getMonth() + 1}-р сарын ${now.getDate()}, ${WEEKDAYS[now.getDay()]}` : '\u00a0'}
            </p>
            <h1 className="mt-1 text-3xl leading-tight sm:text-4xl" style={display}>
              {now ? greeting(now.getHours()) : '\u00a0'}
              {first && <span className="italic text-brand">, {first}</span>}
            </h1>
            {p?.role && <p className="mt-1 truncate text-sm text-ink/60">{p.role}</p>}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-4 md:items-end">
          {preferences.gamification && (
            <div className="w-full max-w-sm">
              <div className="flex items-baseline justify-between text-xs text-ink/60">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                  <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden /> {level.level}-р түвшин
                </span>
                <span className="tabular-nums">
                  {level.intoLevel}/{level.forLevel} XP · өнөөдөр +{todayXp}
                </span>
              </div>
              <div className="mt-1.5 h-2 bg-ink/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress * 100)} aria-label="Дараагийн түвшин хүртэл">
                <div className="h-full bg-brand transition-[width] duration-700" style={{ width: `${Math.round(level.progress * 100)}%` }} />
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-ink/60">
                <Flame className="h-3.5 w-3.5 text-brand" aria-hidden /> {streak} өдрийн цуваа
              </p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Link href="/about" className="inline-flex items-center gap-2 border border-ink px-3 py-2 text-xs font-semibold hover:bg-ink hover:text-paper">
              <UserRound className="h-3.5 w-3.5" /> Миний тухай
            </Link>
            <Link href="/hub#tools" className="inline-flex items-center gap-2 border border-ink/30 px-3 py-2 text-xs font-semibold hover:border-ink">
              <LayoutGrid className="h-3.5 w-3.5" /> Хэрэгслүүд
            </Link>
            <button type="button" onClick={openCommandPalette} className="inline-flex items-center gap-2 border border-ink/30 px-3 py-2 text-xs font-semibold hover:border-ink">
              <Search className="h-3.5 w-3.5" /> Хайх <kbd className="font-mono text-[10px] opacity-60">Ctrl K</kbd>
            </button>
          </div>
        </div>
      </div>
      <PublicBadge isPublic={p?.isPublic} />
    </section>
  );
}

function PublicBadge({ isPublic }: { isPublic?: boolean }) {
  if (isPublic === undefined) return null;
  return (
    <p className="relative mt-5 inline-flex items-center gap-2 border-t border-ink/10 pt-4 text-xs text-ink/60">
      {isPublic ? <Globe2 className="h-3.5 w-3.5 text-[#15803d]" aria-hidden /> : <Lock className="h-3.5 w-3.5" aria-hidden />}
      «Миний тухай» хуудас {isPublic ? 'нийтэд нээлттэй — зочид харж чадна.' : 'хувийн — зөвхөн чи харна.'}
      <Link href="/about" className="text-brand hover:underline">
        {isPublic ? 'Үзэх' : 'Нээх'}
      </Link>
    </p>
  );
}

/** Counts from the parts of the site that are about me. */
function MySite() {
  const hobbies = useUserCollection('hobbies');
  const education = useUserCollection('education');
  const experiences = useUserCollection('experiences');
  const blog = useUserCollection('blog');
  const posts = blog.docs.filter(d => d.data.published !== false).length;

  const tiles = [
    { label: 'Хэрэгсэл', value: TOOLS.length, icon: LayoutGrid, href: '/hub#tools' },
    { label: 'Хобби', value: hobbies.docs.length, icon: Heart, href: '/about#about', loading: hobbies.loading },
    { label: 'Боловсрол, туршлага', value: education.docs.length + experiences.docs.length, icon: GraduationCap, href: '/about#education', loading: education.loading || experiences.loading },
    { label: 'Блог нийтлэл', value: posts, icon: blog.docs.length ? Newspaper : BookOpen, href: '/blog', loading: blog.loading },
  ];

  return (
    <div className="mt-4 grid grid-cols-2 border-l border-t border-ink/15 bg-surface/60 md:grid-cols-4">
      {tiles.map(t => (
        <Link key={t.label} href={t.href} className="group flex items-center gap-3 border-b border-r border-ink/15 p-4 transition-colors hover:bg-ink/[0.03]">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
            <t.icon className="h-4.5 w-4.5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-2xl leading-none tabular-nums">{t.loading ? '…' : t.value}</span>
            <span className="mt-1 block truncate text-[11px] text-ink/55">{t.label}</span>
          </span>
          <ArrowUpRight className="h-4 w-4 text-ink/25 transition group-hover:text-brand" aria-hidden />
        </Link>
      ))}
    </div>
  );
}

function LayoutEditor({ layout, onChange }: { layout: DashboardLayout; onChange: (l: DashboardLayout) => void }) {
  const toggle = (id: string) =>
    onChange({
      ...layout,
      hidden: layout.hidden.includes(id) ? layout.hidden.filter(x => x !== id) : [...layout.hidden, id],
    });

  return (
    <div className="mb-6 border border-ink/20 bg-surface/80 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink/60">Чирж дарааллаа солино, нүдээр харуулах/нуухыг сонгоно. Өөрчлөлт шууд хадгалагдана.</p>
        <button
          type="button"
          onClick={() => onChange(DEFAULT_LAYOUT)}
          className="inline-flex items-center gap-1.5 text-xs text-ink/60 hover:text-brand"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Анхны байдал
        </button>
      </div>
      <Reorder.Group axis="y" values={layout.order} onReorder={order => onChange({ ...layout, order })} className="grid gap-1.5">
        {layout.order.map((id, i) => (
          <EditorRow
            key={id}
            id={id}
            index={i}
            total={layout.order.length}
            hidden={layout.hidden.includes(id)}
            onToggle={() => toggle(id)}
            onMove={dir => {
              const order = [...layout.order];
              const j = i + dir;
              [order[i], order[j]] = [order[j], order[i]];
              onChange({ ...layout, order });
            }}
          />
        ))}
      </Reorder.Group>
    </div>
  );
}

function EditorRow({
  id,
  index,
  total,
  hidden,
  onToggle,
  onMove,
}: {
  id: string;
  index: number;
  total: number;
  hidden: boolean;
  onToggle: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const controls = useDragControls();
  const w = WIDGET_BY_ID.get(id)!;
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controls}
      className={cn('flex items-center gap-2 border border-ink/15 bg-surface px-2 py-1.5 text-sm', hidden && 'opacity-50')}
    >
      <button
        type="button"
        onPointerDown={e => controls.start(e)}
        className="cursor-grab touch-none p-1 text-ink/40 active:cursor-grabbing"
        aria-label={`${w.title} чирэх`}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <span className="flex-1 truncate">{w.title}</span>
      {/* Keyboard alternative to dragging */}
      <button type="button" disabled={index === 0} onClick={() => onMove(-1)} className="px-1.5 text-ink/50 disabled:opacity-25" aria-label={`${w.title} дээш`}>
        ↑
      </button>
      <button type="button" disabled={index === total - 1} onClick={() => onMove(1)} className="px-1.5 text-ink/50 disabled:opacity-25" aria-label={`${w.title} доош`}>
        ↓
      </button>
      <button type="button" onClick={onToggle} className="p-1 text-ink/60 hover:text-brand" aria-pressed={!hidden} aria-label={hidden ? `${w.title} харуулах` : `${w.title} нуух`}>
        {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </Reorder.Item>
  );
}
