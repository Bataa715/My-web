'use client';

import { useMemo } from 'react';
import { BookA, BookOpen, CalendarCheck, Flame, GraduationCap, PenLine, Target, type LucideIcon } from 'lucide-react';
import { CURRICULA, type CurriculumLang } from '@/features/language/curriculum';
import { useCurriculumProgress } from './useCurriculumProgress';
import { streak, useStudy } from '@/features/study/useStudy';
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
  tutor: GraduationCap,
  kana: BookA,
  kanji: PenLine,
};

export default function LanguageHub({ lang, title, description, intro, steps }: Props) {
  const { done, ready } = useCurriculumProgress(lang);
  const study = useStudy(lang);
  const lessons = CURRICULA[lang].lessons;
  const doneCount = ready ? lessons.filter(l => l.id in done).length : 0;

  const d = study.data;
  const next = useMemo(() => {
    return lessons.find(l => !(l.id in done));
  }, [lessons, done]);

  return (
    <LearningShell
      title={title}
      description={description}
      progress={{ done: doneCount, total: lessons.length, label: 'дүрмийн хичээл' }}
      stats={[
        { icon: Flame, label: 'Цуврал', value: streak(d), unit: 'өдөр' },
        { icon: Target, label: 'Үлдсэн', value: Math.max(0, lessons.length - doneCount), unit: 'хичээл' },
        { icon: CalendarCheck, label: 'Хичээл', value: doneCount, unit: `/ ${lessons.length}` },
      ]}
      next={next ? { kicker: 'Дараагийн хичээл', title: next.title, detail: next.titleMn, href: `/tools/${lang}/grammar/lesson/${next.id}` } : null}
    >
      <>
          <LearnHeading title="Хэсгүүд" sub={intro} />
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
    </LearningShell>
  );
}
