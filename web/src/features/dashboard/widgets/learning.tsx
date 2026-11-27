'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { BookOpenText, Code2, Flame, Languages, ShieldCheck } from 'lucide-react';
import { streak, todayLog, useStudy } from '@/features/study/useStudy';
import type { CurriculumLang } from '@/features/language/curriculum/types';
import { dayKey } from '@/features/study/dates';
import { Meter, Stat, WidgetCard, WidgetSkeleton } from '../WidgetCard';
import { useLocalJson } from '../data';
import { useSyncedState } from '@/hooks/use-synced-state';

/** Account copy first (works on every device), this browser's copy as a fallback. */
function useCourseSave<T>(cloudKey: string, localKey: string) {
  const [cloud, , loaded] = useSyncedState<{ v: T | null; at: number }>(cloudKey, { v: null, at: 0 });
  const local = useLocalJson<T>(localKey);
  return { value: cloud.v ?? local.value, ready: local.ready && (loaded || cloud.v !== null || local.value !== null) };
}

/* ── English / Japanese (shared study engine) ────────── */

function LanguageWidget({ lang }: { lang: CurriculumLang }) {
  const { data, loaded } = useStudy(lang);
  const meta = lang === 'english'
    ? { title: 'Англи хэл', icon: Languages, href: '/tools/english' }
    : { title: 'Япон хэл', icon: BookOpenText, href: '/tools/japanese' };

  const { minutes, days, due, answered, accuracy } = useMemo(() => {
    const t = todayLog(data);
    const now = Date.now();
    return {
      minutes: Math.round(t.ms / 60_000),
      days: streak(data),
      due: Object.values(data.cards).filter(c => c.due <= now).length,
      answered: t.answered,
      accuracy: t.answered ? Math.round((t.correct / t.answered) * 100) : null,
    };
  }, [data]);

  return (
    <WidgetCard title={meta.title} icon={meta.icon} href={meta.href}>
      {!loaded && Object.keys(data.log).length === 0 ? (
        <WidgetSkeleton />
      ) : (
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex items-baseline justify-between text-sm">
            <span className="tabular-nums">
              {minutes} / {data.goalMinutes} мин
            </span>
            <span className="flex items-center gap-1 text-xs text-[#111]/55">
              <Flame className="h-3.5 w-3.5 text-[#c41212]" aria-hidden /> {days} өдөр
            </span>
          </div>
          <Meter value={minutes / Math.max(1, data.goalMinutes)} label={`${meta.title} өдрийн зорилт`} />
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Давтах үг" value={due} accent={due > 0} />
            <Stat label="Хариулт" value={answered} />
            <Stat label="Зөв" value={accuracy === null ? '—' : `${accuracy}%`} />
          </div>
          {due > 0 && (
            <Link href={`/tools/${lang}/review`} className="self-start text-xs text-[#c41212] underline-offset-2 hover:underline">
              {due} үг давтах →
            </Link>
          )}
        </div>
      )}
    </WidgetCard>
  );
}

export const EnglishWidget = () => <LanguageWidget lang="english" />;
export const JapaneseWidget = () => <LanguageWidget lang="japanese" />;

/* ── Full Stack course (stored in this browser) ──────── */

interface FullStackSave {
  xp?: number;
  streak?: number;
  todayXp?: number;
  todayDay?: string;
  dailyGoal?: number;
  completed?: Record<string, unknown>;
  hearts?: number;
}

export function FullStackWidget() {
  const { value, ready } = useCourseSave<FullStackSave>('fullstack-progress', 'aylal.progress.v2');
  const today = dayKey();
  const todayXp = value?.todayDay === today ? value.todayXp ?? 0 : 0;
  const goal = value?.dailyGoal ?? 60;
  const lessons = value?.completed ? Object.keys(value.completed).length : 0;

  return (
    <WidgetCard title="Full Stack" icon={Code2} href="/tools/fullstack">
      {!ready ? (
        <WidgetSkeleton />
      ) : !value ? (
        <div className="flex flex-1 flex-col items-start justify-center gap-3 text-sm text-[#111]/55">
          <p>Одоогоор эхлээгүй байна.</p>
          <Link href="/tools/fullstack" className="border border-[#111] px-3 py-1.5 text-xs text-[#111] hover:bg-[#111] hover:text-white">
            Аялал эхлэх
          </Link>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex items-baseline justify-between text-sm">
            <span className="tabular-nums">
              {todayXp} / {goal} XP өнөөдөр
            </span>
            <span className="flex items-center gap-1 text-xs text-[#111]/55">
              <Flame className="h-3.5 w-3.5 text-[#c41212]" aria-hidden /> {value.streak ?? 0} өдөр
            </span>
          </div>
          <Meter value={todayXp / Math.max(1, goal)} label="Full Stack өдрийн зорилт" />
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Нийт XP" value={value.xp ?? 0} />
            <Stat label="Зогсоол" value={lessons} />
            <Stat label="Амь" value={`${value.hearts ?? 5}❤️`} />
          </div>
        </div>
      )}
    </WidgetCard>
  );
}

/* ── Cyber Security (stored in this browser) ─────────── */

interface CyberSave {
  xp?: number;
  streak?: { current?: number };
  history?: { correct: number; total: number }[];
  studySeconds?: number;
}

export function CyberWidget() {
  const { value, ready } = useCourseSave<CyberSave>('cyber-progress', 'csp:progress:v1');
  const tests = value?.history ?? [];
  const totals = tests.reduce((s, t) => ({ c: s.c + (t.correct || 0), n: s.n + (t.total || 0) }), { c: 0, n: 0 });

  return (
    <WidgetCard title="Кибер аюулгүй байдал" icon={ShieldCheck} href="/tools/cyber">
      {!ready ? (
        <WidgetSkeleton />
      ) : !value ? (
        <div className="flex flex-1 flex-col items-start justify-center gap-3 text-sm text-[#111]/55">
          <p>Одоогоор эхлээгүй байна.</p>
          <Link href="/tools/cyber" className="border border-[#111] px-3 py-1.5 text-xs text-[#111] hover:bg-[#111] hover:text-white">
            Эхлэх
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <Stat label="XP" value={value.xp ?? 0} />
          <Stat label="Цуваа" value={`${value.streak?.current ?? 0} өдөр`} />
          <Stat label="Тест" value={tests.length} />
          <Stat label="Нарийвчлал" value={totals.n ? `${Math.round((totals.c / totals.n) * 100)}%` : '—'} />
        </div>
      )}
    </WidgetCard>
  );
}
