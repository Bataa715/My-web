'use client';

import { cn } from '@/lib/utils';
import { AiAsk, AiSimplify } from '@/features/learn-ai/AiHelp';
import { DEMO, LESSONS, lessonText, type TLesson } from '../curriculum';
import { useTrading } from '../store';
import { Quiz } from './Quiz';

export function LessonView({ lesson: l, onBack, onOpen }: { lesson: TLesson; onBack: () => void; onOpen: (id: string) => void }) {
  const done = useTrading(s => !!s.lessonsDone[l.id]);
  const steps = useTrading(s => s.labs[l.id]) ?? [];
  const markLesson = useTrading(s => s.markLesson);
  const toggleStep = useTrading(s => s.toggleStep);
  const i = LESSONS.findIndex(x => x.id === l.id);
  const next = LESSONS[i + 1];

  return (
    <div className="flex flex-col gap-5">
      <div className="border border-ink/15 bg-surface p-5">
        <button onClick={onBack} className="mb-3 text-[12px] text-ink/50 hover:text-ink">
          ← Бүх хичээл
        </button>
        <div className="flex items-center gap-3">
          <span className="text-4xl">{l.icon}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold">{l.title}</h2>
              {done && <span className="bg-emerald-600/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">✓ Судалсан</span>}
            </div>
            <p className="text-sm text-brand">
              {l.en} · ~{l.minutes} мин
            </p>
          </div>
          <span className="text-[11px] text-ink/50">
            {i + 1}/{LESSONS.length}
          </span>
        </div>
        <p className="mt-3 text-[14px] leading-relaxed text-ink/75">{l.intro}</p>
      </div>

      {l.analogy && <div className="border border-amber-600/25 bg-amber-500/5 p-5 text-[14px] leading-relaxed">{l.analogy}</div>}

      {l.sections.map((s, k) => (
        <div key={k} className="border border-ink/15 bg-surface p-5">
          <h3 className="flex items-center gap-2 text-base font-bold">
            <span>{s.icon}</span>
            <span>{s.h}</span>
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-ink/75">{s.body}</p>
          {s.bullets && (
            <ul className="mt-3 flex flex-col gap-1.5 text-[13.5px]">
              {s.bullets.map((b, j) => (
                <li key={j} className="flex gap-2">
                  <span className="text-brand">▸</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
          {s.example && (
            <div className="mt-3 border-l-2 border-brand bg-paper px-3 py-2 text-[13.5px]">
              <span className="text-[10px] font-bold uppercase tracking-widest text-brand">Жишээ</span>
              <p className="mt-0.5">{s.example}</p>
            </div>
          )}
          <AiSimplify
            className="mt-3 text-ink/80"
            course="trading"
            title={`${l.title} — ${s.h}`}
            text={[s.h, s.body, ...(s.bullets ?? []).map(b => `- ${b}`), s.example && `Жишээ: ${s.example}`].filter(Boolean).join('\n')}
          />
        </div>
      ))}

      {/* MT5 demo practice */}
      <div className="border-2 border-ink bg-surface p-5">
        <h3 className="text-base font-bold">🧪 MT5 demo дадлага</h3>
        <p className="mt-1 text-[13.5px] text-ink/70">{l.lab.goal}</p>
        <a href={DEMO.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[12px] font-semibold text-brand underline">
          MT5 web terminal нээх ↗ (сервер: {DEMO.server})
        </a>
        <ol className="mt-3 flex flex-col gap-2">
          {l.lab.steps.map((st, k) => {
            const on = steps.includes(k);
            return (
              <li key={k}>
                <label className={cn('flex cursor-pointer items-start gap-2.5 border px-3 py-2 text-[13.5px]', on ? 'border-emerald-600/40 bg-emerald-600/5' : 'border-ink/15')}>
                  <input type="checkbox" className="mt-1" checked={on} onChange={() => toggleStep(l.id, k)} />
                  <span className={cn(on && 'text-ink/60 line-through')}>
                    <b className="mr-1">{k + 1}.</b>
                    {st}
                  </span>
                </label>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-[12.5px] text-ink/60">✔ {l.lab.check}</p>
        <p className="mt-1 text-[11px] text-ink/45">
          {steps.length}/{l.lab.steps.length} алхам хийгдсэн. Demo данс бодит мөнгө биш — алдаа гаргахаас бүү ай.
        </p>
      </div>

      {/* Summary */}
      <div className="border border-ink/15 bg-surface p-5">
        <h3 className="text-base font-bold text-brand">📌 Гол санаа</h3>
        <ul className="mt-3 flex flex-col gap-1.5 text-[13.5px]">
          {l.summary.map((s, k) => (
            <li key={k} className="flex gap-2">
              <span className="text-emerald-600">✓</span>
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </div>

      <AiAsk className="text-ink" course="trading" title={l.title} context={lessonText(l)} suggestions={['Энэ сэдвийг MT5 дээр яаж дадлагажуулах вэ?']} />

      <Quiz key={l.id} title={`Ойлгосон уу? · ${l.title}`} questions={l.quiz.map(q => ({ ...q, lessonId: l.id }))} onDone={() => markLesson(l.id)} />

      {next ? (
        <button
          onClick={() => {
            markLesson(l.id);
            onOpen(next.id);
          }}
          className="w-full bg-brand px-4 py-3.5 text-sm font-semibold text-white hover:opacity-90"
        >
          Дараагийн хичээл: {next.title} →
        </button>
      ) : (
        <button
          onClick={() => {
            markLesson(l.id);
            onBack();
          }}
          className="w-full bg-emerald-700 px-4 py-3.5 text-sm font-semibold text-white"
        >
          🎉 Курс дууслаа — 20 трейдийн demo сорилтоо Журналд үргэлжлүүл
        </button>
      )}
    </div>
  );
}
