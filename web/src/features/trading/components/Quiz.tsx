'use client';

import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { AiExplainWrong } from '@/features/learn-ai/AiHelp';
import { LESSON_BY_ID, shuffle, type TQuestion } from '../curriculum';
import { useTrading } from '../store';

export type QuizQuestion = TQuestion & { lessonId: string };

/** Multiple-choice run with instant explanations; records every answer. */
export function Quiz({ questions, title, onDone }: { questions: QuizQuestion[]; title: string; onDone?: (correct: number, total: number) => void }) {
  const deck = useMemo(() => questions.map(q => ({ ...q })), [questions]);
  const answer = useTrading(s => s.answer);
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => deck.map(() => null));
  const [finished, setFinished] = useState(false);

  if (!deck.length) return null;
  const q = deck[idx];
  const picked = picks[idx];
  const correct = picks.filter((p, i) => p === deck[i].answer).length;

  if (finished) {
    const pct = Math.round((correct / deck.length) * 100);
    return (
      <div className="border border-ink/15 bg-surface p-5 text-center">
        <div className="text-3xl">{pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '📖'}</div>
        <p className="mt-2 text-lg font-bold">
          {correct} / {deck.length} зөв ({pct}%)
        </p>
        <p className="mt-1 text-sm text-ink/60">{pct >= 80 ? 'Маш сайн! Дадлага руугаа ор.' : 'Буруу хариултын тайлбарыг дахин уншаад дахин оролдоорой.'}</p>
        <button
          className="mt-3 border border-ink/25 px-4 py-1.5 text-sm hover:border-ink"
          onClick={() => {
            setIdx(0);
            setPicks(deck.map(() => null));
            setFinished(false);
          }}
        >
          Дахин өгөх
        </button>
      </div>
    );
  }

  return (
    <div className="border border-ink/15 bg-surface p-5">
      <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-widest text-ink/50">
        <span>✅ {title}</span>
        <span>
          {idx + 1} / {deck.length}
        </span>
      </div>
      <p className="text-[15px] font-semibold leading-snug">{q.q}</p>
      <div className="mt-3 flex flex-col gap-2">
        {q.options.map((o, i) => {
          const shown = picked !== null;
          return (
            <button
              key={i}
              disabled={shown}
              onClick={() => {
                const next = [...picks];
                next[idx] = i;
                setPicks(next);
                answer(q.id, i === q.answer);
              }}
              className={cn(
                'flex items-start gap-2.5 border px-3 py-2.5 text-left text-[13.5px] transition',
                !shown && 'border-ink/20 hover:border-ink',
                shown && i === q.answer && 'border-emerald-600 bg-emerald-600/10 text-emerald-800',
                shown && i === picked && i !== q.answer && 'border-red-600 bg-red-600/10 text-red-800',
                shown && i !== q.answer && i !== picked && 'border-ink/10 opacity-60'
              )}
            >
              <b className="opacity-60">{String.fromCharCode(65 + i)}</b>
              <span className="flex-1">{o}</span>
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="mt-3 border border-ink/10 bg-paper p-3 text-[13px] text-ink/80">
          <b>Тайлбар:</b> {q.explain}
          {picked !== q.answer && (
            <AiExplainWrong
              key={q.id}
              className="mt-2"
              course="trading"
              title={LESSON_BY_ID[q.lessonId]?.title ?? title}
              question={q.q}
              options={q.options}
              picked={q.options[picked]}
              correct={q.options[q.answer]}
              note={q.explain}
            />
          )}
        </div>
      )}
      {picked !== null && (
        <div className="mt-3 flex justify-end">
          <button
            className="bg-ink px-5 py-2 text-[13px] font-semibold text-paper"
            onClick={() => {
              if (idx === deck.length - 1) {
                setFinished(true);
                onDone?.(correct, deck.length);
              } else setIdx(idx + 1);
            }}
          >
            {idx === deck.length - 1 ? 'Дуусгах ✓' : 'Дараах →'}
          </button>
        </div>
      )}
    </div>
  );
}

export const mixedDeck = (all: QuizQuestion[], n: number) => shuffle(all).slice(0, n);
