'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { getLesson, type CurriculumLang } from '@/features/language/curriculum';
import { cn } from '@/lib/utils';
import { buildPlacement, scorePlacement, type PlacementQuestion, type PlacementResult } from './placement';
import { useStudy, useStudyTimer } from './useStudy';

const SKILL_LABEL: Record<string, string> = {
  grammar: 'Дүрэм',
  vocabulary: 'Үгсийн сан',
  reading: 'Уншиж ойлгох',
  kana: 'Хирагана · Катакана',
};

export default function PlacementTest({ lang }: { lang: CurriculumLang }) {
  const study = useStudy(lang);
  useStudyTimer(study.addStudyTime);
  const [stage, setStage] = useState<'intro' | 'test' | 'result'>('intro');
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [idx, setIdx] = useState(0);
  const [result, setResult] = useState<PlacementResult | null>(null);

  const start = () => {
    const qs = buildPlacement(lang);
    setQuestions(qs);
    setAnswers(qs.map(() => null));
    setIdx(0);
    setResult(null);
    setStage('test');
  };

  const finish = (final: (number | null)[]) => {
    const r = scorePlacement(lang, questions, final);
    setResult(r);
    const { bandScores: _b, ...placement } = r;
    study.setPlacement(placement);
    questions.forEach((q, i) => {
      const ok = final[i] === q.answer;
      study.logAnswer(
        ok,
        ok || final[i] === null
          ? undefined
          : { source: 'placement', topic: q.topic, wrong: q.options[final[i]!], right: q.options[q.answer], note: q.prompt }
      );
    });
    setStage('result');
  };

  const choose = (oi: number) => {
    const next = answers.map((a, i) => (i === idx ? oi : a));
    setAnswers(next);
    if (idx < questions.length - 1) setTimeout(() => setIdx(i => i + 1), 180);
    else finish(next);
  };

  /* ── Intro ── */
  if (stage === 'intro') {
    const prev = study.data.placement;
    return (
      <div className="mx-auto max-w-2xl">
        <div className="border border-[#111] bg-white p-6 sm:p-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c41212]">Түвшин тогтоох тест</p>
          <h2 className="mt-2 text-2xl">Таны {lang === 'english' ? 'англи' : 'япон'} хэлний одоогийн түвшин</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#111]/70">
            ~{lang === 'english' ? 27 : 35} асуулт, 8–12 минут. Асуулт бүрийн дараа зөв хариуг харуулахгүй — мэдэхгүй бол
            таамаглахын оронд «Мэдэхгүй»-г дар. Ингэвэл үр дүн илүү үнэн зөв гарна.
          </p>
          <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
            {(lang === 'english'
              ? ['Үгсийн сан (A1 → C1)', 'Дүрэм (A2 → C1)', 'Уншиж ойлгох (A2 → B2)']
              : ['Хирагана, катакана', 'Үгсийн сан (N5, N4)', 'Дүрэм, бөөм (N5 → N2)', 'Уншиж ойлгох (N5, N4)']
            ).map(s => (
              <li key={s} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#15803d]" aria-hidden /> {s}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs text-[#111]/60">
            Сонсох, ярих, бичих чадварыг энэ тест автоматаар үнэлэхгүй — тэдгээрийг AI багшийн «Ярилцах», «Засуулах»
            хэсэгт дадлагажуулна. Тест {lang === 'english' ? 'C1' : 'N2'} хүртэлх түвшинг тогтооно.
          </p>
          {prev && (
            <p className="mt-5 border-t border-[#111]/10 pt-4 text-sm">
              Өмнөх үр дүн: <b>{prev.level}</b>{' '}
              <span className="text-[#111]/60">({new Date(prev.at).toLocaleDateString('mn-MN')})</span>
            </p>
          )}
          <button
            type="button"
            onClick={start}
            className="mt-6 inline-flex items-center gap-2 bg-[#c41212] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#a50f0f]"
          >
            {prev ? 'Дахин өгөх' : 'Эхлэх'} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  /* ── Result ── */
  if (stage === 'result' && result) {
    const lesson = result.startLessonId ? getLesson(lang, result.startLessonId) : undefined;
    const wrong = questions.map((q, i) => ({ q, a: answers[i] })).filter(x => x.a !== x.q.answer);
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="border border-[#111] bg-white p-6 sm:p-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c41212]">Үр дүн</p>
          <p className="mt-2 text-5xl tabular-nums">{result.level}</p>
          <p className="mt-2 text-sm text-[#111]/60">
            {lang === 'english' ? 'CEFR' : 'JLPT'} түвшинтэй ойролцоо. AI багш болон дасгалууд энэ түвшинд тохируулагдана.
          </p>

          <div className="mt-6 space-y-3">
            {Object.entries(result.skills).map(([k, v]) => (
              <div key={k}>
                <div className="flex justify-between text-xs">
                  <span>{SKILL_LABEL[k] ?? k}</span>
                  <span className="tabular-nums">{v}%</span>
                </div>
                <div className="mt-1 h-1.5 bg-[#111]/10">
                  <div
                    className={cn('h-full', v! >= 75 ? 'bg-[#15803d]' : v! >= 50 ? 'bg-[#b45309]' : 'bg-[#b91c1c]')}
                    style={{ width: `${v}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-1.5 text-[11px] tabular-nums">
            {result.bandScores
              .filter(b => b.total > 0)
              .map(b => (
                <span key={b.band} className="border border-[#111]/20 px-2 py-1">
                  {b.band}: {b.correct}/{b.total}
                </span>
              ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {lesson && (
              <Link
                href={`/tools/${lang}/grammar/lesson/${lesson.id}`}
                className="inline-flex items-center gap-2 bg-[#c41212] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white"
              >
                Эхлэх хичээл: {lesson.title} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            <Link
              href={`/tools/${lang}`}
              className="inline-flex items-center gap-2 border border-[#111] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-[#111] hover:text-white"
            >
              Самбар руу
            </Link>
            <button
              type="button"
              onClick={start}
              className="inline-flex items-center gap-2 px-3 py-2.5 text-[11px] uppercase tracking-[0.16em] text-[#111]/55 hover:text-[#c41212]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Дахин
            </button>
          </div>
        </div>

        {wrong.length > 0 && (
          <div className="border border-[#111] bg-white p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c41212]">
              Алдсан асуултууд ({wrong.length})
            </p>
            <ul className="mt-4 divide-y divide-[#111]/10">
              {wrong.map(({ q, a }) => (
                <li key={q.id} className="py-3 text-sm">
                  <p lang={q.targetLang && lang === 'japanese' ? 'ja' : undefined}>{q.prompt}</p>
                  <p className="mt-1">
                    {a !== null && (
                      <span className="mr-3 text-[#b91c1c] line-through">{q.options[a]}</span>
                    )}
                    <span className="text-[#15803d]">{q.options[q.answer]}</span>
                  </p>
                  {q.why && <p className="mt-1 text-xs text-[#111]/55">{q.why}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  /* ── Test ── */
  const q = questions[idx];
  if (!q) return null;
  const jp = lang === 'japanese' && q.targetLang;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#111]/55">
        <span>{SKILL_LABEL[q.skill]}</span>
        <span className="tabular-nums">
          {idx + 1} / {questions.length}
        </span>
      </div>
      <div className="mb-5 h-1 bg-[#111]/10">
        <div className="h-full bg-[#c41212] transition-all" style={{ width: `${(idx / questions.length) * 100}%` }} />
      </div>

      <div className="border border-[#111] bg-white p-6">
        {q.passage && (
          <p className="mb-5 border-l-2 border-[#111]/20 pl-4 text-[15px] leading-relaxed" lang={lang === 'japanese' ? 'ja' : 'en'}>
            {q.passage}
          </p>
        )}
        <p className={cn(q.skill === 'kana' ? 'text-center text-6xl' : jp && q.skill === 'vocabulary' ? 'text-center text-3xl' : 'text-base')} lang={jp ? 'ja' : undefined}>
          {q.prompt}
        </p>
        {q.skill === 'kana' && <p className="mt-2 text-center text-xs text-[#111]/60">Энэ үсгийн дуудлага аль нь вэ?</p>}
        {q.skill === 'vocabulary' && jp && <p className="mt-2 text-center text-xs text-[#111]/60">Утга нь аль нь вэ?</p>}

        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          {q.options.map((o, oi) => (
            <button
              key={oi}
              type="button"
              onClick={() => choose(oi)}
              lang={jp && q.skill !== 'vocabulary' ? 'ja' : undefined}
              className={cn(
                'border px-4 py-3 text-left text-sm transition-colors',
                answers[idx] === oi ? 'border-[#c41212] bg-[#c41212]/5' : 'border-[#111]/25 hover:border-[#111]'
              )}
            >
              {o}
            </button>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx(i => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#111]/60 hover:text-[#111] disabled:opacity-30"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Өмнөх
          </button>
          <button
            type="button"
            onClick={() => {
              const next = answers.map((a, i) => (i === idx ? null : a));
              setAnswers(next);
              if (idx < questions.length - 1) setIdx(i => i + 1);
              else finish(next);
            }}
            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#111]/60 hover:text-[#c41212]"
          >
            <X className="h-3.5 w-3.5" /> Мэдэхгүй
          </button>
        </div>
      </div>
    </div>
  );
}
