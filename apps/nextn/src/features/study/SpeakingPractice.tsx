'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Info, Loader2, Mic, Square, Volume2 } from 'lucide-react';
import { CURRICULA, type CurriculumLang, type LessonLevel } from '@/features/language/curriculum';
import { getSessionToken } from '@/supabase/client';
import { cn } from '@/lib/utils';
import { diffWords, sentencesFor, similarity } from './sentences';
import { speak, useDictation, useHasVoice } from './speech';
import { useWavRecorder } from './recorder';
import { useStudy, useStudyTimer } from './useStudy';

interface Scored {
  recognized: string;
  accuracy: number;
  fluency: number;
  completeness: number;
  pron: number;
  words: { word: string; accuracy: number; error: string }[];
}

interface Matched {
  recognized: string;
  match: number;
  tokens: { token: string; ok: boolean }[];
}

const ERROR_MN: Record<string, string> = {
  Mispronunciation: 'буруу дуудсан',
  Omission: 'орхисон',
  Insertion: 'илүү үг',
};

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export default function SpeakingPractice({ lang }: { lang: CurriculumLang }) {
  const study = useStudy(lang);
  useStudyTimer(study.addStudyTime);
  const hasVoice = useHasVoice(lang);
  const levels = CURRICULA[lang].levels;
  const [level, setLevel] = useState<LessonLevel>(levels[0].id);
  const pool = useMemo(() => shuffle(sentencesFor(lang, level).filter(s => s.text.length <= 90)), [lang, level]);
  const [i, setI] = useState(0);
  const s = pool[i % Math.max(1, pool.length)];

  const [configured, setConfigured] = useState<boolean | null>(null);
  useEffect(() => {
    fetch('/api/pronunciation')
      .then(r => r.json())
      .then(j => setConfigured(!!j.configured))
      .catch(() => setConfigured(false));
  }, []);

  const recorder = useWavRecorder();
  const [busy, setBusy] = useState(false);
  const [scored, setScored] = useState<Scored | null>(null);
  const [matched, setMatched] = useState<Matched | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playback, setPlayback] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    setScored(null);
    setMatched(null);
    setError(null);
    setPlayback(p => {
      if (p) URL.revokeObjectURL(p);
      return null;
    });
  }, [s?.id]);

  const reference = s ? s.text : '';

  /* Fallback: browser speech-to-text + text comparison (not a pronunciation score). */
  const dictation = useDictation(lang, text => {
    if (!s) return;
    const targets = [s.text, s.kana].filter(Boolean) as string[];
    const match = Math.max(...targets.map(t => similarity(text, t)));
    const tokens = diffWords(lang === 'japanese' && s.kana && !/[一-鿿]/.test(text) ? s.kana : s.text, text, lang);
    setMatched({ recognized: text, match: Math.round(match * 100), tokens });
    study.logAnswer(match >= 0.85, match >= 0.85 ? undefined : { source: 'speaking', topic: 'Pronunciation', wrong: text, right: s.text });
  });

  const recordScored = async () => {
    if (!s) return;
    setError(null);
    setScored(null);
    const blob = await recorder.start();
    if (!blob) return;
    setPlayback(p => {
      if (p) URL.revokeObjectURL(p);
      return URL.createObjectURL(blob);
    });
    setBusy(true);
    try {
      const res = await fetch(`/api/pronunciation?lang=${lang}&ref=${encodeURIComponent(reference)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'audio/wav', 'x-session-token': getSessionToken() ?? '' },
        body: blob,
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.error === 'not_configured') setConfigured(false);
        setError(json.message ?? 'Алдаа гарлаа.');
        return;
      }
      setScored(json);
      study.logAnswer(
        json.pron >= 75,
        json.pron >= 75 ? undefined : { source: 'speaking', topic: 'Pronunciation', wrong: json.recognized || '(тодорхойгүй)', right: s.text, note: `Оноо ${json.pron}` }
      );
    } catch {
      setError('Сервертэй холбогдож чадсангүй.');
    } finally {
      setBusy(false);
    }
  };

  if (!s) return <p className="text-center text-sm text-[#111]/55">Энэ түвшинд өгүүлбэр алга.</p>;

  const realMode = configured === true && recorder.supported;
  const fallbackAvailable = dictation.supported;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]',
            realMode ? 'bg-[#15803d] text-white' : 'bg-[#111]/10 text-[#111]/70'
          )}
        >
          {configured === null ? 'Шалгаж байна…' : realMode ? 'Дуудлагын оноо (Azure Speech)' : 'Текст тааруулах горим'}
        </span>
        <select
          value={level}
          onChange={e => {
            setLevel(e.target.value as LessonLevel);
            setI(0);
          }}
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

      {configured === false && (
        <div className="mb-5 flex gap-2 border border-[#111]/20 bg-white p-3 text-xs text-[#111]/70">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309]" />
          <p>
            Жинхэнэ дуудлагын оноо (авиа бүрийн нарийвчлал, урсгал) идэвхгүй байна — серверт <code>AZURE_SPEECH_KEY</code>,{' '}
            <code>AZURE_SPEECH_REGION</code> тохируулна уу. Одоогоор браузер таны яриаг текст болгож, жишээ өгүүлбэртэй
            хэр <b>тохирч</b> байгааг л харуулна. Энэ нь дуудлагын оноо биш.
          </p>
        </div>
      )}

      <div className="border border-[#111] bg-white p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#111]/60">Чангаар унш</p>
        <p className="mt-2 text-2xl leading-snug" lang={lang === 'japanese' ? 'ja' : 'en'}>
          {s.text}
        </p>
        {s.kana && s.kana !== s.text && <p className="mt-1 text-sm text-[#111]/55" lang="ja">{s.kana}</p>}
        {s.romaji && <p className="text-xs text-[#111]/60">{s.romaji}</p>}
        <p className="mt-2 text-sm text-[#111]/65">→ {s.mn}</p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {hasVoice !== false && (
            <button
              type="button"
              onClick={() => speak(lang === 'japanese' ? s.kana ?? s.text : s.text, lang, 0.85)}
              className="inline-flex items-center gap-2 border border-[#111] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#111] hover:text-white"
            >
              <Volume2 className="h-4 w-4" /> Жишээ сонсох
            </button>
          )}

          {realMode ? (
            <button
              type="button"
              onClick={recorder.recording ? recorder.stop : recordScored}
              disabled={busy}
              className={cn(
                'inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white',
                recorder.recording ? 'bg-[#111]' : 'bg-[#c41212] hover:bg-[#a50f0f]'
              )}
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : recorder.recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {busy ? 'Үнэлж байна…' : recorder.recording ? 'Зогсоох' : 'Бичлэг эхлүүлэх'}
            </button>
          ) : fallbackAvailable ? (
            <button
              type="button"
              onClick={dictation.listening ? dictation.stop : dictation.start}
              className={cn(
                'inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white',
                dictation.listening ? 'bg-[#111]' : 'bg-[#c41212] hover:bg-[#a50f0f]'
              )}
            >
              {dictation.listening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {dictation.listening ? 'Зогсоох' : 'Ярих'}
            </button>
          ) : (
            <span className="text-xs text-[#b91c1c]">Энэ браузер микрофоноор яриа танихыг дэмжихгүй (Chrome / Edge ашиглана уу).</span>
          )}

          {recorder.recording && (
            <span className="h-2 w-24 bg-[#111]/10" aria-hidden>
              <span className="block h-full bg-[#c41212] transition-all" style={{ width: `${Math.min(100, recorder.level * 200)}%` }} />
            </span>
          )}
          {dictation.listening && <span className="text-xs text-[#111]/55">{dictation.interim || 'Сонсож байна…'}</span>}
        </div>
        {(recorder.error || dictation.error || error) && (
          <p className="mt-3 text-sm text-[#b91c1c]" role="alert">
            {recorder.error || dictation.error || error}
          </p>
        )}
      </div>

      {scored && (
        <div className="mt-5 border border-[#111] bg-white p-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ['Нийт', scored.pron],
              ['Нарийвчлал', scored.accuracy],
              ['Урсгал', scored.fluency],
              ['Бүрэн байдал', scored.completeness],
            ].map(([label, v]) => (
              <div key={label as string}>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#111]/60">{label}</p>
                <p className={cn('text-3xl tabular-nums', scoreColor(v as number))}>{v}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#111]/60">Үг тус бүр</p>
          <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-lg" lang={lang === 'japanese' ? 'ja' : 'en'}>
            {scored.words.map((w, k) => (
              <span
                key={k}
                title={`${w.accuracy}${ERROR_MN[w.error] ? ` · ${ERROR_MN[w.error]}` : ''}`}
                className={cn(scoreColor(w.accuracy), w.error === 'Omission' && 'line-through', w.error !== 'None' && 'underline decoration-dotted')}
              >
                {w.word}
              </span>
            ))}
          </p>
          <p className="mt-2 text-xs text-[#111]/60">
            Ногоон ≥ 80 · улбар шар 60–79 · улаан &lt; 60. Үг дээр хулганаа аваачвал оноо, алдааны төрөл харагдана.
          </p>
          {scored.recognized && <p className="mt-3 text-sm text-[#111]/60">Танигдсан: “{scored.recognized}”</p>}
          {playback && <audio ref={audioRef} src={playback} controls className="mt-4 h-9 w-full" />}
        </div>
      )}

      {matched && (
        <div className="mt-5 border border-[#111] bg-white p-6">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#111]/60">Текстийн тохирол (дуудлагын оноо биш)</p>
          <p className={cn('text-3xl tabular-nums', scoreColor(matched.match))}>{matched.match}%</p>
          <p className="mt-3 flex flex-wrap gap-x-2 text-lg" lang={lang === 'japanese' ? 'ja' : 'en'}>
            {matched.tokens.map((t, k) => (
              <span key={k} className={t.ok ? 'text-[#15803d]' : 'text-[#b91c1c] underline decoration-dotted'}>
                {t.token}
              </span>
            ))}
          </p>
          <p className="mt-3 text-sm text-[#111]/60">Танигдсан: “{matched.recognized}”</p>
          <p className="mt-2 text-xs text-[#111]/60">
            Улаанаар тэмдэглэгдсэн хэсгийг браузер таниагүй — ихэвчлэн тэр үгийг тод бус эсвэл өөрөөр дуудсаны шинж.
          </p>
        </div>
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
    </div>
  );
}

function scoreColor(v: number) {
  return v >= 80 ? 'text-[#15803d]' : v >= 60 ? 'text-[#b45309]' : 'text-[#b91c1c]';
}
