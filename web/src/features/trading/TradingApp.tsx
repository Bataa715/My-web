'use client';

import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Calculator as CalcIcon, ClipboardCheck, NotebookPen, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import LearningShell, { type LearnTab } from '@/features/tools/LearningShell';
import { AiDrill } from '@/features/learn-ai/AiHelp';
import { DEMO, LESSON_BY_ID, LESSONS, QUESTIONS } from './curriculum';
import { useTrading } from './store';
import { LessonView } from './components/LessonView';
import { mixedDeck, Quiz } from './components/Quiz';
import { Calculator } from './components/Calculator';
import { Journal } from './components/Journal';

type Tab = 'lessons' | 'test' | 'calc' | 'journal';
const TABS: LearnTab<Tab>[] = [
  { id: 'lessons', label: 'Хичээл', icon: BookOpen },
  { id: 'test', label: 'Тест', icon: ClipboardCheck },
  { id: 'calc', label: 'Тооцоолуур', icon: CalcIcon },
  { id: 'journal', label: 'Журнал', icon: NotebookPen },
];

export function TradingApp() {
  const [tab, setTab] = useState<Tab>('lessons');
  const [open, setOpen] = useState<string | null>(null);
  // localStorage progress only exists in the browser: render after mount so markup matches.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const done = useTrading(s => s.lessonsDone);
  const qstats = useTrading(s => s.qstats);
  const journal = useTrading(s => s.journal);

  const go = (id: string | null) => {
    setOpen(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const doneCount = mounted ? LESSONS.filter(l => done[l.id]).length : 0;
  const answers = mounted ? Object.values(qstats) : [];
  const right = answers.filter(q => q.last === 'correct').length;
  const nextUp = mounted ? LESSONS.find(l => !done[l.id]) : undefined;

  return (
    <LearningShell
      title="Трейдинг"
      description="Тэгээс эхлэн трейд сурах: хичээл, MT5 demo дадлага, тооцоолуур, журнал, AI багш."
      progress={{ done: doneCount, total: LESSONS.length, label: 'хичээл дууссан' }}
      stats={[
        { icon: BookOpen, label: 'Хичээл', value: doneCount, unit: `/ ${LESSONS.length}`, bar: LESSONS.length ? doneCount / LESSONS.length : 0 },
        { icon: Target, label: 'Тестийн оноо', value: answers.length ? `${Math.round((right / answers.length) * 100)}%` : '—' },
        { icon: ClipboardCheck, label: 'Хариулсан', value: answers.length, unit: 'асуулт' },
        { icon: NotebookPen, label: 'Журнал', value: mounted ? journal.length : 0, unit: 'арилжаа' },
      ]}
      next={
        nextUp
          ? {
              kicker: 'Дараагийн хичээл',
              title: nextUp.title,
              onClick: () => {
                setTab('lessons');
                go(nextUp.id);
              },
            }
          : null
      }
      tabs={TABS}
      tab={tab}
      onTab={t => {
        setTab(t);
        setOpen(null);
      }}
    >
      {!mounted ? null : tab === 'lessons' ? (
        open && LESSON_BY_ID[open] ? (
          <LessonView key={open} lesson={LESSON_BY_ID[open]} onBack={() => go(null)} onOpen={go} />
        ) : (
          <LessonList onOpen={go} />
        )
      ) : tab === 'test' ? (
        <TestTab />
      ) : tab === 'calc' ? (
        <Calculator />
      ) : (
        <Journal />
      )}
    </LearningShell>
  );
}

function LessonList({ onOpen }: { onOpen: (id: string) => void }) {
  const done = useTrading(s => s.lessonsDone);
  const labs = useTrading(s => s.labs);

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-3xl border border-ink/10 bg-surface/80 p-6">
        <h2 className="text-xl font-bold">📈 Трейдинг: тэгээс demo данс хүртэл</h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-ink/70">
          10 хичээл. Онол → MT5 demo дээр гараар дадлага → тест. Эхлээд эрсдэлээ удирдаж сур; ашиг дараа нь ирнэ. Бүх дадлагыг
          <b> demo данс</b> дээр хийнэ — бодит мөнгө эрсдэлд орохгүй.
        </p>
        <a href={DEMO.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-[12.5px] font-semibold text-[color:var(--course)] underline-offset-4 hover:underline">
          MT5 demo terminal ↗
        </a>
        <p className="mt-3 text-[11.5px] text-ink/50">
          🔒 MT5 нууц үгээ хэнд ч, ямар ч чат эсвэл AI-д бүү өг. Энэ сайт таны данс руу нэвтрэхгүй — бүх дадлагыг та өөрөө terminal дээр хийнэ.
        </p>
      </div>

      <ol className="grid gap-3 sm:grid-cols-2">
        {LESSONS.map((l, i) => {
          const steps = labs[l.id]?.length ?? 0;
          return (
            <li key={l.id}>
              <button onClick={() => onOpen(l.id)} className="flex h-full w-full items-center gap-4 rounded-3xl border border-ink/10 bg-surface/80 p-5 text-left transition hover:-translate-y-0.5 hover:border-[color:var(--course)]">
                <span className="text-2xl">{l.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] text-ink/45">
                    Хичээл {i + 1} · ~{l.minutes} мин · дадлага {steps}/{l.lab.steps.length}
                  </span>
                  <span className="block font-semibold">{l.title}</span>
                  <span className="block truncate text-[12.5px] text-ink/55">{l.en}</span>
                </span>
                {done[l.id] ? <span className="text-emerald-400">✓</span> : <span className="text-ink/30">→</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function TestTab() {
  const qstats = useTrading(s => s.qstats);
  const [mode, setMode] = useState<string | null>(null);
  const [round, setRound] = useState(0);

  const deck = useMemo(() => {
    if (!mode) return [];
    if (mode === 'mixed') return mixedDeck(QUESTIONS, 20);
    if (mode === 'wrong') return mixedDeck(QUESTIONS.filter(q => qstats[q.id]?.last === 'wrong'), 20);
    return QUESTIONS.filter(q => q.lessonId === mode);
    // a new round reshuffles; qstats is read only when the round starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, round]);

  const answered = QUESTIONS.filter(q => qstats[q.id]).length;
  const wrong = QUESTIONS.filter(q => qstats[q.id]?.last === 'wrong');
  const perLesson = LESSONS.map(l => {
    const qs = QUESTIONS.filter(q => q.lessonId === l.id);
    const seen = qs.reduce((a, q) => a + (qstats[q.id]?.seen ?? 0), 0);
    const ok = qs.reduce((a, q) => a + (qstats[q.id]?.correct ?? 0), 0);
    return { l, seen, pct: seen ? ok / seen : null };
  });
  const weak = perLesson.filter(x => x.pct !== null && x.pct < 0.7).sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0));

  if (mode && deck.length) {
    return (
      <div className="flex flex-col gap-3">
        <button onClick={() => setMode(null)} className="self-start text-[12px] text-ink/50 hover:text-ink">
          ← Тест сонгох
        </button>
        <Quiz key={`${mode}-${round}`} questions={deck} title={mode === 'mixed' ? 'Холимог 20 асуулт' : mode === 'wrong' ? 'Алдсан асуултууд' : LESSON_BY_ID[mode].title} />
      </div>
    );
  }

  const start = (m: string) => {
    setMode(m);
    setRound(r => r + 1);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <button onClick={() => start('mixed')} className="border-2 border-ink bg-surface p-5 text-left hover:bg-ink hover:text-paper">
          <div className="text-2xl">🎯</div>
          <div className="mt-1 font-bold">Холимог тест · 20 асуулт</div>
          <div className="text-[12px] opacity-60">Бүх хичээлээс санамсаргүй</div>
        </button>
        <button disabled={!wrong.length} onClick={() => start('wrong')} className="border border-ink/20 bg-surface p-5 text-left hover:border-ink disabled:opacity-40">
          <div className="text-2xl">🔁</div>
          <div className="mt-1 font-bold">Алдсанаа давтах · {wrong.length}</div>
          <div className="text-[12px] opacity-60">Сүүлд буруу хариулсан асуултууд</div>
        </button>
      </div>

      <div className="border border-ink/15 bg-surface p-5">
        <h3 className="text-sm font-bold">Хичээл тус бүрээр</h3>
        <p className="text-[12px] text-ink/50">
          {answered}/{QUESTIONS.length} асуулт хариулсан
        </p>
        <div className="mt-3 flex flex-col gap-1.5">
          {perLesson.map(({ l, pct }) => (
            <button key={l.id} onClick={() => start(l.id)} className="flex items-center gap-3 border border-ink/10 px-3 py-2 text-left text-[13px] hover:border-ink">
              <span>{l.icon}</span>
              <span className="flex-1 truncate">{l.title}</span>
              <span className={cn('tabular-nums text-[12px]', pct === null ? 'text-ink/35' : pct >= 0.8 ? 'text-emerald-700' : pct >= 0.6 ? 'text-amber-700' : 'text-red-700')}>
                {pct === null ? '—' : `${Math.round(pct * 100)}%`}
              </span>
            </button>
          ))}
        </div>
      </div>

      {answered >= 5 && (
        <AiDrill
          className="text-ink"
          course="trading"
          title="Сул тал дээр шинэ дасгал"
          topics={(weak.length ? weak : perLesson.filter(x => x.pct !== null)).slice(0, 3).map(x => x.l.title)}
          mistakes={wrong.slice(0, 6).map(q => q.q)}
        />
      )}
      {answered < 5 && <p className="text-[12px] text-ink/50">💡 5+ асуултад хариулсны дараа AI таны сул тал дээр шинэ асуулт зохионо.</p>}
    </div>
  );
}

