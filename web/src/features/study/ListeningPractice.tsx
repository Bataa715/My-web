'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Eye, Headphones, PenLine, Volume2, X } from 'lucide-react';
import { CURRICULA, type CurriculumLang, type LessonLevel } from '@/features/language/curriculum';
import { cn } from '@/lib/utils';
import { diffWords, sentencesFor, similarity, type Sentence } from './sentences';
import { speak, useHasVoice } from './speech';
import { useStudy, useStudyTimer } from './useStudy';

type Mode = 'dictation' | 'meaning';

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const PASS = 0.9;

export default function ListeningPractice({ lang }: { lang: CurriculumLang }) {
  const study = useStudy(lang);
  useStudyTimer(study.addStudyTime);
  const hasVoice = useHasVoice(lang);
  const levels = CURRICULA[lang].levels;
  const [level, setLevel] = useState<LessonLevel>(levels[0].id);
  const [mode, setMode] = useState<Mode>('meaning');
  const [rate, setRate] = useState(0.9);
  const pool = useMemo(() => shuffle(sentencesFor(lang, level)), [lang, level]);
  const all = useMemo(() => sentencesFor(lang), [lang]);
  const [i, setI] = useState(0);
  const [stats, setStats] = useState({ done: 0, ok: 0 });

  useEffect(() => {
    setI(0);
    setStats({ done: 0, ok: 0 });
  }, [level, mode]);

  const s = pool[i % Math.max(1, pool.length)];
  const audioText = lang === 'japanese' ? s?.kana ?? s?.text : s?.text;
  const play = useCallback((r = rate) => audioText && speak(audioText, lang, r), [audioText, lang, rate]);

  // Auto-play each new sentence.
  useEffect(() => {
    if (!s || hasVoice === false) return;
    const t = window.setTimeout(() => play(), 350);
    return () => window.clearTimeout(t);
  }, [s, hasVoice, play]);

  const record = (ok: boolean, attempt: string) => {
    setStats(st => ({ done: st.done + 1, ok: st.ok + (ok ? 1 : 0) }));
    study.logAnswer(
      ok,
      ok ? undefined : { source: 'listening', topic: `Listening · ${s.topic}`, wrong: attempt, right: s.text }
    );
  };

  if (hasVoice === false) {
    return (
      <div className="mx-auto max-w-lg border border-[#b45309] bg-[#b45309]/5 p-6 text-sm">
        <p className="font-semibold">Энэ төхөөрөмжид {lang === 'english' ? 'англи' : 'япон'} дуу хоолой суугаагүй байна.</p>
        <p className="mt-2 text-[#111]/70">
          Сонсголын дасгал нь браузерын дуу хоолойг ашигладаг. Windows: Settings → Time &amp; Language → Speech → «Add voices»
          хэсгээс {lang === 'english' ? 'English (United States)' : '日本語 (Japanese)'}-г нэмнэ. Android / iPhone дээр ихэвчлэн суусан байдаг.
        </p>
      </div>
    );
  }
  if (!s) return <p className="text-center text-sm text-[#111]/55">Энэ түвшинд өгүүлбэр алга.</p>;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 border border-[#111] p-1">
          {([
            ['meaning', 'Утгыг ойлгох', Headphones],
            ['dictation', 'Сонсоод бичих', PenLine],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setMode(id)}
              aria-pressed={mode === id}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em]',
                mode === id ? 'bg-[#c41212] text-white' : 'text-[#111]/60 hover:text-[#111]'
              )}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
        <select
          value={level}
          onChange={e => setLevel(e.target.value as LessonLevel)}
          className="border border-[#111] bg-white px-2 py-1.5 text-sm"
          aria-label="Түвшин"
        >
          {levels.map(l => (
            <option key={l.id} value={l.id}>
              {l.label} ({l.scale})
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#111]/55">
        <span className="tabular-nums">
          {stats.ok} / {stats.done} зөв
        </span>
        <label className="flex items-center gap-2">
          Хурд
          <select value={rate} onChange={e => setRate(Number(e.target.value))} className="border border-[#111]/30 bg-white px-1 py-0.5 normal-case">
            <option value={0.7}>Удаан</option>
            <option value={0.9}>Хэвийн</option>
            <option value={1.1}>Хурдан</option>
          </select>
        </label>
      </div>

      {mode === 'meaning' ? (
        <MeaningItem key={s.id} s={s} all={all} lang={lang} onPlay={play} onDone={record} />
      ) : (
        <DictationItem key={s.id} s={s} lang={lang} onPlay={play} onDone={record} />
      )}

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => setI(n => n + 1)}
          className="inline-flex items-center gap-2 border border-[#111] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-[#111] hover:text-white"
        >
          Дараагийн <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
      <p className="mt-6 text-center text-xs text-[#111]/60">
        Дууг браузерын суурилагдсан дуу хоолой уншина. Эхлээд текст харахгүйгээр сонсож, хэрэгтэй бол удаашруулж дахин сонсоорой.
      </p>
    </div>
  );
}

function PlayButtons({ onPlay }: { onPlay: (rate?: number) => void }) {
  return (
    <div className="flex justify-center gap-2">
      <button
        type="button"
        onClick={() => onPlay()}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-[#c41212] text-white hover:bg-[#a50f0f]"
        aria-label="Сонсох"
      >
        <Volume2 className="h-7 w-7" />
      </button>
      <button
        type="button"
        onClick={() => onPlay(0.6)}
        className="self-end border border-[#111]/30 px-2 py-1 text-[10px] uppercase tracking-[0.14em] hover:border-[#111]"
      >
        Удаан
      </button>
    </div>
  );
}

function Reveal({ s, lang }: { s: Sentence; lang: CurriculumLang }) {
  return (
    <div className="mt-5 border-t border-dashed border-[#111]/20 pt-4 text-left">
      <p className="text-lg" lang={lang === 'japanese' ? 'ja' : 'en'}>
        {s.text}
      </p>
      {s.kana && s.kana !== s.text && <p className="text-sm text-[#111]/55" lang="ja">{s.kana}</p>}
      {s.romaji && <p className="text-xs text-[#111]/60">{s.romaji}</p>}
      <p className="mt-1 text-sm text-[#111]/70">→ {s.mn}</p>
    </div>
  );
}

function MeaningItem({
  s,
  all,
  lang,
  onPlay,
  onDone,
}: {
  s: Sentence;
  all: Sentence[];
  lang: CurriculumLang;
  onPlay: (rate?: number) => void;
  onDone: (ok: boolean, attempt: string) => void;
}) {
  const options = useMemo(() => {
    const others = shuffle(all.filter(x => x.mn !== s.mn)).slice(0, 3).map(x => x.mn);
    return shuffle([s.mn, ...others]);
  }, [s, all]);
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="border border-[#111] bg-white p-6 text-center">
      <PlayButtons onPlay={onPlay} />
      <p className="mt-4 text-xs text-[#111]/60">Сонссон өгүүлбэрийн утга аль нь вэ?</p>
      <div className="mt-4 grid gap-2 text-left">
        {options.map(o => (
          <button
            key={o}
            type="button"
            disabled={!!picked}
            onClick={() => {
              setPicked(o);
              onDone(o === s.mn, o);
            }}
            className={cn(
              'flex items-center justify-between border px-4 py-2.5 text-sm',
              !picked && 'border-[#111]/25 hover:border-[#111]',
              picked && o === s.mn && 'border-[#15803d] bg-[#15803d]/10',
              picked === o && o !== s.mn && 'border-[#b91c1c] bg-[#b91c1c]/10',
              picked && o !== s.mn && picked !== o && 'border-[#111]/10 text-[#111]/60'
            )}
          >
            {o}
            {picked && o === s.mn && <Check className="h-4 w-4 text-[#15803d]" />}
            {picked === o && o !== s.mn && <X className="h-4 w-4 text-[#b91c1c]" />}
          </button>
        ))}
      </div>
      {picked && <Reveal s={s} lang={lang} />}
    </div>
  );
}

function DictationItem({
  s,
  lang,
  onPlay,
  onDone,
}: {
  s: Sentence;
  lang: CurriculumLang;
  onPlay: (rate?: number) => void;
  onDone: (ok: boolean, attempt: string) => void;
}) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<null | { score: number }>(null);
  // Japanese learners may type kana, the original text, or (beginners) romaji.
  const targets = [s.text, s.kana, s.romaji].filter(Boolean) as string[];
  const best = (attempt: string) => Math.max(...targets.map(t => similarity(attempt, t)));

  const check = () => {
    if (!value.trim() || result) return;
    const score = best(value);
    setResult({ score });
    onDone(score >= PASS, value);
  };

  const ref = lang === 'japanese' && s.kana ? s.kana : s.text;
  const diff = result ? diffWords(ref, value, lang) : [];

  return (
    <div className="border border-[#111] bg-white p-6 text-center">
      <PlayButtons onPlay={onPlay} />
      <p className="mt-4 text-xs text-[#111]/60">
        Сонссоноо бич{lang === 'japanese' ? ' (хирагана/катакана' + (s.romaji ? ' эсвэл ромажи)' : ')') : ''}.
      </p>
      <form
        className="mt-4 flex gap-2"
        onSubmit={e => {
          e.preventDefault();
          check();
        }}
      >
        <input
          value={value}
          onChange={e => setValue(e.target.value)}
          disabled={!!result}
          lang={lang === 'japanese' ? 'ja' : 'en'}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="min-w-0 flex-1 border border-[#111]/30 px-3 py-2 text-base outline-none focus:border-[#111]"
        />
        <button type="submit" disabled={!!result || !value.trim()} className="bg-[#111] px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-white disabled:opacity-40">
          Шалгах
        </button>
      </form>
      {!result && (
        <button
          type="button"
          onClick={() => {
            setResult({ score: 0 });
            onDone(false, '(харсан)');
          }}
          className="mt-3 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#111]/60 hover:text-[#c41212]"
        >
          <Eye className="h-3.5 w-3.5" /> Хариу харах
        </button>
      )}
      {result && (
        <>
          <p className={cn('mt-4 text-sm', result.score >= PASS ? 'text-[#15803d]' : 'text-[#b91c1c]')}>
            {result.score >= PASS ? 'Зөв!' : 'Дутуу байна.'} Тохирол: {Math.round(result.score * 100)}%
          </p>
          {value && (
            <p className="mt-2 flex flex-wrap justify-center gap-x-1.5 text-base" lang={lang === 'japanese' ? 'ja' : 'en'}>
              {diff.map((d, k) => (
                <span key={k} className={d.ok ? 'text-[#15803d]' : 'text-[#b91c1c] underline decoration-dotted'}>
                  {d.token}
                </span>
              ))}
            </p>
          )}
          <Reveal s={s} lang={lang} />
        </>
      )}
    </div>
  );
}
