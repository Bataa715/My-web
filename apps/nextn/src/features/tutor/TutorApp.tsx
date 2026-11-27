'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AlertTriangle,
  Check,
  Languages,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  PenLine,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  X,
  HelpCircle,
} from 'lucide-react';
import type { CurriculumLang } from '@/features/language/curriculum';
import { cn } from '@/lib/utils';
import { useStudy, useStudyTimer, weakTopics, type StudyApi } from '@/features/study/useStudy';
import { speak, useDictation, useHasVoice } from '@/features/study/speech';
import { callTutor, memoryFrom, sameAnswer, TutorCallError } from './client';
import { DRILL_TOPICS, SCENARIOS, levelsFor } from './scenarios';
import type { ChatTurn, Correction, Drill, DrillQuestion, TutorMessage, TutorMode } from './types';

type Tab = TutorMode;

const TABS: { id: Tab; label: string; icon: typeof PenLine; hint: string }[] = [
  { id: 'correct', label: 'Засуулах', icon: PenLine, hint: 'Өгүүлбэрээ бич — алдааг засаж, дүрмийг нь Монголоор тайлбарлана.' },
  { id: 'chat', label: 'Ярилцах', icon: MessageCircle, hint: 'Бодит нөхцөл байдалд дүрд тоглон ярилц. Микрофоноор ч ярьж болно.' },
  { id: 'drill', label: 'Дасгал', icon: Sparkles, hint: 'Сонгосон сэдвээр таны түвшинд тохирсон шинэ дасгал үүсгэнэ.' },
  { id: 'ask', label: 'Асуух', icon: HelpCircle, hint: 'Дүрэм, үгийн утга, ялгааг Монголоор асуу.' },
];

const btn =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors disabled:opacity-40';
const btnPrimary = `${btn} bg-[#c41212] text-white hover:bg-[#a50f0f]`;
const btnGhost = `${btn} border border-[#111] hover:bg-[#111] hover:text-white`;

/* ───────────────────────── Shell ───────────────────────── */

export default function TutorApp({ lang }: { lang: CurriculumLang }) {
  const params = useSearchParams();
  const askPreset = params.get('ask') ?? '';
  const study = useStudy(lang);
  useStudyTimer(study.addStudyTime);

  const [tab, setTab] = useState<Tab>(askPreset ? 'ask' : ((params.get('mode') as Tab) || 'correct'));
  const levels = levelsFor(lang);
  const [level, setLevel] = useState<string>(lang === 'english' ? 'A2' : 'N5');
  const levelTouched = useRef(false);
  useEffect(() => {
    const p = study.data.placement?.level;
    if (!levelTouched.current && p && levels.includes(p)) setLevel(p);
  }, [study.data.placement?.level, levels]);

  const [notConfigured, setNotConfigured] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div role="tablist" aria-label="Горим" className="flex flex-wrap gap-1 border border-[#111] p-1">
          {TABS.map(t => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors',
                tab === t.id ? 'bg-[#c41212] text-white' : 'text-[#111]/60 hover:text-[#111]'
              )}
            >
              <t.icon className="h-3.5 w-3.5" aria-hidden />
              {t.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#111]/55">
          Түвшин
          <select
            value={level}
            onChange={e => {
              levelTouched.current = true;
              setLevel(e.target.value);
            }}
            className="border border-[#111] bg-white px-2 py-1.5 text-sm text-[#111]"
          >
            {levels.map(l => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
      </div>

      <p className="mb-6 border-l-2 border-[#c41212] pl-4 text-sm text-[#111]/65">
        {TABS.find(t => t.id === tab)!.hint}
      </p>

      {notConfigured && (
        <div className="mb-6 flex gap-3 border border-[#b45309] bg-[#b45309]/5 p-4 text-sm" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309]" aria-hidden />
          <div>
            <p className="font-semibold">AI багш одоогоор идэвхгүй байна</p>
            <p className="mt-1 text-[#111]/70">{notConfigured}</p>
            <p className="mt-1 text-[#111]/55">
              Vercel → Project → Settings → Environment Variables хэсэгт <code>ANTHROPIC_API_KEY</code> нэмээд
              дахин deploy хийнэ үү. Давталт, хичээл, тест зэрэг бусад хэсэг AI-гүйгээр бүрэн ажиллана.
            </p>
          </div>
        </div>
      )}

      {tab === 'correct' && <CorrectPanel lang={lang} level={level} study={study} onNotConfigured={setNotConfigured} />}
      {tab === 'chat' && <ChatPanel lang={lang} level={level} study={study} onNotConfigured={setNotConfigured} />}
      {tab === 'drill' && (
        <DrillPanel lang={lang} level={level} study={study} initialTopic={params.get('topic') ?? ''} onNotConfigured={setNotConfigured} />
      )}
      {tab === 'ask' && (
        <AskPanel lang={lang} level={level} study={study} preset={askPreset} onNotConfigured={setNotConfigured} />
      )}
    </div>
  );
}

interface PanelProps {
  lang: CurriculumLang;
  level: string;
  study: StudyApi;
  onNotConfigured: (msg: string | null) => void;
}

/** Shared request runner with loading / error state. */
function useTutorCall(onNotConfigured: PanelProps['onNotConfigured']) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = useCallback(
    async <T,>(fn: () => Promise<T>): Promise<T | null> => {
      setBusy(true);
      setError(null);
      try {
        const out = await fn();
        onNotConfigured(null);
        return out;
      } catch (e) {
        if (e instanceof TutorCallError && e.code === 'not_configured') onNotConfigured(e.message);
        else setError(e instanceof Error ? e.message : 'Алдаа гарлаа.');
        return null;
      } finally {
        setBusy(false);
      }
    },
    [onNotConfigured]
  );
  return { busy, error, run };
}

function ErrorLine({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p className="mt-3 text-sm text-[#b91c1c]" role="alert">
      {error}
    </p>
  );
}

/* ───────────── Mic + speak helpers ───────────── */

function MicButton({ lang, onText }: { lang: CurriculumLang; onText: (t: string) => void }) {
  const d = useDictation(lang, onText);
  if (!d.supported) return null;
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={d.listening ? d.stop : d.start}
        className={cn(
          'flex h-10 w-10 items-center justify-center border transition-colors',
          d.listening ? 'animate-pulse border-[#c41212] bg-[#c41212] text-white' : 'border-[#111] hover:bg-[#111] hover:text-white'
        )}
        aria-label={d.listening ? 'Бичлэг зогсоох' : 'Микрофоноор ярих'}
        title={d.listening ? 'Зогсоох' : `Микрофоноор ярих (${lang === 'english' ? 'англиар' : 'японоор'})`}
      >
        {d.listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
      </button>
      {d.listening && <span className="text-xs text-[#111]/55">{d.interim || 'Сонсож байна…'}</span>}
      {d.error && <span className="text-xs text-[#b91c1c]">{d.error}</span>}
    </div>
  );
}

function SpeakButton({ text, lang }: { text: string; lang: CurriculumLang }) {
  const has = useHasVoice(lang);
  if (has === false) return null;
  return (
    <button
      type="button"
      onClick={() => speak(text, lang)}
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center text-[#111]/60 hover:text-[#c41212]"
      aria-label="Сонсох"
      title="Сонсох"
    >
      <Volume2 className="h-4 w-4" />
    </button>
  );
}

function SpeechNote() {
  return (
    <p className="mt-2 text-[11px] text-[#111]/60">
      Микрофон нь таны яриаг зөвхөн текст болгоно (Chrome / Edge / Safari). Дуудлагыг оноогоор үнэлэхгүй —
      танигдсан текст нь таны хэлсэнтэй таарч байгаа эсэхийг өөрөө шалгаарай.
    </p>
  );
}

/* ───────────────────────── Correct ───────────────────────── */

function CorrectPanel({ lang, level, study, onNotConfigured }: PanelProps) {
  const [text, setText] = useState('');
  const [result, setResult] = useState<Correction | null>(null);
  const { busy, error, run } = useTutorCall(onNotConfigured);

  const submit = async () => {
    const input = text.trim();
    if (!input) return;
    const res = await run(() =>
      callTutor({ lang, mode: 'correct', level, messages: [{ role: 'user', content: input }], memory: memoryFrom(study.data) })
    );
    if (res?.mode === 'correct') {
      setResult(res.data);
      const ok = res.data.verdict === 'correct';
      study.logAnswer(
        ok,
        ok ? undefined : { source: 'tutor', topic: res.data.topic, wrong: res.data.original, right: res.data.corrected, note: res.data.rule_mn }
      );
    }
  };

  return (
    <div>
      <div className="border border-[#111] bg-white p-4">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit();
          }}
          rows={3}
          lang={lang === 'japanese' ? 'ja' : 'en'}
          placeholder={lang === 'english' ? 'Жишээ: I am go to work yesterday.' : '例: わたしは がっこうに べんきょうします。'}
          className="w-full resize-y bg-transparent text-base outline-none placeholder:text-[#111]/60"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <MicButton lang={lang} onText={t => setText(prev => (prev ? `${prev} ${t}` : t))} />
          <button type="button" onClick={submit} disabled={busy || !text.trim()} className={btnPrimary}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Шалгах
          </button>
        </div>
      </div>
      <SpeechNote />
      <ErrorLine error={error} />
      {result && <CorrectionCard c={result} lang={lang} />}
    </div>
  );
}

const VERDICT = {
  correct: { label: 'Зөв', cls: 'bg-[#15803d]' },
  minor: { label: 'Бага зэргийн засвар', cls: 'bg-[#b45309]' },
  incorrect: { label: 'Алдаатай', cls: 'bg-[#b91c1c]' },
};

function CorrectionCard({ c, lang }: { c: Correction; lang: CurriculumLang }) {
  return (
    <article className="mt-6 border border-[#111] bg-white">
      <header className="flex items-center justify-between border-b border-[#111]/10 px-5 py-3">
        <span className={cn('px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white', VERDICT[c.verdict].cls)}>
          {VERDICT[c.verdict].label}
        </span>
        <span className="text-[10px] uppercase tracking-[0.18em] text-[#111]/60">{c.topic}</span>
      </header>
      <div className="space-y-5 p-5">
        {c.verdict !== 'correct' && (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b91c1c]">Таны бичсэн</p>
            <p className="mt-1 text-[#111]/60 line-through decoration-[#b91c1c]/60">{c.original}</p>
          </div>
        )}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#15803d]">
            {c.verdict === 'correct' ? 'Өгүүлбэр' : 'Зөв хувилбар'}
          </p>
          <div className="mt-1 flex items-start gap-2">
            <p className="text-lg" lang={lang === 'japanese' ? 'ja' : 'en'}>
              {c.corrected}
            </p>
            <SpeakButton text={c.reading || c.corrected} lang={lang} />
          </div>
          {c.reading && <p className="text-sm text-[#111]/55">{c.reading}</p>}
          {c.romaji && <p className="text-xs text-[#111]/60">{c.romaji}</p>}
          {c.translation_mn && <p className="mt-1 text-sm text-[#111]/70">→ {c.translation_mn}</p>}
        </div>
        <div className="border-l-2 border-[#c41212] pl-4">
          <p className="text-sm leading-relaxed">{c.explanation_mn}</p>
          {c.rule_mn && (
            <p className="mt-2 text-sm leading-relaxed text-[#111]/70">
              <b>Дүрэм:</b> {c.rule_mn}
            </p>
          )}
        </div>
        {c.alternatives.length > 0 && (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#111]/60">Өөр байгалийн хэлбэрүүд</p>
            <ul className="mt-2 space-y-1.5">
              {c.alternatives.map((a, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <SpeakButton text={a.text} lang={lang} />
                  <span>
                    <span lang={lang === 'japanese' ? 'ja' : 'en'}>{a.text}</span>
                    {a.note_mn && <span className="ml-2 text-xs text-[#111]/60">— {a.note_mn}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {c.practice.length > 0 && <PracticeList items={c.practice} lang={lang} />}
      </div>
    </article>
  );
}

function PracticeList({ items, lang }: { items: Correction['practice']; lang: CurriculumLang }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c41212]">Төстэй дасгал</p>
      <ol className="mt-2 space-y-3">
        {items.map((p, i) => (
          <PracticeItem key={i} n={i + 1} item={p} lang={lang} />
        ))}
      </ol>
    </div>
  );
}

function PracticeItem({ n, item, lang }: { n: number; item: Correction['practice'][number]; lang: CurriculumLang }) {
  const [value, setValue] = useState('');
  const [state, setState] = useState<'idle' | 'right' | 'wrong' | 'shown'>('idle');
  return (
    <li className="border border-[#111]/15 p-3">
      <p className="text-sm">
        <span className="mr-2 tabular-nums text-[#111]/60">{n}.</span>
        {item.question}
      </p>
      {item.hint_mn && <p className="mt-1 text-xs text-[#111]/60">Зөвлөмж: {item.hint_mn}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          value={value}
          onChange={e => {
            setValue(e.target.value);
            if (state !== 'shown') setState('idle');
          }}
          onKeyDown={e => e.key === 'Enter' && setState(sameAnswer(value, item.answer) ? 'right' : 'wrong')}
          lang={lang === 'japanese' ? 'ja' : 'en'}
          className="min-w-0 flex-1 border border-[#111]/30 px-2 py-1.5 text-sm outline-none focus:border-[#111]"
          placeholder="Хариулт"
        />
        <button type="button" className={btnGhost} onClick={() => setState(sameAnswer(value, item.answer) ? 'right' : 'wrong')}>
          Шалгах
        </button>
        <button type="button" className="text-[11px] uppercase tracking-[0.14em] text-[#111]/60 hover:text-[#c41212]" onClick={() => setState('shown')}>
          Хариу
        </button>
      </div>
      {state === 'right' && <p className="mt-2 text-sm text-[#15803d]">Зөв!</p>}
      {state === 'wrong' && (
        <p className="mt-2 text-sm text-[#b91c1c]">
          Тохирсонгүй. Дахин оролд, эсвэл «Хариу»-г дар. (Өөр зөв хувилбар байж болно.)
        </p>
      )}
      {state === 'shown' && <p className="mt-2 text-sm text-[#111]/75">Хариу: {item.answer}</p>}
    </li>
  );
}

/* ───────────────────────── Chat ───────────────────────── */

interface ChatItem {
  role: 'user' | 'assistant';
  text: string;
  turn?: ChatTurn;
}

function ChatPanel({ lang, level, study, onNotConfigured }: PanelProps) {
  const scenarios = SCENARIOS[lang];
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const scenario = scenarios.find(s => s.id === scenarioId)!;
  const storeKey = `tutor-chat:${lang}:${scenarioId}`;
  const [items, setItems] = useState<ChatItem[]>([]);
  const [input, setInput] = useState('');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const { busy, error, run } = useTutorCall(onNotConfigured);
  const endRef = useRef<HTMLDivElement>(null);

  // Restore this scenario's conversation (kept for the browser session).
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storeKey);
      setItems(saved ? JSON.parse(saved) : [{ role: 'assistant', text: scenario.opener }]);
    } catch {
      setItems([{ role: 'assistant', text: scenario.opener }]);
    }
  }, [storeKey, scenario.opener]);

  useEffect(() => {
    try {
      if (items.length) sessionStorage.setItem(storeKey, JSON.stringify(items));
    } catch {
      /* ignore */
    }
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [items, storeKey]);

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || busy) return;
    const next: ChatItem[] = [...items, { role: 'user', text }];
    setItems(next);
    setInput('');
    // The API needs the conversation to start with a user turn.
    const messages: TutorMessage[] = [
      { role: 'user', content: '(Start the role-play.)' },
      ...next.slice(-16).map(m => ({ role: m.role, content: m.text })),
    ];
    if (messages[1]?.role === 'user') messages.shift();
    const res = await run(() =>
      callTutor({ lang, mode: 'chat', level, topic: scenarioId, messages, memory: memoryFrom(study.data) })
    );
    if (res?.mode === 'chat') {
      const turn = res.data;
      setItems(cur => {
        const copy = [...cur];
        // attach feedback to the learner's message
        const lastUser = copy.length - 1;
        if (copy[lastUser]?.role === 'user') copy[lastUser] = { ...copy[lastUser], turn };
        return [...copy, { role: 'assistant', text: turn.reply, turn }];
      });
      study.logAnswer(
        !turn.feedback,
        turn.feedback ? { source: 'chat', topic: turn.feedback.topic, wrong: text, right: turn.feedback.corrected } : undefined
      );
      if (autoSpeak) speak(turn.reading || turn.reply, lang);
    } else {
      setItems(cur => cur.slice(0, -1));
      setInput(text);
    }
  };

  const reset = () => {
    try {
      sessionStorage.removeItem(storeKey);
    } catch {
      /* ignore */
    }
    setItems([{ role: 'assistant', text: scenario.opener }]);
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {scenarios.map(s => (
          <button
            key={s.id}
            type="button"
            onClick={() => setScenarioId(s.id)}
            className={cn(
              'border px-3 py-1.5 text-xs transition-colors',
              s.id === scenarioId ? 'border-[#c41212] bg-[#c41212] text-white' : 'border-[#111]/25 hover:border-[#111]'
            )}
          >
            {s.title}
          </button>
        ))}
      </div>

      <div className="border border-[#111] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-[#111]/10 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-[#111]/60">
          <span>{scenario.title}</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <label className="flex cursor-pointer items-center gap-1.5">
              <input type="checkbox" checked={autoSpeak} onChange={e => setAutoSpeak(e.target.checked)} className="accent-[#c41212]" />
              Автоматаар унших
            </label>
            <button type="button" onClick={reset} className="inline-flex items-center gap-1 hover:text-[#c41212]">
              <RotateCcw className="h-3 w-3" /> Шинээр
            </button>
          </span>
        </div>

        <div className="max-h-[55vh] min-h-[280px] space-y-4 overflow-y-auto p-4">
          {items.map((m, i) =>
            m.role === 'assistant' ? (
              <AssistantBubble key={i} item={m} lang={lang} />
            ) : (
              <div key={i} className="flex flex-col items-end">
                <p className="max-w-[85%] bg-[#111] px-3 py-2 text-sm text-white" lang={lang === 'japanese' ? 'ja' : 'en'}>
                  {m.text}
                </p>
                {m.turn?.feedback && (
                  <div className="mt-1.5 max-w-[85%] border-l-2 border-[#b45309] bg-[#b45309]/5 px-3 py-2 text-xs">
                    <p>
                      <b>Илүү зөв:</b> <span lang={lang === 'japanese' ? 'ja' : 'en'}>{m.turn.feedback.corrected}</span>
                    </p>
                    <p className="mt-1 text-[#111]/70">{m.turn.feedback.explanation_mn}</p>
                  </div>
                )}
              </div>
            )
          )}
          {busy && (
            <p className="flex items-center gap-2 text-xs text-[#111]/60">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Бичиж байна…
            </p>
          )}
          <div ref={endRef} />
        </div>

        <form
          className="flex items-center gap-2 border-t border-[#111]/10 p-3"
          onSubmit={e => {
            e.preventDefault();
            send();
          }}
        >
          <MicButton lang={lang} onText={t => send(t)} />
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            lang={lang === 'japanese' ? 'ja' : 'en'}
            placeholder={lang === 'english' ? 'Type your reply…' : 'へんじを かいてください…'}
            className="min-w-0 flex-1 border border-[#111]/25 px-3 py-2 text-sm outline-none focus:border-[#111]"
          />
          <button type="submit" disabled={busy || !input.trim()} className={btnPrimary} aria-label="Илгээх">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
      <SpeechNote />
      <ErrorLine error={error} />
    </div>
  );
}

function AssistantBubble({ item, lang }: { item: ChatItem; lang: CurriculumLang }) {
  const [showMn, setShowMn] = useState(false);
  const t = item.turn;
  return (
    <div className="flex flex-col items-start">
      <div className="max-w-[85%] border border-[#111]/15 bg-[#f3f1ee] px-3 py-2">
        <div className="flex items-start gap-1">
          <p className="text-sm" lang={lang === 'japanese' ? 'ja' : 'en'}>
            {item.text}
          </p>
          <SpeakButton text={t?.reading || item.text} lang={lang} />
        </div>
        {t?.reading && t.reading !== item.text && <p className="text-xs text-[#111]/60">{t.reading}</p>}
        {t?.romaji && <p className="text-[11px] text-[#111]/60">{t.romaji}</p>}
        {showMn && t?.reply_mn && <p className="mt-1 border-t border-[#111]/10 pt-1 text-xs text-[#111]/70">{t.reply_mn}</p>}
      </div>
      {t?.reply_mn && (
        <button
          type="button"
          onClick={() => setShowMn(v => !v)}
          className="mt-1 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-[#111]/60 hover:text-[#c41212]"
        >
          <Languages className="h-3 w-3" /> {showMn ? 'Орчуулга нуух' : 'Орчуулга'}
        </button>
      )}
    </div>
  );
}

/* ───────────────────────── Drill ───────────────────────── */

function DrillPanel({ lang, level, study, initialTopic, onNotConfigured }: PanelProps & { initialTopic: string }) {
  const weak = useMemo(() => weakTopics(study.data, 4).map(t => t.topic), [study.data]);
  const topics = useMemo(() => [...new Set([...weak, ...DRILL_TOPICS[lang]])], [weak, lang]);
  const [topic, setTopic] = useState(topics[0]);
  const [custom, setCustom] = useState(initialTopic);
  const [drill, setDrill] = useState<Drill | null>(null);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const { busy, error, run } = useTutorCall(onNotConfigured);

  const generate = async () => {
    const t = custom.trim() || topic;
    const res = await run(() =>
      callTutor({
        lang,
        mode: 'drill',
        level,
        topic: t,
        messages: [{ role: 'user', content: `Make the practice set about: ${t}` }],
        memory: memoryFrom(study.data),
      })
    );
    if (res?.mode === 'drill') {
      setDrill(res.data);
      setAnswers({});
    }
  };

  const onResult = (i: number, ok: boolean, q: DrillQuestion, given: string) => {
    setAnswers(a => ({ ...a, [i]: ok }));
    const right = q.type === 'mc' ? q.options[q.answer] : q.answer;
    study.logAnswer(ok, ok ? undefined : { source: 'drill', topic: custom.trim() || topic, wrong: given, right, note: q.prompt });
  };

  const done = drill ? Object.keys(answers).length : 0;
  const correct = Object.values(answers).filter(Boolean).length;

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 border border-[#111] bg-white p-4">
        <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-[11px] uppercase tracking-[0.16em] text-[#111]/55">
          Сэдэв
          <select value={topic} onChange={e => setTopic(e.target.value)} className="border border-[#111]/30 bg-white px-2 py-2 text-sm normal-case tracking-normal text-[#111]">
            {weak.length > 0 && (
              <optgroup label="Таны сул талууд">
                {weak.map(t => (
                  <option key={`w-${t}`} value={t}>
                    {t}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Сэдвүүд">
              {DRILL_TOPICS[lang].map(t => (
                <option key={t}>{t}</option>
              ))}
            </optgroup>
          </select>
        </label>
        <label className="flex min-w-[200px] flex-1 flex-col gap-1 text-[11px] uppercase tracking-[0.16em] text-[#111]/55">
          Эсвэл өөрөө бич
          <input
            value={custom}
            onChange={e => setCustom(e.target.value)}
            placeholder={lang === 'english' ? 'жишээ: phrasal verbs with "get"' : 'жишээ: ～たい хэлбэр'}
            className="border border-[#111]/30 px-2 py-2 text-sm normal-case tracking-normal text-[#111] outline-none focus:border-[#111]"
          />
        </label>
        <button type="button" onClick={generate} disabled={busy} className={btnPrimary}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Үүсгэх
        </button>
      </div>
      <ErrorLine error={error} />

      {drill && (
        <div className="mt-6">
          <div className="mb-3 flex items-baseline justify-between">
            <h3 className="text-lg">{drill.title}</h3>
            <span className="text-xs tabular-nums text-[#111]/55">
              {correct} / {done} зөв · нийт {drill.questions.length}
            </span>
          </div>
          <ol className="space-y-4">
            {drill.questions.map((q, i) => (
              <DrillItem key={`${drill.title}-${i}`} n={i + 1} q={q} lang={lang} onResult={(ok, given) => onResult(i, ok, q, given)} />
            ))}
          </ol>
          {done === drill.questions.length && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 bg-[#111] p-5 text-white">
              <p className="text-xl tabular-nums">
                {correct} / {drill.questions.length}
                <span className="ml-2 text-sm text-white/60">
                  {correct === drill.questions.length ? 'Төгс!' : correct / drill.questions.length >= 0.7 ? 'Сайн байна' : 'Энэ сэдвийг дахин давт'}
                </span>
              </p>
              <button type="button" onClick={generate} className={`${btn} border border-white/40 hover:bg-white hover:text-[#111]`}>
                <RotateCcw className="h-3.5 w-3.5" /> Шинэ дасгал
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DrillItem({
  n,
  q,
  lang,
  onResult,
}: {
  n: number;
  q: DrillQuestion;
  lang: CurriculumLang;
  onResult: (ok: boolean, given: string) => void;
}) {
  const [result, setResult] = useState<null | { ok: boolean; given: string }>(null);
  const [value, setValue] = useState('');
  const [picked, setPicked] = useState<number[]>([]);
  const jlang = lang === 'japanese' ? 'ja' : 'en';

  const finish = (ok: boolean, given: string) => {
    if (result) return;
    setResult({ ok, given });
    onResult(ok, given);
  };

  const orderJoin = (idx: number[]) =>
    q.type === 'order' ? idx.map(i => q.tokens[i]).join(lang === 'japanese' ? '' : ' ') : '';

  return (
    <li className="border border-[#111] bg-white p-4">
      <p className="mb-3 text-sm" lang={jlang}>
        <span className="mr-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#c41212]">
          {n} · {q.type === 'mc' ? 'Сонгох' : q.type === 'fill' ? 'Нөхөх' : 'Дараалал'}
        </span>
        {q.prompt}
      </p>

      {q.type === 'mc' && (
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options.map((o, oi) => (
            <button
              key={oi}
              type="button"
              disabled={!!result}
              onClick={() => finish(oi === q.answer, o)}
              lang={jlang}
              className={cn(
                'border px-3 py-2 text-left text-sm transition-colors',
                !result && 'border-[#111]/30 hover:border-[#111]',
                result && oi === q.answer && 'border-[#15803d] bg-[#15803d]/10',
                result && !result.ok && result.given === o && 'border-[#b91c1c] bg-[#b91c1c]/10',
                result && oi !== q.answer && result.given !== o && 'border-[#111]/10 text-[#111]/60'
              )}
            >
              {o}
            </button>
          ))}
        </div>
      )}

      {q.type === 'fill' && (
        <form
          className="flex gap-2"
          onSubmit={e => {
            e.preventDefault();
            if (!value.trim()) return;
            finish([q.answer, ...(q.accept ?? [])].some(a => sameAnswer(value, a)), value);
          }}
        >
          <input
            value={value}
            disabled={!!result}
            onChange={e => setValue(e.target.value)}
            lang={jlang}
            className="min-w-0 flex-1 border border-[#111]/30 px-2 py-1.5 text-sm outline-none focus:border-[#111]"
            placeholder="___"
          />
          <button type="submit" disabled={!!result} className={btnGhost}>
            Шалгах
          </button>
        </form>
      )}

      {q.type === 'order' && (
        <div>
          <div className="mb-2 min-h-[42px] border border-dashed border-[#111]/30 p-2 text-sm" lang={jlang}>
            {picked.length ? orderJoin(picked) : <span className="text-[#111]/60">Үгсийг дарааллаар нь дар</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            {q.tokens.map((t, ti) => (
              <button
                key={ti}
                type="button"
                disabled={!!result || picked.includes(ti)}
                onClick={() => setPicked(p => [...p, ti])}
                lang={jlang}
                className="border border-[#111]/30 px-2.5 py-1 text-sm hover:border-[#111] disabled:opacity-30"
              >
                {t}
              </button>
            ))}
          </div>
          {!result && (
            <div className="mt-3 flex gap-2">
              <button type="button" className={btnGhost} onClick={() => setPicked([])}>
                Арилгах
              </button>
              <button
                type="button"
                disabled={picked.length !== q.tokens.length}
                className={btnGhost}
                onClick={() => finish(sameAnswer(orderJoin(picked), q.answer), orderJoin(picked))}
              >
                Шалгах
              </button>
            </div>
          )}
        </div>
      )}

      {result && (
        <div className={cn('mt-3 flex gap-2 text-sm', result.ok ? 'text-[#15803d]' : 'text-[#b91c1c]')} role="status">
          {result.ok ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : <X className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>
            {result.ok ? 'Зөв! ' : 'Буруу. '}
            {!result.ok && (
              <>
                Зөв хариу: <b lang={jlang}>{q.type === 'mc' ? q.options[q.answer] : q.answer}</b>.{' '}
              </>
            )}
            <span className="text-[#111]/70">{q.explanation_mn}</span>
          </span>
        </div>
      )}
    </li>
  );
}

/* ───────────────────────── Ask ───────────────────────── */

function AskPanel({ lang, level, study, preset, onNotConfigured }: PanelProps & { preset: string }) {
  const [q, setQ] = useState(preset);
  const [answer, setAnswer] = useState<string | null>(null);
  const { busy, error, run } = useTutorCall(onNotConfigured);
  const autoAsked = useRef(false);

  const ask = useCallback(
    async (question: string) => {
      const text = question.trim();
      if (!text) return;
      const res = await run(() =>
        callTutor({ lang, mode: 'ask', level, messages: [{ role: 'user', content: text }], memory: memoryFrom(study.data) })
      );
      if (res?.mode === 'ask') setAnswer(res.data.markdown);
    },
    [run, lang, level, study.data]
  );

  // Arriving from a lesson's "ask the tutor" link: ask right away.
  useEffect(() => {
    if (preset && !autoAsked.current) {
      autoAsked.current = true;
      ask(preset);
    }
  }, [preset, ask]);

  const examples =
    lang === 'english'
      ? ['"since" ба "for"-ын ялгаа юу вэ?', 'Present Perfect-ийг хэзээ хэрэглэх вэ?', 'Ажлын ярилцлагад өөрийгөө хэрхэн танилцуулах вэ?']
      : ['は ба が-ийн ялгааг тайлбарла', 'て хэлбэрийг хэрхэн үүсгэх вэ?', '敬語-ийн үндсэн 3 төрөл'];

  return (
    <div>
      <div className="border border-[#111] bg-white p-4">
        <textarea
          value={q}
          onChange={e => setQ(e.target.value)}
          rows={3}
          placeholder="Асуултаа Монголоор бич…"
          className="w-full resize-y bg-transparent text-base outline-none placeholder:text-[#111]/60"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {examples.map(e => (
              <button key={e} type="button" onClick={() => setQ(e)} className="border border-[#111]/15 px-2 py-1 text-xs text-[#111]/60 hover:border-[#111]">
                {e}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => ask(q)} disabled={busy || !q.trim()} className={btnPrimary}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Асуух
          </button>
        </div>
      </div>
      <ErrorLine error={error} />
      {answer && (
        <article className="prose prose-sm mt-6 max-w-none border border-[#111] bg-white p-5 prose-headings:font-normal prose-a:text-[#c41212] prose-table:text-sm">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{answer}</ReactMarkdown>
        </article>
      )}
    </div>
  );
}
