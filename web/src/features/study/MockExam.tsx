'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, Flag, RotateCcw, X } from 'lucide-react';
import type { CurriculumLang } from '@/features/language/curriculum';
import { useSyncedState } from '@/hooks/use-synced-state';
import { recordActivity } from '@/features/progress/recorder';
import { cn } from '@/lib/utils';
import { EXAM_LEVELS, SECTION_LABEL, buildExam, examMinutes, scoreExam, type ExamQuestion, type ExamResult } from './mock-exam';
import { useStudy, useStudyTimer } from './useStudy';

interface HistoryRow {
  level: string;
  at: number;
  percent: number;
  passed: boolean;
}

const pct = (n: number) => `${Math.round(n * 100)}%`;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Timed, sectioned mock exam with a per-section result and answer review. */
export default function MockExam({ lang }: { lang: CurriculumLang }) {
  const study = useStudy(lang);
  useStudyTimer(study.addStudyTime);
  const levels = EXAM_LEVELS[lang];
  const [history, setHistory] = useSyncedState<HistoryRow[]>(`mock-exams-${lang}`, []);
  const [level, setLevel] = useState(levels[0].id);
  const [stage, setStage] = useState<'intro' | 'test' | 'result'>('intro');
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [idx, setIdx] = useState(0);
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [result, setResult] = useState<ExamResult | null>(null);

  const finish = (final = answers) => {
    const r = scoreExam(questions, final);
    setResult(r);
    setStage('result');
    const at = Date.now();
    setHistory(h => [...h, { level, at, percent: r.percent, passed: r.passed }].slice(-30));
    recordActivity('exam.mock', `${lang}:${level}:${at}`, {
      area: lang,
      label: `Жишиг шалгалт ${levels.find(l => l.id === level)?.label}: ${pct(r.percent)}`,
      amount: Math.round(r.percent * 100),
    });
  };

  // Countdown; submits automatically when time is up
  useEffect(() => {
    if (stage !== 'test') return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [stage]);
  const left = Math.max(0, Math.round((endsAt - now) / 1000));
  useEffect(() => {
    if (stage === 'test' && endsAt && left === 0) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, stage]);

  const start = () => {
    const qs = buildExam(lang, level);
    setQuestions(qs);
    setAnswers(qs.map(() => undefined));
    setIdx(0);
    setResult(null);
    setEndsAt(Date.now() + examMinutes(qs) * 60_000);
    setNow(Date.now());
    setStage('test');
  };

  const meta = levels.find(l => l.id === level)!;
  const preview = useMemo(() => buildExam(lang, level, () => 0.5), [lang, level]);
  const pastForLevel = history.filter(h => h.level === level);

  if (stage === 'intro') {
    return (
      <div className="mx-auto max-w-2xl">
        <p className="text-sm text-ink/65">
          Бодит шалгалтын бүтэцтэй, хугацаатай тест. Хариулт бүрийн тайлбар, хэсэг бүрийн оноо, сул сэдвийг төгсгөлд нь харуулна. Тэнцэх босго: нийт {pct(0.6)} ба хэсэг бүрт дор хаяж {pct(1 / 3)}.
        </p>
        <div className="mt-6 flex flex-wrap gap-2" role="radiogroup" aria-label="Түвшин">
          {levels.map(l => (
            <button key={l.id} type="button" role="radio" aria-checked={level === l.id} onClick={() => setLevel(l.id)} className={cn('border px-4 py-2 text-sm', level === l.id ? 'border-ink bg-ink text-paper' : 'border-ink/25 hover:border-ink')}>
              {l.label}
            </button>
          ))}
        </div>
        <ul className="mt-6 divide-y divide-ink/10 border border-ink/15 text-sm">
          {(Object.keys(SECTION_LABEL) as (keyof typeof SECTION_LABEL)[])
            .map(id => ({ id, n: preview.filter(q => q.section === id).length }))
            .filter(s => s.n > 0)
            .map(s => (
              <li key={s.id} className="flex justify-between px-4 py-2.5">
                <span>{SECTION_LABEL[s.id]}</span>
                <span className="tabular-nums text-ink/55">{s.n} асуулт</span>
              </li>
            ))}
          <li className="flex justify-between bg-surface px-4 py-2.5 font-medium">
            <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> Хугацаа</span>
            <span className="tabular-nums">{examMinutes(preview)} минут</span>
          </li>
        </ul>
        {meta.counts.reading === undefined && lang === 'japanese' && (
          <p className="mt-3 text-xs text-ink/55">N2–N1 түвшинд одоогоор ханз ба дүрмийн хэсэг л байна; уншлага, сонсголыг AI багштай дасгалжуулаарай.</p>
        )}
        <button type="button" onClick={start} disabled={!preview.length} className="mt-6 inline-flex items-center gap-2 bg-brand px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-brand-strong disabled:opacity-40">
          Шалгалт эхлэх <ArrowRight className="h-4 w-4" />
        </button>
        {pastForLevel.length > 0 && (
          <div className="mt-8">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/50">Өмнөх оролдлогууд</p>
            <div className="flex h-20 items-end gap-1" aria-label="Өмнөх оноонууд">
              {pastForLevel.slice(-15).map(h => (
                <div key={h.at} title={`${new Date(h.at).toLocaleDateString('mn-MN')}: ${pct(h.percent)}`} className={cn('w-5', h.passed ? 'bg-[#15803d]' : 'bg-brand/70')} style={{ height: `${Math.max(6, h.percent * 100)}%` }} />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (stage === 'result' && result) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className={cn('border p-6 text-center', result.passed ? 'border-[#15803d]' : 'border-brand')}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55">{meta.label} · жишиг шалгалт</p>
          <p className="mt-2 text-5xl tabular-nums">{pct(result.percent)}</p>
          <p className={cn('mt-2 text-sm font-semibold', result.passed ? 'text-[#15803d]' : 'text-brand')}>{result.passed ? 'Тэнцлээ' : 'Тэнцсэнгүй'} · {result.correct}/{result.total}</p>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {result.sections.map(s => (
            <li key={s.id} className="border border-ink/15 p-4">
              <div className="flex justify-between text-sm"><span>{SECTION_LABEL[s.id]}</span><span className="tabular-nums">{s.correct}/{s.total}</span></div>
              <div className="mt-2 h-1.5 bg-ink/10"><div className={cn('h-full', s.percent >= 0.6 ? 'bg-[#15803d]' : s.percent >= 1 / 3 ? 'bg-[#b45309]' : 'bg-brand')} style={{ width: pct(s.percent) }} /></div>
            </li>
          ))}
        </ul>
        {result.weakTopics.length > 0 && <p className="mt-4 text-sm text-ink/70">Давтах сэдэв: {result.weakTopics.join(' · ')}</p>}
        <h3 className="mt-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55">Хариултууд</h3>
        <ol className="mt-3 space-y-3">
          {questions.map((q, i) => {
            const ok = answers[i] === q.answer;
            return (
              <li key={q.id} className={cn('border-l-2 bg-surface px-4 py-3 text-sm', ok ? 'border-[#15803d]' : 'border-brand')}>
                <p className="flex gap-2"><span className="text-ink/45">{i + 1}.</span><span lang={q.targetLang && lang === 'japanese' ? 'ja' : undefined}>{q.prompt}</span></p>
                <p className="mt-1 text-xs">
                  {ok ? <Check className="mr-1 inline h-3.5 w-3.5 text-[#15803d]" /> : <X className="mr-1 inline h-3.5 w-3.5 text-brand" />}
                  {!ok && <span className="text-ink/55 line-through">{answers[i] === undefined ? 'хариулаагүй' : q.options[answers[i]!]}</span>} <span className="font-medium">{q.options[q.answer]}</span>
                </p>
                {q.why && !ok && <p className="mt-1 text-xs text-ink/60">{q.why}</p>}
              </li>
            );
          })}
        </ol>
        <div className="mt-6 flex gap-2">
          <button type="button" onClick={start} className="inline-flex items-center gap-2 bg-brand px-5 py-2.5 text-xs font-semibold text-white"><RotateCcw className="h-4 w-4" /> Дахин өгөх</button>
          <button type="button" onClick={() => setStage('intro')} className="border border-ink/30 px-5 py-2.5 text-xs hover:border-ink">Түвшин солих</button>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  const answered = answers.filter(a => a !== undefined).length;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="sticky top-16 z-10 flex items-center gap-3 border-b border-ink/15 bg-paper/95 py-2 text-sm backdrop-blur">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">{SECTION_LABEL[q.section]}</span>
        <span className="tabular-nums text-ink/55">{idx + 1}/{questions.length}</span>
        <span className={cn('ml-auto inline-flex items-center gap-1 tabular-nums', left < 60 && 'text-brand')} aria-live="off"><Clock className="h-4 w-4" /> {mmss(left)}</span>
        <button type="button" onClick={() => { if (answered === questions.length || window.confirm(`${questions.length - answered} асуулт хариулаагүй байна. Дуусгах уу?`)) finish(); }} className="inline-flex items-center gap-1 border border-ink px-3 py-1 text-xs hover:bg-ink hover:text-paper">
          <Flag className="h-3.5 w-3.5" /> Дуусгах
        </button>
      </div>

      {q.passage && <blockquote className="mt-8 border-l-2 border-ink/30 bg-surface px-4 py-3 text-[15px] leading-relaxed" lang={lang === 'japanese' ? 'ja' : 'en'}>{q.passage}</blockquote>}
      <p className={cn('mt-8 scroll-mt-32', q.targetLang && !q.prompt.includes('гэдэг') ? 'text-2xl' : 'text-lg')} lang={q.targetLang && lang === 'japanese' ? 'ja' : undefined}>{q.prompt}</p>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {q.options.map((o, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => setAnswers(a => a.map((x, j) => (j === idx ? i : x)))}
              aria-pressed={answers[idx] === i}
              className={cn('w-full border px-4 py-3 text-left text-sm transition-colors', answers[idx] === i ? 'border-ink bg-ink text-paper' : 'border-ink/20 hover:border-ink')}
              // vocabulary answers are Mongolian meanings; kanji readings and reading answers are Japanese
              lang={lang === 'japanese' && (q.section === 'kanji' || q.section === 'reading') ? 'ja' : undefined}
            >
              <span className="mr-2 text-xs opacity-60">{i + 1}</span>{o}
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between">
        <button type="button" onClick={() => setIdx(i => Math.max(0, i - 1))} disabled={idx === 0} className="inline-flex items-center gap-1 border border-ink/25 px-4 py-2 text-xs disabled:opacity-30"><ArrowLeft className="h-4 w-4" /> Өмнөх</button>
        <button type="button" onClick={() => (idx < questions.length - 1 ? setIdx(i => i + 1) : finish())} className="inline-flex items-center gap-1 bg-brand px-4 py-2 text-xs font-semibold text-white">
          {idx < questions.length - 1 ? <>Дараах <ArrowRight className="h-4 w-4" /></> : 'Дуусгах'}
        </button>
      </div>
      <div className="mt-6 flex flex-wrap gap-1" aria-label="Асуултууд">
        {questions.map((x, i) => (
          <button key={x.id} type="button" onClick={() => setIdx(i)} aria-label={`Асуулт ${i + 1}`} aria-current={i === idx} className={cn('h-7 w-7 border text-[11px] tabular-nums', i === idx ? 'border-ink' : 'border-ink/15', answers[i] !== undefined && 'bg-ink/10')}>
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
