'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Keyboard, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { useSyncedState } from '@/hooks/use-synced-state';
import { WORDS, type MLWord } from '@/features/language/data/mylingo-words';
import { speak } from '@/features/study/speech';
import { markStudiedToday } from '@/features/pwa/reminders';
import { dayKey } from '@/features/study/dates';
import { cn } from '@/lib/utils';
import { recordActivity } from '@/features/progress/recorder';


type Level = MLWord['level'] | 'ALL';
const DURATIONS = [30, 60, 120] as const;

interface Run { day: string; wpm: number; acc: number; secs: number }
interface TypingState { best: number; runs: Run[]; /** expected character → how often it was mistyped */ missed?: Record<string, number> }

function buildText(level: Level, n = 14) {
  const pool = WORDS.filter(w => level === 'ALL' || w.level === level);
  const picks = [...pool].sort(() => Math.random() - 0.5).slice(0, n);
  return { text: picks.map(w => w.example).join(' '), words: picks };
}

export default function TypingPage() {
  const [store, setStore] = useSyncedState<TypingState>('typing', { best: 0, runs: [] });
  const [level, setLevel] = useState<Level>('A2');
  const [secs, setSecs] = useState<(typeof DURATIONS)[number]>(60);
  const [{ text, words }, setSource] = useState(() => buildText('A2'));
  const [typed, setTyped] = useState('');
  const [startAt, setStartAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [errors, setErrors] = useState(0);
  const [keys, setKeys] = useState(0);
  const [finished, setFinished] = useState(false);
  const [runMissed, setRunMissed] = useState<Record<string, number>>({});
  const [customOpen, setCustomOpen] = useState(false);
  const [customText, setCustomText] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  const reset = useCallback((lv: Level = level, custom?: string) => {
    setSource(custom ? { text: custom, words: [] } : buildText(lv));
    setTyped(''); setStartAt(null); setErrors(0); setKeys(0); setFinished(false); setRunMissed({});
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [level]);

  // Timer
  useEffect(() => {
    if (startAt === null || finished) return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [startAt, finished]);

  const elapsed = startAt ? Math.min(secs, (now - startAt) / 1000) : 0;
  const remaining = Math.max(0, Math.ceil(secs - elapsed));

  let correctChars = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === text[i]) correctChars++;
  const minutes = Math.max(elapsed, 3) / 60;
  const wpm = Math.round(correctChars / 5 / minutes);
  const acc = keys > 0 ? Math.round(((keys - errors) / keys) * 100) : 100;

  const finish = useCallback(() => {
    if (finished) return;
    setFinished(true);
    const run: Run = { day: dayKey(), wpm, acc: Math.min(100, acc), secs: Math.round(elapsed) };
    setStore(prev => {
      const missed = { ...(prev.missed ?? {}) };
      for (const [ch, n] of Object.entries(runMissed)) missed[ch] = (missed[ch] ?? 0) + n;
      return { best: Math.max(prev.best, run.wpm), runs: [...prev.runs, run].slice(-60), missed };
    });
    recordActivity('typing.run', String(Date.now()), { amount: run.wpm });
    markStudiedToday();
  }, [finished, wpm, acc, elapsed, setStore, runMissed]);

  useEffect(() => {
    if (startAt && !finished && (elapsed >= secs || typed.length >= text.length)) finish();
  }, [elapsed, secs, typed.length, text.length, startAt, finished, finish]);

  useEffect(() => {
    caretRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [typed.length]);

  const onChange = (v: string) => {
    if (finished) return;
    if (!startAt) { setStartAt(Date.now()); setNow(Date.now()); }
    if (v.length > typed.length) {
      const i = v.length - 1;
      setKeys(k => k + 1);
      if (v[i] !== text[i]) {
        setErrors(e => e + 1);
        const expected = text[i] === ' ' ? '␣' : text[i];
        setRunMissed(m => ({ ...m, [expected]: (m[expected] ?? 0) + 1 }));
      }
    }
    setTyped(v.slice(0, text.length));
  };

  const recent = store.runs.slice(-20);
  const weakKeys = Object.entries(store.missed ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const runWeak = Object.entries(runMissed).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const practiceWeak = () => {
    const letters = weakKeys.map(([ch]) => ch).filter(ch => /\p{L}/u.test(ch));
    if (!letters.length) return;
    // Words from the lesson pool that contain the most-missed letters
    const pool = WORDS.map(w => w.example).filter(ex => letters.some(l => ex.toLowerCase().includes(l.toLowerCase())));
    const text = [...pool].sort(() => Math.random() - 0.5).slice(0, 10).join(' ');
    if (text) reset(level, text);
  };
  const maxWpm = Math.max(40, ...recent.map(r => r.wpm));
  const isRecord = finished && wpm > 0 && wpm >= store.best;

  // Which word sentence is being typed (for the "listen" button)
  const currentWord = useMemo(() => {
    let pos = 0;
    for (const w of words) {
      pos += w.example.length + 1;
      if (typed.length < pos) return w;
    }
    return words[words.length - 1];
  }, [typed.length, words]);

  return (
    <ToolPageShell
      title="Шивэлт"
      description="Англи өгүүлбэрүүдийг хурдан, алдаагүй шив. Хурд (WPM) ба нарийвчлал хадгалагдана."
      breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Шивэлт' }]}
    >
      <div className="flex flex-wrap items-center justify-center gap-6 border-y border-ink py-3 text-[11px] font-semibold uppercase tracking-[0.16em]">
        <div className="flex gap-1">
          {(['A1', 'A2', 'B1', 'B2', 'C1', 'ALL'] as Level[]).map(l => (
            <button key={l} onClick={() => { setLevel(l); reset(l); }}
              className={cn('px-2 py-1', level === l ? 'bg-ink text-paper' : 'text-ink/60 hover:text-brand')}>
              {l === 'ALL' ? 'Бүгд' : l}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          {DURATIONS.map(d => (
            <button key={d} onClick={() => { setSecs(d); reset(); }}
              className={cn('px-2 py-1 tabular-nums', secs === d ? 'bg-brand text-white' : 'text-ink/60 hover:text-brand')}>
              {d}s
            </button>
          ))}
        </div>
        <span className="flex items-center gap-1 text-ink/60"><Trophy className="h-3.5 w-3.5 text-brand" /> {store.best} WPM</span>
        <button onClick={() => setCustomOpen(o => !o)} className={cn('px-2 py-1', customOpen ? 'bg-ink text-paper' : 'text-ink/60 hover:text-brand')}>Өөрийн текст</button>
      </div>

      {customOpen && (
        <form
          onSubmit={e => {
            e.preventDefault();
            const t = customText.replace(/\s+/g, ' ').trim().slice(0, 2000);
            if (t) {
              reset(level, t);
              setCustomOpen(false);
            }
          }}
          className="mt-4 flex flex-col gap-2 border border-ink/20 p-3"
        >
          <textarea value={customText} onChange={e => setCustomText(e.target.value)} rows={3} placeholder="Дасгал хийх текстээ энд буулгана уу (англи, монгол, код…)" aria-label="Өөрийн текст" className="w-full resize-y border border-ink/20 bg-surface px-3 py-2 text-sm outline-none focus:border-ink" />
          <button type="submit" disabled={!customText.trim()} className="self-start bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white disabled:opacity-40">Энэ текстээр эхлэх</button>
        </form>
      )}

      <div className="mt-8 grid grid-cols-3 text-center">
        {[
          ['Хугацаа', `${remaining}s`],
          ['WPM', String(startAt ? wpm : 0)],
          ['Нарийвчлал', `${Math.min(100, acc)}%`],
        ].map(([k, v]) => (
          <div key={k}>
            <p className="text-3xl font-medium tabular-nums">{v}</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-ink/60">{k}</p>
          </div>
        ))}
      </div>

      <div
        className="relative mt-8 cursor-text border border-ink/20 bg-surface/40 p-6"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="max-h-48 overflow-hidden font-mono text-lg leading-relaxed sm:text-xl" aria-hidden>
          {[...text].map((ch, i) => {
            const t = typed[i];
            const state = t === undefined ? 'todo' : t === ch ? 'ok' : 'bad';
            return (
              <span
                key={i}
                ref={i === typed.length ? caretRef : undefined}
                className={cn(
                  state === 'ok' && 'text-ink',
                  state === 'bad' && 'bg-brand/15 text-brand',
                  state === 'todo' && 'text-ink/35',
                  i === typed.length && !finished && 'border-l-2 border-brand animate-pulse'
                )}
              >
                {ch}
              </span>
            );
          })}
        </div>
        <textarea
          ref={inputRef}
          value={typed}
          onChange={e => onChange(e.target.value)}
          onPaste={e => e.preventDefault()}
          autoFocus
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Энд шивнэ үү"
          className="absolute inset-0 h-full w-full resize-none opacity-0"
        />
        {!startAt && (
          <p className="pointer-events-none mt-4 flex items-center gap-2 text-xs text-ink/50">
            <Keyboard className="h-4 w-4" /> Шивж эхлэхэд хугацаа явна.
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        {currentWord && (
          <button onClick={() => speak(currentWord.example, 'english')} className="flex items-center gap-2 text-ink/60 hover:text-brand">
            <Volume2 className="h-4 w-4" />
            <span className="font-medium text-ink">{currentWord.word}</span> — {currentWord.mn}
          </button>
        )}
        <button onClick={() => reset()} className="flex items-center gap-2 border border-ink px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] hover:border-brand hover:text-brand">
          <RotateCcw className="h-4 w-4" /> Шинээр
        </button>
      </div>

      {finished && (
        <motion.div
          initial={{ opacity: 0, y: 16, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
          className="mt-8 border-t-2 border-brand pt-6 text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">
            {isRecord ? 'Шинэ рекорд!' : 'Дууслаа'}
          </p>
          <p className="mt-2 text-5xl font-medium tabular-nums">{wpm} <span className="text-lg text-ink/50">WPM</span></p>
          <p className="mt-1 text-sm text-ink/60">{Math.min(100, acc)}% нарийвчлал · {errors} алдаа</p>
          {runWeak.length > 0 && (
            <p className="mt-2 text-xs text-ink/60">
              Энэ удаа алдсан: {runWeak.map(([ch, n]) => <span key={ch} className="mx-0.5 inline-block border border-ink/20 px-1.5 font-mono">{ch}×{n}</span>)}
            </p>
          )}
        </motion.div>
      )}

      {weakKeys.length > 0 && (
        <section className="mt-12">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/60">Хамгийн их алддаг тэмдэгт</h2>
            <button onClick={practiceWeak} className="text-xs text-brand hover:underline">Эдгээр үсгээр дасгал хийх →</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {weakKeys.map(([ch, n]) => (
              <span key={ch} className="flex items-baseline gap-1.5 border border-ink/20 px-3 py-2">
                <span className="font-mono text-lg">{ch}</span>
                <span className="text-[11px] tabular-nums text-ink/55">{n}</span>
              </span>
            ))}
          </div>
        </section>
      )}

      {recent.length > 1 && (
        <section className="mt-12">
          <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/60">Сүүлийн {recent.length} оролдлого</h2>
          <div className="flex h-24 items-end gap-1">
            {recent.map((r, i) => (
              <div key={i} className="flex-1" title={`${r.day}: ${r.wpm} WPM, ${r.acc}%`}>
                <div className={cn('w-full', r.wpm === store.best ? 'bg-brand' : 'bg-ink/60')} style={{ height: `${(r.wpm / maxWpm) * 96}px` }} />
              </div>
            ))}
          </div>
        </section>
      )}
    </ToolPageShell>
  );
}
