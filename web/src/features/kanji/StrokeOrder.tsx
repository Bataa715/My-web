'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Hash, Loader2, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { loadStrokes, type StrokeData } from './stroke-order';

const STROKE_MS = 550;

/** Animated stroke order for one kanji, with step controls and a step grid. */
export default function StrokeOrder({ char }: { char: string }) {
  const [data, setData] = useState<StrokeData | null | 'loading'>('loading');
  /** strokes fully drawn; when playing, the next one animates */
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [numbers, setNumbers] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let alive = true;
    setData('loading');
    setPlaying(false);
    loadStrokes(char).then(d => {
      if (!alive) return;
      setData(d);
      setShown(d ? d.strokes.length : 0);
    });
    return () => {
      alive = false;
    };
  }, [char]);

  useEffect(() => {
    if (!playing || data === 'loading' || !data) return;
    if (shown >= data.strokes.length) {
      setPlaying(false);
      return;
    }
    timer.current = setTimeout(() => setShown(s => s + 1), STROKE_MS + 120);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [playing, shown, data]);

  if (data === 'loading') {
    return <div className="flex h-40 items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-brand" aria-label="Ачаалж байна" /></div>;
  }
  if (!data) return <p className="text-xs text-ink/50">Зурлагын дарааллыг ачаалж чадсангүй (интернэт шаардлагатай).</p>;

  const total = data.strokes.length;
  const play = () => {
    setShown(0);
    setPlaying(true);
  };

  return (
    <div>
      <div className="flex items-start gap-4">
        <svg viewBox="0 0 109 109" className="h-40 w-40 shrink-0 border border-ink/15 bg-paper" role="img" aria-label={`${char} — ${total} зурлага`}>
          {/* practice grid */}
          <path d="M54.5 0V109M0 54.5H109" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="3 3" />
          {/* faint full character underneath */}
          {data.strokes.map((d, i) => (
            <path key={`g${i}`} d={d} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {data.strokes.slice(0, Math.min(total, shown + (playing ? 1 : 0))).map((d, i) => {
            const animating = playing && i === shown;
            return (
              <path
                key={`s${i}-${animating ? 'a' : 'd'}`}
                d={d}
                fill="none"
                stroke={i === shown - 1 && !playing ? 'var(--brand)' : 'currentColor'}
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                style={animating ? { strokeDasharray: 1, strokeDashoffset: 1, animation: `kanji-draw ${STROKE_MS}ms ease-in-out forwards` } : undefined}
              />
            );
          })}
          {numbers &&
            data.numbers.slice(0, Math.max(shown, playing ? shown + 1 : shown)).map((n, i) => (
              <text key={i} x={n.x} y={n.y} fontSize="8" fill="var(--brand)" fontFamily="ui-sans-serif, system-ui">{i + 1}</text>
            ))}
        </svg>
        <div className="flex flex-col gap-1.5 text-xs">
          <button type="button" onClick={play} className="inline-flex items-center gap-1.5 border border-ink px-3 py-1.5 hover:bg-ink hover:text-paper">
            <Play className="h-3.5 w-3.5" /> Дүрслэх
          </button>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => { setPlaying(false); setShown(s => Math.max(0, s - 1)); }} className="border border-ink/25 p-1.5 hover:border-ink" aria-label="Өмнөх зурлага"><ChevronLeft className="h-3.5 w-3.5" /></button>
            <span className="w-12 text-center tabular-nums text-ink/60">{shown}/{total}</span>
            <button type="button" onClick={() => { setPlaying(false); setShown(s => Math.min(total, s + 1)); }} className="border border-ink/25 p-1.5 hover:border-ink" aria-label="Дараагийн зурлага"><ChevronRight className="h-3.5 w-3.5" /></button>
          </div>
          <button type="button" onClick={() => setNumbers(v => !v)} aria-pressed={numbers} className={cn('inline-flex items-center gap-1.5 px-1 py-1', numbers ? 'text-brand' : 'text-ink/55')}>
            <Hash className="h-3.5 w-3.5" /> Дугаар
          </button>
        </div>
      </div>
      {/* every step, for copying by hand */}
      <ol className="mt-3 flex flex-wrap gap-1" aria-label="Алхам алхмаар">
        {data.strokes.map((_, step) => (
          <li key={step}>
            <svg viewBox="0 0 109 109" className="h-10 w-10 border border-ink/10 bg-paper" aria-hidden>
              {data.strokes.slice(0, step + 1).map((d, i) => (
                <path key={i} d={d} fill="none" stroke={i === step ? 'var(--brand)' : 'currentColor'} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              ))}
            </svg>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-[10px] text-ink/40">
        Зурлагын өгөгдөл: <a href="https://kanjivg.tagaini.net" target="_blank" rel="noopener noreferrer" className="underline">KanjiVG</a> (CC BY-SA 3.0)
      </p>
    </div>
  );
}
