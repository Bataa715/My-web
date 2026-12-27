'use client';

/**
 * AI tutor building blocks shared by the Cyber, Full Stack and Trading
 * courses. They inherit the page's text colour (currentColor) so they fit
 * both light and dark course themes. Nothing is sent to Claude until the
 * learner presses a button.
 */

import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { askDrill, askText, clip, type DrillQuestion } from './client';
import type { Course } from '@/lib/learn-ai/prompts';

const btn = 'inline-flex items-center gap-1.5 border border-current/25 px-2.5 py-1 text-[12px] font-semibold opacity-90 transition hover:border-current/60 hover:opacity-100 disabled:opacity-40';
const box = 'border border-current/15 bg-current/[0.04] p-3 text-[13px] leading-relaxed';

export function AiMarkdown({ text }: { text: string }) {
  return (
    <div className="prose prose-sm max-w-none text-inherit prose-headings:text-inherit prose-strong:text-inherit prose-code:text-inherit prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5 dark:prose-invert [&_*]:text-inherit">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
    </div>
  );
}

function Status({ error, loading, label }: { error: string | null; loading: boolean; label: string }) {
  if (loading)
    return (
      <p className="mt-2 flex items-center gap-2 text-[12px] opacity-70">
        <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" /> {label}
      </p>
    );
  if (error) return <p className="mt-2 text-[12px] text-red-500">{error}</p>;
  return null;
}

function useAsk() {
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const run = async (fn: () => Promise<string>) => {
    setLoading(true);
    setError(null);
    try {
      setText(await fn());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  return { text, error, loading, run };
}

// ---------------------------------------------------------------- why was my answer wrong

export function AiExplainWrong(props: { course: Course; title: string; question: string; options?: string[]; picked: string; correct: string; note?: string; className?: string }) {
  const a = useAsk();
  return (
    <div className={props.className}>
      {!a.text && (
        <button
          className={btn}
          disabled={a.loading}
          onClick={() =>
            a.run(() =>
              askText({
                action: 'explain',
                course: props.course,
                title: props.title,
                question: clip(props.question, 1500),
                options: props.options?.map(o => clip(o, 400)),
                picked: clip(props.picked, 400),
                correct: clip(props.correct, 400),
                note: props.note ? clip(props.note, 1500) : undefined,
              })
            )
          }
        >
          🤖 AI-аар дэлгэрэнгүй тайлбарлуулах
        </button>
      )}
      <Status {...a} label="AI багш бодож байна…" />
      {a.text && (
        <div className={`${box} mt-2`}>
          <div className="mb-1 text-[10px] font-bold uppercase tracking-widest opacity-60">🤖 AI багш</div>
          <AiMarkdown text={a.text} />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- explain this part simpler

export function AiSimplify({ course, title, text, className }: { course: Course; title: string; text: string; className?: string }) {
  const a = useAsk();
  const [open, setOpen] = useState(false);
  return (
    <div className={className}>
      <button
        className={btn}
        disabled={a.loading}
        onClick={() => {
          if (a.text) return setOpen(o => !o);
          setOpen(true);
          void a.run(() => askText({ action: 'simplify', course, title, context: clip(text) }));
        }}
      >
        🪄 {a.text && open ? 'Хураах' : 'Энгийнээр тайлбарла'}
      </button>
      <Status {...a} label="Энгийн жишээ бэлдэж байна…" />
      {a.text && open && (
        <div className={`${box} mt-2`}>
          <AiMarkdown text={a.text} />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- ask about this lesson

type Msg = { role: 'user' | 'assistant'; content: string };

export function AiAsk({ course, title, context, suggestions = [], className }: { course: Course; title: string; context: string; suggestions?: string[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const send = async (q: string) => {
    const question = q.trim().slice(0, 2000);
    if (!question || loading) return;
    const next: Msg[] = [...msgs, { role: 'user' as const, content: question }].slice(-9);
    setMsgs(next);
    setInput('');
    setLoading(true);
    setError(null);
    try {
      const text = await askText({ action: 'ask', course, title, context: clip(context), messages: next });
      setMsgs(m => [...m, { role: 'assistant' as const, content: text.slice(0, 2000) }]);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
    } catch (e) {
      setError((e as Error).message);
      setMsgs(m => m.slice(0, -1));
      setInput(question);
    } finally {
      setLoading(false);
    }
  };

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className={`${btn} w-full justify-center py-2.5 text-[13px] ${className ?? ''}`}>
        🤖 Энэ хичээлийн талаар AI багшаас асуух
      </button>
    );

  return (
    <div className={`${box} ${className ?? ''}`}>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-widest opacity-70">🤖 AI багш · {title}</span>
        <button className="text-[12px] opacity-60 hover:opacity-100" onClick={() => setOpen(false)} aria-label="Хаах">
          ✕
        </button>
      </div>
      <div className="flex max-h-[420px] flex-col gap-2 overflow-y-auto">
        {msgs.length === 0 && (
          <div className="flex flex-wrap gap-1.5">
            {[...suggestions, 'Гол санааг 3 өгүүлбэрээр тайлбарла', 'Бодит амьдрал дээрх жишээ өгөөч'].slice(0, 4).map(s => (
              <button key={s} className={btn} onClick={() => void send(s)}>
                {s}
              </button>
            ))}
          </div>
        )}
        {msgs.map((m, i) =>
          m.role === 'user' ? (
            <div key={i} className="self-end border border-current/20 px-3 py-1.5 text-[13px]">
              {m.content}
            </div>
          ) : (
            <div key={i} className="border-l-2 border-current/40 pl-3">
              <AiMarkdown text={m.content} />
            </div>
          )
        )}
        <div ref={endRef} />
      </div>
      <Status error={error} loading={loading} label="AI багш хариулж байна…" />
      <form
        className="mt-2 flex gap-2"
        onSubmit={e => {
          e.preventDefault();
          void send(input);
        }}
      >
        <input
          value={input}
          maxLength={2000}
          onChange={e => setInput(e.target.value)}
          placeholder="Асуултаа бич…"
          className="min-w-0 flex-1 border border-current/25 bg-transparent px-2.5 py-1.5 text-[13px] outline-none placeholder:opacity-50 focus:border-current/60"
        />
        <button className={btn} disabled={loading || !input.trim()}>
          Илгээх
        </button>
      </form>
      <p className="mt-1.5 text-[10px] opacity-50">AI алдаа гаргаж болно — чухал зүйлийг хичээлээс шалгаарай.</p>
    </div>
  );
}

// ---------------------------------------------------------------- new practice on weak spots

export function AiDrill({
  course,
  title,
  topics,
  mistakes,
  context = '',
  className,
  onAnswer,
}: {
  course: Course;
  title: string;
  topics: string[];
  mistakes: string[];
  context?: string;
  className?: string;
  onAnswer?: (correct: boolean) => void;
}) {
  const [qs, setQs] = useState<DrillQuestion[] | null>(null);
  const [seed, setSeed] = useState(0);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async (s: number) => {
    setLoading(true);
    setError(null);
    try {
      setQs(
        await askDrill({
          action: 'drill',
          course,
          title,
          topics: topics.slice(0, 6).map(t => clip(t, 120)),
          mistakes: mistakes.slice(0, 8).map(m => clip(m, 500)),
          context: clip(context, 4000),
          count: 4,
          seed: s,
        })
      );
      setPicks({});
      setSeed(s);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const score = qs ? qs.filter((q, i) => picks[i] === q.answer).length : 0;
  const done = qs && Object.keys(picks).length === qs.length;

  return (
    <div className={`${box} ${className ?? ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[13px] font-bold">🤖 AI давтлага — сул талдаа</div>
          <div className="text-[11px] opacity-60">{topics.length ? topics.slice(0, 3).join(' · ') : title}</div>
        </div>
        <button className={btn} disabled={loading} onClick={() => void load(qs ? (seed + 1) % 100 : 0)}>
          {qs ? '🔄 Шинэ асуултууд' : '✨ 4 асуулт үүсгэх'}
        </button>
      </div>
      <Status error={error} loading={loading} label="Таны алдаан дээр асуулт бэлдэж байна…" />
      {qs && !loading && (
        <div className="mt-3 flex flex-col gap-4">
          {qs.map((q, i) => {
            const picked = picks[i];
            const shown = picked !== undefined;
            return (
              <div key={`${seed}-${i}`}>
                <p className="text-[13.5px] font-semibold">
                  {i + 1}. {q.q}
                </p>
                <div className="mt-1.5 flex flex-col gap-1.5">
                  {q.options.map((o, j) => (
                    <button
                      key={j}
                      disabled={shown}
                      onClick={() => {
                        setPicks(p => ({ ...p, [i]: j }));
                        onAnswer?.(j === q.answer);
                      }}
                      className={`border px-2.5 py-1.5 text-left text-[13px] transition ${
                        shown ? (j === q.answer ? 'border-emerald-500 bg-emerald-500/10' : j === picked ? 'border-red-500 bg-red-500/10' : 'border-current/10 opacity-60') : 'border-current/20 hover:border-current/60'
                      }`}
                    >
                      <b className="mr-1.5 opacity-60">{String.fromCharCode(65 + j)}</b>
                      {o}
                    </button>
                  ))}
                </div>
                {shown && <p className="mt-1.5 text-[12.5px] opacity-80">💡 {q.explain}</p>}
              </div>
            );
          })}
          {done && (
            <p className="text-center text-[13px] font-bold">
              {score} / {qs.length} зөв {score === qs.length ? '🎉' : '— «Шинэ асуултууд» дарж дахин дасгал хий'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
