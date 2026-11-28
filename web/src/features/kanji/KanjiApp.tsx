'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, RotateCcw, Sparkles, Volume2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import ReviewSession, { type Word } from '@/features/study/ReviewSession';
import { MASTERED_INTERVAL } from '@/features/study/srs';
import { useStudy, useStudyTimer } from '@/features/study/useStudy';
import { speak, useHasVoice } from '@/features/study/speech';
import { KANJI, kanjiCardId, type Kanji } from './data';
import StrokeOrder from './StrokeOrder';

type Tab = 'list' | 'review' | 'quiz';
type Level = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

const TABS: { id: Tab; label: string }[] = [
  { id: 'list', label: 'Жагсаалт' },
  { id: 'review', label: 'Давтах' },
  { id: 'quiz', label: 'Тест' },
];

export default function KanjiApp() {
  const [tab, setTab] = useState<Tab>('list');
  const [level, setLevel] = useState<Level>('N5');
  const list = useMemo(() => KANJI.filter(k => k.level === level), [level]);

  const deck = useMemo<Word[]>(
    () =>
      list.map(k => ({
        id: kanjiCardId(k),
        front: k.char,
        reading: [k.on.length ? `音: ${k.on.join('・')}` : '', k.kun.length ? `訓: ${k.kun.join('・')}` : '']
          .filter(Boolean)
          .join('   '),
        meaning: k.mn,
        extra: k.examples.map(e => `${e.word}（${e.reading}）— ${e.mn}`).join('\n'),
        speak: k.examples[0]?.reading ?? k.char,
        memorized: false,
      })),
    [list]
  );

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" className="flex gap-1 border border-ink p-1">
          {TABS.map(t => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em]',
                tab === t.id ? 'bg-brand text-white' : 'text-ink/60 hover:text-ink'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 border border-ink/30 p-1">
          {(['N5', 'N4', 'N3', 'N2', 'N1'] as Level[]).map(l => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              aria-pressed={level === l}
              className={cn(
                'px-3 py-1.5 text-xs tabular-nums',
                level === l ? 'bg-ink text-paper' : 'text-ink/60 hover:text-ink'
              )}
            >
              JLPT {l} · {KANJI.filter(k => k.level === l).length}
            </button>
          ))}
        </div>
      </div>

      {tab === 'list' && <ListTab list={list} />}
      {tab === 'review' && (
        <ReviewSession key={level} lang="japanese" deck={deck} deckNewPerDay={5} backHref="/tools/japanese/kanji" />
      )}
      {tab === 'quiz' && <QuizTab key={level} list={list} level={level} />}
    </div>
  );
}

/* ───────────────────────── List ───────────────────────── */

function ListTab({ list }: { list: Kanji[] }) {
  const study = useStudy('japanese');
  useStudyTimer(study.addStudyTime);
  const [selected, setSelected] = useState<Kanji>(list[0]);
  const hasVoice = useHasVoice('japanese');

  const status = (k: Kanji) => {
    const c = study.data.cards[kanjiCardId(k)];
    if (!c) return 'new';
    return c.interval >= MASTERED_INTERVAL ? 'mastered' : 'learning';
  };
  const counts = list.reduce(
    (a, k) => {
      a[status(k)]++;
      return a;
    },
    { new: 0, learning: 0, mastered: 0 } as Record<string, number>
  );
  const sel = list.includes(selected) ? selected : list[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        <div className="mb-3 flex flex-wrap gap-4 text-[11px] uppercase tracking-[0.14em] text-ink/55">
          <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 border border-ink/30 bg-surface" /> Шинэ {counts.new}</span>
          <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 bg-[#b45309]" /> Сурч байгаа {counts.learning}</span>
          <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 bg-[#15803d]" /> Цээжилсэн {counts.mastered}</span>
        </div>
        <ul className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 md:grid-cols-10">
          {list.map(k => {
            const st = status(k);
            return (
              <li key={k.char}>
                <button
                  type="button"
                  onClick={() => setSelected(k)}
                  lang="ja"
                  aria-label={`${k.char} — ${k.mn}`}
                  className={cn(
                    'relative flex aspect-square w-full items-center justify-center border bg-surface text-2xl transition-colors',
                    sel.char === k.char ? 'border-brand ring-1 ring-brand' : 'border-ink/20 hover:border-ink'
                  )}
                >
                  {k.char}
                  {st !== 'new' && (
                    <span
                      className={cn('absolute bottom-0 left-0 right-0 h-1', st === 'mastered' ? 'bg-[#15803d]' : 'bg-[#b45309]')}
                      aria-hidden
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {sel && (
        <aside className="h-fit border border-ink bg-surface lg:sticky lg:top-24">
          <div className="flex items-start justify-between border-b border-ink/10 p-5">
            <span className="text-7xl leading-none" lang="ja">
              {sel.char}
            </span>
            <span className="text-right text-[11px] uppercase tracking-[0.14em] text-ink/60">
              JLPT {sel.level}
              <br />
              {sel.strokes} зураас
            </span>
          </div>
          <div className="space-y-4 p-5">
            <p className="text-lg">{sel.mn}</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm" lang="ja">
              <dt className="text-[11px] uppercase tracking-[0.14em] text-ink/60">音 он</dt>
              <dd>{sel.on.join('・') || '—'}</dd>
              <dt className="text-[11px] uppercase tracking-[0.14em] text-ink/60">訓 кун</dt>
              <dd>{sel.kun.join('・') || '—'}</dd>
            </dl>
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand">Зурлагын дараалал</p>
              <StrokeOrder char={sel.char} />
            </div>
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand">Жишээ үг</p>
              <ul className="space-y-2">
                {sel.examples.map(e => (
                  <li key={e.word} className="flex items-center gap-2 text-sm">
                    {hasVoice !== false && (
                      <button
                        type="button"
                        onClick={() => speak(e.reading, 'japanese')}
                        className="text-ink/60 hover:text-brand"
                        aria-label={`${e.word} сонсох`}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    )}
                    <span lang="ja" className="text-base">{e.word}</span>
                    <span lang="ja" className="text-ink/55">{e.reading}</span>
                    <span className="text-ink/70">— {e.mn}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-[11px] leading-relaxed text-ink/60">
              音 (онъёми) — хятад гаралтай уншлага, ихэвчлэн нийлмэл үгэнд. 訓 (кунъёми) — япон уншлага, ихэвчлэн ганцаараа эсвэл
              хираганатай (жишээ нь 食べる).
            </p>
            <Link
              href={`/tools/japanese/tutor?mode=drill&topic=${encodeURIComponent(`Kanji ${sel.char} (${sel.mn}) — readings and words`)}`}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" /> Энэ ханзаар AI дасгал <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}

/* ───────────────────────── Quiz ───────────────────────── */

interface QuizQ {
  prompt: string;
  sub: string;
  options: string[];
  answer: number;
  kanji: Kanji;
  kind: 'meaning' | 'reading';
}

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

function buildQuiz(list: Kanji[], n = 10): QuizQ[] {
  return shuffle(list)
    .slice(0, n)
    .map((k, i) => {
      if (i % 2 === 0) {
        const others = shuffle(list.filter(x => x.mn !== k.mn)).slice(0, 3).map(x => x.mn);
        const options = shuffle([k.mn, ...others]);
        return { prompt: k.char, sub: 'Утга нь аль нь вэ?', options, answer: options.indexOf(k.mn), kanji: k, kind: 'meaning' as const };
      }
      const ex = k.examples[0];
      const pool = list.flatMap(x => x.examples).filter(e => e.reading !== ex.reading);
      const others = shuffle(pool).slice(0, 3).map(e => e.reading);
      const options = shuffle([ex.reading, ...others]);
      return { prompt: ex.word, sub: 'Уншлага нь аль нь вэ?', options, answer: options.indexOf(ex.reading), kanji: k, kind: 'reading' as const };
    });
}

function QuizTab({ list, level }: { list: Kanji[]; level: Level }) {
  const study = useStudy('japanese');
  useStudyTimer(study.addStudyTime);
  const [qs, setQs] = useState(() => buildQuiz(list));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const q = qs[idx];

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = i === q.answer;
    if (ok) setScore(s => s + 1);
    study.logAnswer(
      ok,
      ok
        ? undefined
        : { source: 'kanji', topic: `Kanji ${level}`, wrong: q.options[i], right: q.options[q.answer], note: q.prompt }
    );
  };

  const restart = () => {
    setQs(buildQuiz(list));
    setIdx(0);
    setPicked(null);
    setScore(0);
  };

  if (!q) {
    return (
      <div className="mx-auto max-w-md border border-ink bg-surface p-8 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand">Үр дүн</p>
        <p className="mt-2 text-4xl tabular-nums">
          {score} / {qs.length}
        </p>
        <button
          type="button"
          onClick={restart}
          className="mt-6 inline-flex items-center gap-2 bg-brand px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Дахин
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <p className="mb-3 text-right text-[11px] tabular-nums uppercase tracking-[0.16em] text-ink/55">
        {idx + 1} / {qs.length} · {score} зөв
      </p>
      <div className="border border-ink bg-surface p-6 text-center">
        <p className="text-6xl" lang="ja">
          {q.prompt}
        </p>
        <p className="mt-2 text-xs text-ink/60">{q.sub}</p>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          {q.options.map((o, i) => (
            <button
              key={i}
              type="button"
              onClick={() => choose(i)}
              disabled={picked !== null}
              lang={q.kind === 'reading' ? 'ja' : undefined}
              className={cn(
                'flex items-center justify-between border px-4 py-3 text-left text-sm',
                picked === null && 'border-ink/25 hover:border-ink',
                picked !== null && i === q.answer && 'border-[#15803d] bg-[#15803d]/10',
                picked === i && i !== q.answer && 'border-[#b91c1c] bg-[#b91c1c]/10',
                picked !== null && i !== q.answer && picked !== i && 'border-ink/10 text-ink/60'
              )}
            >
              {o}
              {picked !== null && i === q.answer && <Check className="h-4 w-4 text-[#15803d]" />}
              {picked === i && i !== q.answer && <X className="h-4 w-4 text-[#b91c1c]" />}
            </button>
          ))}
        </div>
        {picked !== null && (
          <div className="mt-5 border-t border-ink/10 pt-4 text-left text-sm">
            <p lang="ja">
              <b className="text-lg">{q.kanji.char}</b> — {q.kanji.mn} · 音 {q.kanji.on.join('・') || '—'} · 訓 {q.kanji.kun.join('・') || '—'}
            </p>
            <button
              type="button"
              onClick={() => {
                setIdx(i => i + 1);
                setPicked(null);
              }}
              className="mt-4 inline-flex items-center gap-2 bg-ink px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-paper"
            >
              Дараагийн <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
