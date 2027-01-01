'use client';

import { useMemo, useState } from 'react';
import { BookOpen, Brain, Flame, Gauge, LayoutDashboard, Star } from 'lucide-react';
import { DOMAINS, QUESTIONS, type Domain } from '@/features/cyber/quiz/questions';
import { LESSONS } from '@/features/cyber/curriculum/lessons';
import { readiness } from '@/features/cyber/curriculum/analytics';
import LearningShell, { type LearnTab as LearnTabDef } from '@/features/tools/LearningShell';
import { useProgress, type Lang } from '@/features/cyber/store/progress';
import { QuizSession } from './QuizSession';
import { Home } from './Home';
import { Lessons } from './Lessons';
import { Test } from './Test';
import type { LearnTab, SessionRequest } from './learnTypes';

const TABS: LearnTabDef<LearnTab>[] = [
  { id: 'home', label: 'Тойм', icon: LayoutDashboard },
  { id: 'lessons', label: 'Хичээл', icon: BookOpen },
  { id: 'test', label: 'Тест', icon: Brain },
];

const LANGS: { id: Lang; label: string }[] = [
  { id: 'both', label: 'МН+EN' },
  { id: 'en', label: 'EN' },
];

export function Learn() {
  const [tab, setTab] = useState<LearnTab>('home');
  const [lessonDomain, setLessonDomain] = useState<Domain | null>(null);
  const [session, setSession] = useState<{ req: SessionRequest; key: number } | null>(null);
  const s = useProgress();
  const lang = s.lang;
  const setLang = s.setLang;
  const rd = readiness(s);
  const lessonsDone = DOMAINS.filter(d => s.lessonsDone[d]).length;
  const nextDomain = DOMAINS.find(d => !s.lessonsDone[d] && LESSONS[d]);

  const config = useMemo(() => (session ? session.req.build() : null), [session]);

  const goLesson = (d: Domain) => {
    setSession(null);
    setLessonDomain(d);
    setTab('lessons');
  };
  const pageProps = {
    launch: (req: SessionRequest) => setSession({ req, key: 0 }),
    goTab: (t: LearnTab) => {
      setSession(null);
      setTab(t);
    },
    goLesson,
  };

  return (
    <LearningShell
      title="Кибер аюулгүй байдал"
      description={`Эхнээс нь өндөр түвшин хүртэл: гүнзгий хичээл, ${QUESTIONS.length}+ асуулт, цаг хэмжсэн шалгалт.`}
      progress={{ done: lessonsDone, total: DOMAINS.length, label: 'сэдэв судалсан' }}
      stats={[
        { icon: Gauge, label: 'Бэлэн байдал', value: `${rd.score}%`, bar: rd.score / 100 },
        { icon: BookOpen, label: 'Хичээл', value: lessonsDone, unit: `/ ${DOMAINS.length}` },
        { icon: Flame, label: 'Цуврал', value: s.streak.current, unit: 'өдөр' },
        { icon: Star, label: 'XP', value: s.xp },
      ]}
      next={nextDomain ? { kicker: 'Дараагийн сэдэв', title: LESSONS[nextDomain].titleMn, detail: LESSONS[nextDomain].titleEn, onClick: () => goLesson(nextDomain) } : null}
      tabs={TABS}
      tab={tab}
      onTab={pageProps.goTab}
      tools={<LangToggle lang={lang} setLang={setLang} />}
    >
      <div className="text-txt">
        {session && config ? (
          <div className="overflow-hidden rounded-3xl border border-ink/10 bg-surface/80">
            <QuizSession
              key={session.key}
              config={config}
              onExit={() => setSession(null)}
              onRetry={() => setSession(x => (x ? { ...x, key: x.key + 1 } : x))}
              onFinish={pct => session.req.onFinish?.(pct)}
              onLearn={goLesson}
            />
          </div>
        ) : tab === 'home' ? (
          <Home goTab={pageProps.goTab} goLesson={goLesson} />
        ) : tab === 'lessons' ? (
          <Lessons selected={lessonDomain} setSelected={setLessonDomain} launch={pageProps.launch} />
        ) : (
          <Test {...pageProps} />
        )}
        <p className="mt-14 text-center text-[11px] text-ink/40">Боловсролын зорилготой. Явц таны бүртгэлд хадгалагдана.</p>
      </div>
    </LearningShell>
  );
}

function LangToggle({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div className="flex overflow-hidden rounded-full border border-ink/15 bg-surface/80 p-0.5 text-[11px]">
      {LANGS.map((l) => (
        <button
          key={l.id}
          onClick={() => setLang(l.id)}
          className={`rounded-full px-2.5 py-1 font-semibold transition ${lang === l.id ? 'bg-[color:var(--course)] text-white' : 'text-ink/55 hover:text-ink'}`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
