'use client';

import { useMemo, useState } from 'react';
import { BookA, BookOpen, Brain, CalendarCheck, ClipboardCheck, Ear, Flame, GraduationCap, LayoutGrid, Mic, PenLine, Repeat, Sparkles, Target, Timer, type LucideIcon } from 'lucide-react';
import { CURRICULA, type CurriculumLang } from '@/features/language/curriculum';
import { useCurriculumProgress } from './useCurriculumProgress';
import TodayDashboard from '@/features/study/TodayDashboard';
import { streak, todayLog, useStudy } from '@/features/study/useStudy';
import LearningShell, { LearnHeading, ModuleGrid } from '@/features/tools/LearningShell';

export interface HubStep {
  id: string;
  title: string;
  /** What you do here */
  what: string;
  /** Why it matters / when to use */
  why: string;
  href: string;
  /** Marks the step whose progress is the grammar curriculum */
  grammar?: boolean;
}

interface Props {
  lang: CurriculumLang;
  title: string;
  description: string;
  intro: string;
  steps: HubStep[];
}

const ICONS: Record<string, LucideIcon> = {
  grammar: BookOpen,
  vocabulary: BookA,
  'irregular-verbs': Repeat,
  mylingo: Sparkles,
  listening: Ear,
  speaking: Mic,
  review: Brain,
  tutor: GraduationCap,
  exam: ClipboardCheck,
  writing: PenLine,
  placement: Target,
  kana: BookA,
  kanji: PenLine,
};

type Tab = 'today' | 'all';

export default function LanguageHub({ lang, title, description, intro, steps }: Props) {
  const { done, ready } = useCurriculumProgress(lang);
  const study = useStudy(lang);
  const [tab, setTab] = useState<Tab>('today');
  const lessons = CURRICULA[lang].lessons;
  const doneCount = ready ? lessons.filter(l => l.id in done).length : 0;

  const d = study.data;
  const minutes = Math.round(todayLog(d).ms / 60_000);
  const next = useMemo(() => {
    const startIdx = Math.max(0, lessons.findIndex(l => l.id === d.placement?.startLessonId));
    const ordered = [...lessons.slice(startIdx), ...lessons.slice(0, startIdx)];
    return ordered.find(l => !(l.id in done));
  }, [lessons, done, d.placement?.startLessonId]);

  return (
    <LearningShell
      title={title}
      description={description}
      progress={{ done: doneCount, total: lessons.length, label: 'дүрмийн хичээл' }}
      stats={[
        { icon: Flame, label: 'Цуврал', value: streak(d), unit: 'өдөр' },
        { icon: Timer, label: 'Өнөөдөр', value: minutes, unit: `/ ${d.goalMinutes} мин`, bar: minutes / d.goalMinutes },
        { icon: Target, label: 'Түвшин', value: d.placement?.level ?? '—' },
        { icon: CalendarCheck, label: 'Хичээл', value: doneCount, unit: `/ ${lessons.length}` },
      ]}
      next={next ? { kicker: 'Дараагийн хичээл', title: next.title, detail: next.titleMn, href: `/tools/${lang}/grammar/lesson/${next.id}` } : null}
      tabs={[
        { id: 'today', label: 'Өнөөдөр', icon: CalendarCheck },
        { id: 'all', label: 'Бүх хэсэг', icon: LayoutGrid },
      ]}
      tab={tab}
      onTab={setTab}
    >
      {tab === 'today' ? (
        <TodayDashboard lang={lang} hideStats />
      ) : (
        <>
          <LearnHeading title="Бүх хэсэг" sub={intro} />
          <ModuleGrid
            numbered
            items={steps.map(s => ({
              id: s.id,
              title: s.title,
              text: s.what,
              hint: s.why,
              icon: ICONS[s.id] ?? BookOpen,
              href: s.href,
              ...(s.grammar ? { progress: lessons.length ? doneCount / lessons.length : 0, meta: `${doneCount} / ${lessons.length}` } : {}),
            }))}
          />
        </>
      )}
    </LearningShell>
  );
}
