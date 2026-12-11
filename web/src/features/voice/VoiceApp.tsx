'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Download, Keyboard, Loader2, Music2, Pause, Play, Sparkles, Wand2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LiveVoice, padFormants, perform, PRESETS, renderOffline, type Performance, type PerformOptions, type SungNote } from './engine';
import { VOWELS, textToSyllables } from './phonetics';
import { autoSong, parseSong, SONG_BY_ID, SONGS, splitLyrics, withName, type Mood, type Song } from './songs';
import { encodeWav } from './wav';

type Tab = 'songs' | 'mine' | 'play';

const MOODS: { id: Mood; label: string }[] = [
  { id: 'festive', label: 'Баяр' },
  { id: 'bright', label: 'Гэгээлэг' },
  { id: 'tender', label: 'Зөөлөн' },
];

const DEFAULT_OWN = 'Шинэ жилийн мэнд хүргэе\nАз жаргал хүсье\nХамтдаа инээмсэглэе\nШинэ он ирлээ';

// =====================================================================================

export default function VoiceApp() {
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>('songs');
  const [songId, setSongId] = useState(() => (params.get('song') && SONG_BY_ID.has(params.get('song')!) ? params.get('song')! : SONGS[0].id));
  const [presetId, setPresetId] = useState('female');
  const [tempo, setTempo] = useState(1);
  const [transpose, setTranspose] = useState(0);
  const [vibrato, setVibrato] = useState(1);
  const [choir, setChoir] = useState(true);
  const [accomp, setAccomp] = useState(true);
  const [bells, setBells] = useState(true);
  const [reverb, setReverb] = useState(true);
  const [name, setName] = useState('Бо-лд');
  const [own, setOwn] = useState(DEFAULT_OWN);
  const [mood, setMood] = useState<Mood>('festive');

  const [playing, setPlaying] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [current, setCurrent] = useState<SungNote | null>(null);
  const [progress, setProgress] = useState(0);

  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const perfRef = useRef<Performance | null>(null);
  const startRef = useRef(0);
  const rafRef = useRef(0);

  const preset = PRESETS.find(p => p.id === presetId)!;

  // ------------------------------------------------------------ what to sing

  const piece = useMemo(() => {
    if (tab === 'mine') {
      const lines = own
        .split('\n')
        .map(l => textToSyllables(l))
        .filter(l => l.length);
      if (!lines.length) return null;
      const s = autoSong(lines, mood);
      const song: Song = { id: 'own', title: 'Миний дуу', subtitle: '', lang: 'mn', ...s, bells: mood === 'festive' };
      return { song, parsed: parseSong(song), lines: lines.map(l => l.length) };
    }
    const base = SONG_BY_ID.get(songId)!;
    const song = base.lyrics.includes('{name}') ? { ...base, lyrics: withName(base.lyrics, name) } : base;
    const lines = song.lyrics
      .split('\n')
      .map(l => splitLyrics(l).filter(s => s !== '_').length)
      .filter(Boolean);
    return { song, parsed: parseSong(song), lines };
  }, [tab, own, mood, songId, name]);

  const opts: PerformOptions = useMemo(
    () => ({ preset, tempo, transpose, vibrato, choir, accompaniment: accomp, bells: bells && !!piece?.song.bells, reverb }),
    [preset, tempo, transpose, vibrato, choir, accomp, bells, reverb, piece]
  );

  // ------------------------------------------------------------ audio

  const ensureCtx = useCallback(async () => {
    if (!ctxRef.current) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx({ latencyHint: 'interactive' });
      const an = ctx.createAnalyser();
      an.fftSize = 2048;
      an.smoothingTimeConstant = 0.75;
      an.connect(ctx.destination);
      ctxRef.current = ctx;
      analyserRef.current = an;
    }
    if (ctxRef.current.state === 'suspended') await ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const stop = useCallback(() => {
    perfRef.current?.stop();
    perfRef.current = null;
    cancelAnimationFrame(rafRef.current);
    setPlaying(false);
    setCurrent(null);
    setProgress(0);
  }, []);

  useEffect(() => () => stop(), [stop]);
  // stop when the song or its settings change mid-way
  useEffect(() => {
    if (perfRef.current) stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [piece, opts]);

  const play = async () => {
    if (!piece || piece.parsed.errors.length) return;
    if (playing) return stop();
    const ctx = await ensureCtx();
    const at = ctx.currentTime + 0.12;
    const perf = perform(ctx, analyserRef.current!, piece.parsed, { bpm: piece.song.bpm, meter: piece.song.meter }, opts, at);
    perfRef.current = perf;
    startRef.current = at;
    setPlaying(true);
    const tl = perf.timeline;
    let lastIdx = -2;
    const tick = () => {
      const t = ctx.currentTime;
      const rel = t - at;
      if (rel > perf.duration + 0.3) {
        stop();
        return;
      }
      setProgress(Math.max(0, rel / perf.duration));
      let idx = -1;
      for (let i = 0; i < tl.length; i++) {
        if (tl[i].t0 - 0.02 <= t && t < tl[i].t1) {
          idx = i;
          break;
        }
      }
      if (idx !== lastIdx) {
        lastIdx = idx;
        setCurrent(idx >= 0 ? tl[idx] : null);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const download = async () => {
    if (!piece || piece.parsed.errors.length) return;
    setRendering(true);
    try {
      const buf = await renderOffline(piece.parsed, { bpm: piece.song.bpm, meter: piece.song.meter }, opts);
      const wav = encodeWav([buf.getChannelData(0), buf.getChannelData(1)], buf.sampleRate);
      const url = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${piece.song.title.replace(/[^\p{L}\p{N} -]/gu, '')}.wav`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } finally {
      setRendering(false);
    }
  };

  // ------------------------------------------------------------ render

  return (
    <div className="min-h-screen bg-[radial-gradient(1200px_600px_at_50%_-10%,#22305e_0%,#0b1020_55%,#070a14_100%)] text-[#eef1ff]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
        <Link href="/#tools" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white/60 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Хэрэгслүүд
        </Link>
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#f5c451]/80">formant · web audio</span>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-8">
        <div className="mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#f5c451]">шинэ жилийн дуучин</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.6rem,7vw,4.6rem)] font-semibold italic leading-[0.95]">Дуулдаг синтезатор</h1>
          <p className="mt-3 max-w-xl text-sm text-white/60">
            Үг бичээд, эсвэл дуу сонгоод «Дуулуулах». Хоолойг дууны хөвч ба амны хөндийн резонансаар загварчилж бүтээнэ (формант синтез). Бүтэн дуу, найрал хоолой, хөгжимтэй; WAV болгон татаж болно.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          {/* ---------------- stage */}
          <section className="lg:sticky lg:top-6 lg:self-start">
            <Stage analyser={analyserRef} current={current} playing={playing} preset={presetId} />
            {piece && (
              <Karaoke parsed={piece.parsed} lines={piece.lines} current={current} title={piece.song.title} subtitle={piece.song.subtitle} />
            )}
            <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-[#f5c451] transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
            </div>
            {piece && piece.parsed.errors.length > 0 && (
              <p className="mt-3 text-sm text-[#ff8a8a]">{piece.parsed.errors[0]}</p>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                onClick={() => void play()}
                disabled={!piece || piece.parsed.errors.length > 0 || tab === 'play'}
                className="inline-flex h-14 min-w-44 items-center justify-center gap-2 rounded-full bg-[#f5c451] px-7 text-sm font-black uppercase tracking-[0.12em] text-[#0b1020] shadow-[0_10px_40px_-10px_#f5c451] transition hover:brightness-110 disabled:opacity-40"
              >
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                {playing ? 'Зогсоох' : 'Дуулуулах'}
              </button>
              <button
                onClick={() => void download()}
                disabled={!piece || rendering || piece.parsed.errors.length > 0 || tab === 'play'}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-xs font-bold uppercase tracking-[0.12em] text-white/80 transition hover:border-white/60 disabled:opacity-40"
              >
                {rendering ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                WAV татах
              </button>
            </div>
          </section>

          {/* ---------------- controls */}
          <section>
            <div className="mb-5 flex gap-1.5 rounded-full bg-white/5 p-1">
              {(
                [
                  ['songs', Music2, 'Дуунууд'],
                  ['mine', Wand2, 'Өөрийн үг'],
                  ['play', Keyboard, 'Тоглох'],
                ] as const
              ).map(([id, Icon, label]) => (
                <button
                  key={id}
                  onClick={() => {
                    stop();
                    setTab(id);
                  }}
                  className={cn('flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition', tab === id ? 'bg-white text-[#0b1020]' : 'text-white/70 hover:text-white')}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>

            {tab === 'songs' && (
              <div className="grid gap-2 sm:grid-cols-2">
                {SONGS.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setSongId(s.id)}
                    className={cn(
                      'rounded-2xl border p-4 text-left transition',
                      songId === s.id ? 'border-[#f5c451] bg-[#f5c451]/10' : 'border-white/10 bg-white/[0.03] hover:border-white/30'
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm font-extrabold">
                      <span className={cn('rounded px-1.5 py-0.5 text-[9px] font-black tracking-wider', s.lang === 'mn' ? 'bg-[#e63946] text-white' : 'bg-[#4cc9f0] text-[#0b1020]')}>{s.lang === 'mn' ? 'МН' : 'EN'}</span> {s.title}
                    </span>
                    <span className="mt-1 block text-[11px] text-white/50">{s.subtitle}</span>
                  </button>
                ))}
                {SONG_BY_ID.get(songId)?.lyrics.includes('{name}') && (
                  <label className="sm:col-span-2">
                    <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Хэний төрсөн өдөр? (2 үе, жишээ «Бо-лд»)</span>
                    <input value={name} maxLength={24} onChange={e => setName(e.target.value)} className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-[#f5c451]" />
                  </label>
                )}
              </div>
            )}

            {tab === 'mine' && (
              <div className="space-y-4">
                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Үг — мөр бүр нэг хэллэг</span>
                  <textarea
                    value={own}
                    maxLength={600}
                    onChange={e => setOwn(e.target.value)}
                    className="min-h-40 w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm leading-relaxed outline-none focus:border-[#f5c451]"
                  />
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Аялгуу</span>
                  {MOODS.map(m => (
                    <Chip key={m.id} on={mood === m.id} onClick={() => setMood(m.id)}>
                      {m.label}
                    </Chip>
                  ))}
                </div>
                <p className="text-xs text-white/50">
                  <Sparkles className="mr-1 inline h-3.5 w-3.5 text-[#f5c451]" />
                  Үгийг тань үеээр хувааж, аялгуу зохиож, аккорд тавина. Ижил үг үргэлж ижил аялгуутай. Монгол, англи хоёулаа болно.
                  {piece && ` · ${piece.parsed.notes.filter(n => n.midi !== null).length} нот`}
                </p>
              </div>
            )}

            {tab === 'play' && <PlayPanel ensureCtx={ensureCtx} analyser={analyserRef} presetId={presetId} />}

            <div className="mt-8 space-y-5 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Хоолой</p>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map(p => (
                    <Chip key={p.id} on={presetId === p.id} onClick={() => setPresetId(p.id)}>
                      {p.label}
                    </Chip>
                  ))}
                </div>
              </div>
              {tab !== 'play' && (
                <>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Slider label="Хурд" value={tempo} min={0.6} max={1.4} step={0.05} show={`${Math.round(tempo * 100)}%`} onChange={setTempo} />
                    <Slider label="Өндөр" value={transpose} min={-7} max={7} step={1} show={transpose > 0 ? `+${transpose}` : String(transpose)} onChange={setTranspose} />
                    <Slider label="Чичиргээ" value={vibrato} min={0} max={1.5} step={0.1} show={`${Math.round(vibrato * 100)}%`} onChange={setVibrato} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Chip on={choir} onClick={() => setChoir(!choir)}>
                      Найрал хоолой
                    </Chip>
                    <Chip on={accomp} onClick={() => setAccomp(!accomp)}>
                      Хөгжим
                    </Chip>
                    <Chip on={bells} onClick={() => setBells(!bells)}>
                      Хонх
                    </Chip>
                    <Chip on={reverb} onClick={() => setReverb(!reverb)}>
                      Цуурай
                    </Chip>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

// =====================================================================================

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={cn('rounded-full border px-3.5 py-1.5 text-xs font-bold transition', on ? 'border-[#f5c451] bg-[#f5c451] text-[#0b1020]' : 'border-white/15 text-white/75 hover:border-white/40')}
    >
      {children}
    </button>
  );
}

function Slider({ label, value, min, max, step, show, onChange }: { label: string; value: number; min: number; max: number; step: number; show: string; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
        {label} <span className="tabular-nums text-white/80">{show}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} className="w-full accent-[#f5c451]" />
    </label>
  );
}

// =====================================================================================
// Stage: a singing face + spectrum

function Stage({ analyser, current, playing, preset }: { analyser: React.RefObject<AnalyserNode | null>; current: SungNote | null; playing: boolean; preset: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const c = canvas.current;
      const an = analyser.current;
      if (c && an) {
        const ctx = c.getContext('2d')!;
        const w = (c.width = c.clientWidth * 2);
        const h = (c.height = c.clientHeight * 2);
        const data = new Uint8Array(an.frequencyBinCount);
        an.getByteFrequencyData(data);
        ctx.clearRect(0, 0, w, h);
        const bars = 64;
        const bw = w / bars;
        for (let i = 0; i < bars; i++) {
          // log-ish frequency axis up to ~6 kHz
          const bin = Math.floor(Math.pow(i / bars, 1.8) * data.length * 0.28) + 1;
          const v = data[bin] / 255;
          const bh = v * h * 0.9;
          const g = ctx.createLinearGradient(0, h, 0, h - bh);
          g.addColorStop(0, 'rgba(245,196,81,0.05)');
          g.addColorStop(1, 'rgba(245,196,81,0.55)');
          ctx.fillStyle = g;
          ctx.fillRect(i * bw + 2, h - bh, bw - 4, bh);
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [analyser]);

  const v = current ? VOWELS[current.vowel] : null;
  const open = v ? 0.25 + v.open * 0.75 : 0.08;
  const round = v ? v.round : 0;
  const mouthW = 64 - round * 30;
  const mouthH = 6 + open * 34;
  const robot = preset === 'robot';

  return (
    <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[#0d1430]/80 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)]">
      <canvas ref={canvas} aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 w-full" />
      <div className="relative flex aspect-[16/10] items-center justify-center">
        <svg viewBox="0 0 240 200" className="h-[78%] drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]" aria-hidden>
          {/* hat */}
          <path d="M70 70 Q120 -6 176 54 L180 78 Q120 62 66 82 Z" fill="#d7263d" />
          <circle cx="182" cy="52" r="11" fill="#fff" />
          <rect x="58" y="70" width="128" height="20" rx="10" fill="#f4f1ea" />
          {/* face */}
          <ellipse cx="120" cy="122" rx="62" ry="60" fill={robot ? '#9aa7c7' : '#ffd9b8'} />
          <ellipse cx="86" cy="138" rx="11" ry="7" fill="#ff9e9e" opacity="0.5" />
          <ellipse cx="154" cy="138" rx="11" ry="7" fill="#ff9e9e" opacity="0.5" />
          {/* eyes: closed happy arcs while singing */}
          {playing ? (
            <>
              <path d="M88 112 q10 -10 20 0" stroke="#2b2140" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M132 112 q10 -10 20 0" stroke="#2b2140" strokeWidth="4" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="98" cy="112" r="6" fill="#2b2140" />
              <circle cx="142" cy="112" r="6" fill="#2b2140" />
            </>
          )}
          {/* mouth follows the sung vowel */}
          <ellipse
            cx="120"
            cy="152"
            rx={mouthW / 2}
            ry={mouthH / 2}
            fill="#5a1a2b"
            style={{ transition: 'rx 90ms ease, ry 90ms ease' }}
          />
          {mouthH > 18 && <ellipse cx="120" cy={152 + mouthH / 4} rx={mouthW / 4} ry={mouthH / 6} fill="#ff6f86" style={{ transition: 'all 90ms ease' }} />}
        </svg>
        {current && (
          <span key={current.t0} className="pointer-events-none absolute right-[14%] top-[18%] animate-[floatNote_1.2s_ease-out_forwards] text-3xl text-[#f5c451]">
            ♪
          </span>
        )}
      </div>
      <style>{`@keyframes floatNote{from{transform:translateY(10px);opacity:0}30%{opacity:1}to{transform:translate(18px,-50px) rotate(18deg);opacity:0}}`}</style>
    </div>
  );
}

// =====================================================================================
// Karaoke lyrics

function Karaoke({ parsed, lines, current, title, subtitle }: { parsed: ReturnType<typeof parseSong>; lines: number[]; current: SungNote | null; title: string; subtitle: string }) {
  // syllable index → line
  const ranges = useMemo(() => {
    const out: [number, number][] = [];
    let s = 0;
    for (const n of lines) {
      out.push([s, s + n]);
      s += n;
    }
    return out;
  }, [lines]);
  const at = current?.sylIndex ?? -1;
  const lineIdx = Math.max(0, ranges.findIndex(([a, b]) => at >= a && at < b));
  const shown = ranges.slice(lineIdx, lineIdx + 2);

  return (
    <div className="mt-5 min-h-28 rounded-3xl border border-white/10 bg-white/[0.03] px-5 py-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">
        {title} {subtitle && <span className="normal-case tracking-normal text-white/30">· {subtitle}</span>}
      </p>
      {shown.map(([a, b], k) => (
        <p key={a} className={cn('mt-2 text-lg font-bold leading-snug transition-opacity', k === 0 ? 'opacity-100' : 'opacity-35')}>
          {parsed.syllables.slice(a, b).map((s, i) => {
            const idx = a + i;
            return (
              <span key={idx} className={cn('transition-colors', idx < at ? 'text-[#f5c451]' : idx === at ? 'text-white drop-shadow-[0_0_12px_#f5c451]' : 'text-white/60')}>
                {s}
                {i < b - a - 1 && parsed.wordEnds[idx] !== false ? ' ' : ''}
              </span>
            );
          })}
        </p>
      ))}
    </div>
  );
}

// =====================================================================================
// Play: vowel pad + keyboard

const KEYS = 'awsedftgyhujkolp;';
const BASE = 60; // C4

function PlayPanel({ ensureCtx, analyser, presetId }: { ensureCtx: () => Promise<AudioContext>; analyser: React.RefObject<AnalyserNode | null>; presetId: string }) {
  const voice = useRef<LiveVoice | null>(null);
  const [pad, setPad] = useState({ x: 0.2, y: 0.9 });
  const [down, setDown] = useState<number[]>([]);
  const [octave, setOctave] = useState(0);

  const getVoice = useCallback(async () => {
    const ctx = await ensureCtx();
    if (!voice.current) voice.current = new LiveVoice(ctx, analyser.current!, PRESETS.find(p => p.id === presetId)!);
    return voice.current;
  }, [ensureCtx, analyser, presetId]);

  // new voice when the preset changes
  useEffect(() => {
    voice.current?.dispose();
    voice.current = null;
  }, [presetId]);
  useEffect(() => () => voice.current?.dispose(), []);

  const on = useCallback(
    async (m: number) => {
      const v = await getVoice();
      v.setVowel(padFormants(pad.x, pad.y));
      v.noteOn(m);
      setDown(d => [...new Set([...d, m])]);
    },
    [getVoice, pad]
  );
  const off = useCallback((m: number) => {
    voice.current?.noteOff(m);
    setDown(d => d.filter(x => x !== m));
  }, []);

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.repeat || (e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      const i = KEYS.indexOf(e.key.toLowerCase());
      if (i >= 0) void on(BASE + octave * 12 + i);
      if (e.key === 'z') setOctave(o => Math.max(-1, o - 1));
      if (e.key === 'x') setOctave(o => Math.min(1, o + 1));
    };
    const ku = (e: KeyboardEvent) => {
      const i = KEYS.indexOf(e.key.toLowerCase());
      if (i >= 0) off(BASE + octave * 12 + i);
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, [on, off, octave]);

  const movePad = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons === 0 && e.type === 'pointermove') return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setPad({ x, y });
    voice.current?.setVowel(padFormants(x, y));
  };

  const white = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
  const black: Record<number, number> = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5, 13: 7, 15: 8 };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-[1fr_auto] gap-4">
        <div
          onPointerDown={movePad}
          onPointerMove={movePad}
          className="relative aspect-square touch-none select-none rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_30%_20%,#2b3c7a,#121a3a)]"
          aria-label="Эгшгийн самбар"
        >
          {(
            [
              ['и', 'left-3 top-2'],
              ['у', 'right-3 top-2'],
              ['а', 'left-3 bottom-2'],
              ['о', 'right-3 bottom-2'],
            ] as const
          ).map(([l, pos]) => (
            <span key={l} className={cn('absolute text-2xl font-black text-white/30', pos)}>
              {l}
            </span>
          ))}
          <span className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f5c451] shadow-[0_0_24px_#f5c451]" style={{ left: `${pad.x * 100}%`, top: `${pad.y * 100}%` }} />
        </div>
        <div className="flex w-24 flex-col gap-2">
          {(['t', 'k', 's', 'sh', 'p', 'ch'] as const).map(c => (
            <button key={c} onPointerDown={async () => (await getVoice()).say(c)} className="flex-1 rounded-xl border border-white/15 text-sm font-black uppercase text-white/80 active:bg-white/10">
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-32 select-none">
        {white.map((s, i) => {
          const m = BASE + octave * 12 + s;
          return (
            <button
              key={s}
              onPointerDown={() => void on(m)}
              onPointerUp={() => off(m)}
              onPointerLeave={() => down.includes(m) && off(m)}
              className={cn('absolute bottom-0 top-0 rounded-b-lg border border-black/30', down.includes(m) ? 'bg-[#f5c451]' : 'bg-white')}
              style={{ left: `${(i / white.length) * 100}%`, width: `${100 / white.length}%` }}
              aria-label={`нот ${m}`}
            />
          );
        })}
        {Object.entries(black).map(([s, after]) => {
          const m = BASE + octave * 12 + Number(s);
          return (
            <button
              key={s}
              onPointerDown={() => void on(m)}
              onPointerUp={() => off(m)}
              onPointerLeave={() => down.includes(m) && off(m)}
              className={cn('absolute top-0 z-10 h-[60%] rounded-b-md', down.includes(m) ? 'bg-[#f5c451]' : 'bg-[#141a2e]')}
              style={{ left: `${((after + 1) / white.length) * 100 - 100 / white.length / 3}%`, width: `${(100 / white.length) * 0.66}%` }}
              aria-label={`нот ${m}`}
            />
          );
        })}
      </div>
      <p className="text-xs text-white/50">
        Гар: <kbd>A W S E D F T G Y H U J K</kbd> — нот, <kbd>Z</kbd>/<kbd>X</kbd> — октав ({octave >= 0 ? `+${octave}` : octave}). Самбар дээр чирж эгшгийг (и, у, а, о) өөрчил; баруун талын товч — гийгүүлэгч.
      </p>
    </div>
  );
}
