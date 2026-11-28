'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Bot, Cpu, Loader2, Lock, MessageSquarePlus, SendHorizontal, Sparkles, Trash2 } from 'lucide-react';
import { getSessionToken } from '@/supabase/client';
import { num, str, useCollection, type Stored } from '@/hooks/use-collection';
import { useSyncedState } from '@/hooks/use-synced-state';
import { useActivity } from '@/features/progress/ActivityProvider';
import { useStudy, streak, todayLog } from '@/features/study/useStudy';
import { HABITS_KEY, INITIAL_HABITS, type HabitState } from '@/features/habits/model';
import { useUserCollection } from '@/features/dashboard/data';
import { goalProgress, toGoal } from '@/features/planning/goals-model';
import { toNote } from '@/features/brain/notes-model';
import { habitConsistency, periodRange, summarize } from '@/features/analytics/analytics';
import { dayKey } from '@/features/study/dates';
import { ConfirmDelete, iconButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import { CONTEXT_SOURCES, buildContext, type ContextData, type ContextSource } from './context';
import { localReply } from './local';
import { TOOLS } from '@/lib/tools';
import { titleFrom } from './prompt';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  at: number;
  /** what personal data went with this message */
  shared?: string[];
  /** answered by the on-device assistant (no AI key) */
  local?: boolean;
}
interface Conversation extends Stored {
  title: string;
  messages: Message[];
}

const toConversation = (id: string, d: Record<string, unknown>): Conversation => ({
  id,
  title: str(d.title) || 'Шинэ яриа',
  messages: Array.isArray(d.messages)
    ? (d.messages as Record<string, unknown>[]).map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: str(m.content),
        at: num(m.at),
        shared: Array.isArray(m.shared) ? (m.shared as string[]) : undefined,
        local: m.local === true ? true : undefined,
      }))
    : [],
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

const QUICK = [
  'Өнөөдрийн төлөвлөгөөг гаргаж өгөөч',
  'Энэ 7 хоногийн тойм бичээд дараагийн 7 хоногт юунд анхаарах вэ?',
  'Англи хэлний 5 асуулттай дасгал гаргаач (B1)',
  'React-ийн useEffect-ийг энгийнээр тайлбарлаач',
];

export default function AssistantApp() {
  const { items, loading, add, update, remove } = useCollection<Conversation>('aiConversations', toConversation);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sources, setSources] = useState<ContextSource[]>([]);
  const [confirm, setConfirm] = useState<'one' | 'all' | null>(null);
  const [showList, setShowList] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Data the user may choose to share (loaded locally; nothing is sent unless ticked).
  const todos = useUserCollection('todos');
  const goals = useUserCollection('goals');
  const notes = useUserCollection('notes');
  const english = useStudy('english');
  const japanese = useStudy('japanese');
  const [habits] = useSyncedState<HabitState>(HABITS_KEY, INITIAL_HABITS);
  const [fullstack] = useSyncedState<{ v: { xp?: number; completed?: Record<string, unknown> } | null; at: number }>('fullstack-progress', { v: null, at: 0 });
  const { events } = useActivity();

  const sorted = useMemo(() => [...items].sort((a, b) => b.updatedAt - a.updatedAt), [items]);
  const active = items.find(c => c.id === activeId) ?? null;

  // Braces matter: newer browsers return a Promise from scrollIntoView, and an
  // effect must not return anything but a cleanup function (React crashes on unmount).
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [active?.messages.length, sending]);

  /** AI available? null while checking. Without a key the on-device assistant answers. */
  const [aiReady, setAiReady] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    fetch('/api/assistant')
      .then(r => r.json())
      .then(j => alive && setAiReady(!!j?.configured))
      .catch(() => alive && setAiReady(false));
    return () => {
      alive = false;
    };
  }, []);

  const contextData = (): ContextData => {
    const today = dayKey();
    const week = periodRange('week', today);
    const learnLine = (label: string, s: typeof english) => {
      const t = todayLog(s.data);
      return { label, line: `өнөөдөр ${Math.round(t.ms / 60_000)}/${s.data.goalMinutes} мин, цуваа ${streak(s.data)} өдөр, давтах үг ${Object.values(s.data.cards).filter(c => c.due <= Date.now()).length}` };
    };
    const doneToday = habits.done[today] ?? [];
    return {
      tasks: todos.docs.filter(d => !d.data.completed).map(d => ({ task: String(d.data.task ?? ''), due: String(d.data.dueDate ?? ''), priority: String(d.data.priority ?? '') })),
      goals: goals.docs.map(d => toGoal(d.id, d.data)).filter(g => g.status === 'active').map(g => ({ title: g.title, progress: goalProgress(g), deadline: g.deadline, area: g.area })),
      learning: [
        learnLine('Англи хэл', english),
        learnLine('Япон хэл', japanese),
        ...(fullstack.v ? [{ label: 'Full Stack', line: `${fullstack.v.xp ?? 0} XP, ${Object.keys(fullstack.v.completed ?? {}).length} зогсоол дууссан` }] : []),
      ],
      habits: {
        today: habits.habits.filter(h => doneToday.includes(h.id)).map(h => h.name),
        missing: habits.habits.filter(h => !doneToday.includes(h.id)).map(h => h.name),
        consistency: habitConsistency(habits.done, habits.habits.map(h => h.id), week, today),
      },
      activity: summarize(events, week).byArea.map(a => ({ area: a.label, count: a.count })),
      notes: notes.docs.map(d => toNote(d.id, d.data)).filter(n => !n.archived).map(n => ({ title: n.title, tags: n.tags })),
    };
  };
  const contextText = () => (sources.length ? buildContext(sources, contextData()) : '');

  /** On-device answer: uses all of the user's data, which never leaves the browser. */
  const answerLocally = (convId: string, history: Message[], content: string) => {
    const reply = localReply(content, { today: dayKey(), data: contextData(), tools: TOOLS.map(t => ({ title: t.title, description: t.description, href: t.href })) });
    update(convId, { messages: [...history, { role: 'assistant', content: reply.markdown, at: Date.now(), local: true }] }, true);
  };

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || sending) return;
    setError('');
    setSending(true);
    const shared = sources.map(s => CONTEXT_SOURCES.find(x => x.id === s)!.label);
    const userMsg: Message = { role: 'user', content, at: Date.now(), ...(shared.length ? { shared } : {}) };
    let convId = active?.id ?? null;
    let history = active?.messages ?? [];
    if (!convId) {
      convId = await add({ title: titleFrom(content), messages: [userMsg] });
      if (!convId) {
        setSending(false);
        return;
      }
      setActiveId(convId);
    } else update(convId, { messages: [...history, userMsg] }, true);
    history = [...history, userMsg];
    setDraft('');

    if (aiReady === false) {
      answerLocally(convId, history, content);
      setSending(false);
      return;
    }
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-session-token': getSessionToken() ?? '' },
        body: JSON.stringify({ messages: history.slice(-20).map(m => ({ role: m.role, content: m.content })), context: contextText() || undefined }),
      });
      const json = (await res.json().catch(() => null)) as { text?: string; message?: string; error?: string } | null;
      if (res.status === 503 && json?.error === 'not_configured') {
        setAiReady(false);
        answerLocally(convId, history, content);
        return;
      }
      if (!res.ok || !json?.text) throw new Error(json?.message ?? `Алдаа (${res.status})`);
      update(convId, { messages: [...history, { role: 'assistant', content: json.text, at: Date.now() }] }, true);
    } catch (e) {
      setError(e instanceof Error && e.message !== 'Failed to fetch' ? e.message : 'Интернэт холболтоо шалгана уу.');
    } finally {
      setSending(false);
    }
  };

  const toggleSource = (s: ContextSource) => setSources(list => (list.includes(s) ? list.filter(x => x !== s) : [...list, s]));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-6 sm:px-8">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-brand">Workspace</p>
          <h1 className="mt-1 flex items-center gap-2 text-3xl sm:text-4xl" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
            MyWord AI
          </h1>
        </div>
        <button type="button" onClick={() => { setActiveId(null); setShowList(false); }} className="inline-flex items-center gap-1.5 border border-ink/25 px-3 py-2 text-xs hover:border-ink">
          <MessageSquarePlus className="h-3.5 w-3.5" /> Шинэ яриа
        </button>
      </div>

      <div className="grid min-h-[70vh] border border-ink bg-surface/70 lg:grid-cols-[240px_minmax(0,1fr)_240px]">
        {/* Conversations */}
        <aside className={cn('flex-col border-ink/15 lg:flex lg:border-r', showList ? 'flex' : 'hidden')}>
          <p className="border-b border-ink/10 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/50">Яриануд</p>
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-brand" aria-label="Ачаалж байна" /></div>
          ) : sorted.length === 0 ? (
            <p className="px-4 py-6 text-xs text-ink/50">Яриа алга.</p>
          ) : (
            <ul className="flex-1 overflow-y-auto">
              {sorted.map(c => (
                <li key={c.id}>
                  <button type="button" onClick={() => { setActiveId(c.id); setShowList(false); }} aria-current={c.id === activeId} className={cn('block w-full truncate border-l-2 px-4 py-2.5 text-left text-sm', c.id === activeId ? 'border-brand bg-paper' : 'border-transparent hover:bg-paper/60')}>
                    {c.title}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {sorted.length > 0 && (
            <button type="button" onClick={() => setConfirm('all')} className="border-t border-ink/10 px-4 py-2.5 text-left text-xs text-ink/50 hover:text-brand">Бүх яриаг устгах</button>
          )}
        </aside>

        {/* Chat */}
        <section className={cn('flex min-w-0 flex-col', showList && 'hidden lg:flex')}>
          <div className="flex items-center gap-1 border-b border-ink/10 px-2 py-1.5 lg:px-4">
            <button type="button" onClick={() => setShowList(true)} className={cn(iconButton, 'lg:hidden')} aria-label="Яриануд"><ArrowLeft className="h-4 w-4" /></button>
            <p className="min-w-0 flex-1 truncate px-2 text-sm text-ink/70">{active?.title ?? 'Шинэ яриа'}</p>
            {active && <button type="button" onClick={() => setConfirm('one')} className={cn(iconButton, 'hover:text-brand')} aria-label="Энэ яриаг устгах"><Trash2 className="h-4 w-4" /></button>}
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6 lg:max-h-[62vh]" aria-live="polite">
            {!active?.messages.length && (
              <div className="py-6 text-center">
                <Bot className="mx-auto h-10 w-10 text-brand" strokeWidth={1.3} aria-hidden />
                <p className="mt-3 text-sm text-ink/60">Ойлголт тайлбарлах, дасгал гаргах, код шалгах, өдрөө төлөвлөх — монголоор.</p>
                {aiReady === false && (
                  <p className="mx-auto mt-3 max-w-xl border border-ink/15 bg-surface px-3 py-2 text-xs text-ink/65">
                    AI тохируулагдаагүй тул <b>төхөөрөмж дээрх туслах</b> хариулна: өдрийн төлөвлөгөө, 7 хоногийн тойм, хичээлээс дасгал, хичээл ба тэмдэглэлээс тайлбар. Таны өгөгдөл энэ browser-оос гарахгүй.
                  </p>
                )}
                <div className="mx-auto mt-5 grid max-w-xl gap-2 sm:grid-cols-2">
                  {QUICK.map(q => (
                    <button key={q} type="button" onClick={() => send(q)} className="border border-ink/20 px-3 py-2 text-left text-xs hover:border-brand">{q}</button>
                  ))}
                </div>
              </div>
            )}
            {active?.messages.map((m, i) => (
              <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={cn('max-w-[88%] px-4 py-3 text-sm', m.role === 'user' ? 'bg-ink text-paper' : 'border border-ink/15 bg-paper')}>
                  {m.role === 'assistant' ? (
                    <>
                      <p className="mb-1.5 flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-ink/45">
                        {m.local ? <><Cpu className="h-3 w-3" /> Төхөөрөмж дээрх туслах</> : <><Sparkles className="h-3 w-3" /> AI-ийн хариулт</>}
                      </p>
                      <div className="prose prose-sm prose-neutral max-w-none dark:prose-invert prose-pre:bg-ink prose-pre:text-paper">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="whitespace-pre-wrap">{m.content}</p>
                      {m.shared && <p className="mt-1.5 flex items-center gap-1 text-[10px] opacity-70"><Lock className="h-3 w-3" /> Хуваалцсан: {m.shared.join(', ')}</p>}
                    </>
                  )}
                </div>
              </div>
            ))}
            {sending && <p className="flex items-center gap-2 text-xs text-ink/50"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Бодож байна…</p>}
            {error && <p className="border border-brand/40 bg-brand/5 px-3 py-2 text-sm text-brand" role="alert">{error}</p>}
            <div ref={endRef} />
          </div>

          <form onSubmit={e => { e.preventDefault(); void send(draft); }} className="flex items-end gap-2 border-t border-ink/15 p-3">
            <textarea
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void send(draft);
                }
              }}
              rows={2}
              placeholder="Асуулт, код, эсвэл засуулах өгүүлбэр… (Shift+Enter — шинэ мөр)"
              aria-label="Мессеж"
              className="max-h-48 min-h-[44px] flex-1 resize-y border border-ink/20 bg-surface px-3 py-2 text-sm outline-none focus:border-ink"
            />
            <button type="submit" disabled={!draft.trim() || sending} className="flex h-11 w-11 items-center justify-center bg-brand text-white disabled:opacity-40" aria-label="Илгээх">
              <SendHorizontal className="h-4 w-4" />
            </button>
          </form>
        </section>

        {/* Data sharing */}
        <aside className="border-t border-ink/15 p-4 lg:border-l lg:border-t-0">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/55"><Lock className="h-3 w-3" /> AI-д харуулах өгөгдөл</p>
          <p className="mt-1 text-xs text-ink/50">Анхдагчаар юу ч илгээгдэхгүй. Сонгосон зүйл зөвхөн дараагийн мессежүүдтэй хамт очно.</p>
          <ul className="mt-3 space-y-2">
            {CONTEXT_SOURCES.map(s => (
              <li key={s.id}>
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" checked={sources.includes(s.id)} onChange={() => toggleSource(s.id)} className="mt-0.5 h-4 w-4 accent-[var(--brand)]" />
                  <span>
                    {s.label}
                    <span className="block text-[11px] text-ink/45">{s.hint}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[11px] text-ink/45">Тэмдэглэл, өдрийн тэмдэглэлийн агуулга, санхүү хэзээ ч автоматаар илгээгдэхгүй.</p>
          {aiReady === false && (
            <p className="mt-3 border-t border-ink/10 pt-3 text-[11px] text-ink/55">AI тохируулагдаагүй: төхөөрөмж дээрх туслах таны бүх өгөгдлийг зөвхөн энэ browser дотор ашиглана — гадагш юу ч илгээгдэхгүй.</p>
          )}
        </aside>
      </div>

      <ConfirmDelete
        open={confirm !== null}
        onOpenChange={o => !o && setConfirm(null)}
        title={confirm === 'all' ? 'Бүх яриаг устгах уу?' : 'Энэ яриаг устгах уу?'}
        description="Устгасан ярианы түүх сэргээгдэхгүй."
        onConfirm={async () => {
          if (confirm === 'all') {
            for (const c of items) await remove(c.id);
            setActiveId(null);
          } else if (active) {
            await remove(active.id);
            setActiveId(null);
          }
        }}
      />
    </div>
  );
}
