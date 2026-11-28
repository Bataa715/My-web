'use client';

import { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Clock, ListChecks, Loader2, PenLine, Send, Trash2 } from 'lucide-react';
import type { CurriculumLang } from '@/features/language/curriculum';
import { num, str, useCollection, type Stored } from '@/hooks/use-collection';
import { callTutor, TutorCallError } from '@/features/tutor/client';
import { recordActivity } from '@/features/progress/recorder';
import { ConfirmDelete } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import { MAX_SUBMISSION, WRITING_PROMPTS, feedbackRequest, lengthUnit, textLength, type WritingPrompt } from './writing';
import { useStudy, useStudyTimer } from './useStudy';
import { localWritingReport } from './writing-check';

interface Writing extends Stored {
  lang: string;
  promptId: string;
  level: string;
  title: string;
  text: string;
  feedback: string;
  /** 'ai' or 'local' (rule-based check without AI) */
  source: string;
}

const toWriting = (id: string, d: Record<string, unknown>): Writing => ({
  id,
  lang: str(d.lang),
  promptId: str(d.promptId),
  level: str(d.level),
  title: str(d.title),
  text: str(d.text),
  feedback: str(d.feedback),
  source: str(d.source) || 'ai',
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

const DRAFT_KEY = (lang: string, id: string) => `writing-draft:${lang}:${id}`;

/** Level-based writing tasks with a timer, length target and AI rubric feedback. */
export default function WritingPractice({ lang }: { lang: CurriculumLang }) {
  const study = useStudy(lang);
  useStudyTimer(study.addStudyTime);
  const prompts = WRITING_PROMPTS[lang];
  const levels = useMemo(() => [...new Set(prompts.map(p => p.level))], [prompts]);
  const [level, setLevel] = useState(levels[Math.min(1, levels.length - 1)]);
  const [prompt, setPrompt] = useState<WritingPrompt | null>(null);
  const [text, setText] = useState('');
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState<'ai' | 'local' | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Writing | null>(null);
  const { items, add, remove } = useCollection<Writing>('writings', toWriting);
  const history = useMemo(() => items.filter(w => w.lang === lang).sort((a, b) => b.createdAt - a.createdAt), [items, lang]);

  useEffect(() => {
    if (!prompt || !startedAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [prompt, startedAt]);

  // Keep an unsent draft in this browser
  useEffect(() => {
    if (!prompt) return;
    try {
      localStorage.setItem(DRAFT_KEY(lang, prompt.id), text);
    } catch {
      /* ignore */
    }
  }, [text, prompt, lang]);

  const choose = (p: WritingPrompt) => {
    setPrompt(p);
    let saved = '';
    try {
      saved = localStorage.getItem(DRAFT_KEY(lang, p.id)) ?? '';
    } catch {
      /* ignore */
    }
    setText(saved);
    setStartedAt(0);
    setError('');
  };

  /** Save the text with its feedback and close the editor. */
  const save = async (p: WritingPrompt, feedback: string, source: 'ai' | 'local') => {
    const id = await add({ lang, promptId: p.id, level: p.level, title: p.title, text: text.slice(0, MAX_SUBMISSION), feedback, source });
    recordActivity('writing.practice', id ?? `${p.id}:${Date.now()}`, { area: lang, label: `Бичих дасгал: ${p.title}`, amount: textLength(lang, text) });
    try {
      localStorage.removeItem(DRAFT_KEY(lang, p.id));
    } catch {
      /* ignore */
    }
    setPrompt(null);
    setText('');
    if (id) setOpenId(id);
  };

  /** Rule-based check in the browser — works without an AI key or a connection. */
  const checkLocally = async (reason = '') => {
    if (!prompt || !text.trim()) return;
    setBusy('local');
    setNotice(reason);
    try {
      await save(prompt, localWritingReport(lang, prompt, text).markdown, 'local');
    } finally {
      setBusy(null);
    }
  };

  const submit = async () => {
    if (!prompt || !text.trim() || busy) return;
    setBusy('ai');
    setError('');
    setNotice('');
    try {
      const res = await callTutor({ lang, mode: 'ask', level: prompt.level, topic: prompt.title, messages: [{ role: 'user', content: feedbackRequest(lang, prompt, text) }] });
      await save(prompt, res.mode === 'ask' ? res.data.markdown : '', 'ai');
      setBusy(null);
    } catch (e) {
      setBusy(null);
      const code = e instanceof TutorCallError ? e.code : 'upstream';
      // No AI available → fall back to the local check instead of failing
      if (code === 'not_configured' || code === 'network' || code === 'rate_limited') {
        await checkLocally(code === 'not_configured' ? 'AI тохируулагдаагүй тул автомат (AI-гүй) шалгалт хийлээ.' : 'AI-д хандаж чадсангүй — автомат (AI-гүй) шалгалт хийлээ.');
      } else {
        setError(e instanceof TutorCallError ? e.message : 'Алдаа гарлаа. Дахин оролдоно уу.');
      }
    }
  };

  if (prompt) {
    const len = textLength(lang, text);
    const elapsed = startedAt ? Math.floor((now - startedAt) / 1000) : 0;
    const left = prompt.minutes * 60 - elapsed;
    return (
      <div className="mx-auto max-w-3xl">
        <button type="button" onClick={() => setPrompt(null)} className="text-xs text-ink/55 hover:text-brand">← Даалгаврууд</button>
        <div className="mt-3 border border-ink bg-surface p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand">{prompt.level} · {prompt.kind}</p>
          <h2 className="mt-1 text-xl" lang={lang === 'japanese' ? 'ja' : 'en'}>{prompt.title}</h2>
          <p className="mt-2 text-sm text-ink/70">{prompt.task}</p>
        </div>
        <textarea
          value={text}
          onChange={e => {
            if (!startedAt) setStartedAt(Date.now());
            setText(e.target.value.slice(0, MAX_SUBMISSION));
          }}
          rows={14}
          lang={lang === 'japanese' ? 'ja' : 'en'}
          placeholder={lang === 'english' ? 'Start writing here…' : 'ここに書いてください…'}
          aria-label="Бичвэр"
          className="mt-4 w-full resize-y border border-ink/25 bg-paper p-4 text-[15px] leading-relaxed outline-none focus:border-ink"
        />
        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs">
          <span className={cn('tabular-nums', len < prompt.min ? 'text-ink/55' : len > prompt.max ? 'text-brand' : 'text-[#15803d]')}>
            {len} / {prompt.min}–{prompt.max} {lengthUnit(lang)}
          </span>
          <span className={cn('inline-flex items-center gap-1 tabular-nums', startedAt && left < 0 ? 'text-brand' : 'text-ink/55')}>
            <Clock className="h-3.5 w-3.5" />
            {startedAt ? (left >= 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} үлдсэн` : `${Math.ceil(-left / 60)} мин хэтэрсэн`) : `${prompt.minutes} мин (бичиж эхлэхэд явна)`}
          </span>
          <button type="button" onClick={() => void checkLocally()} disabled={!!busy || len === 0} className="ml-auto inline-flex items-center gap-2 border border-ink px-4 py-2.5 hover:bg-ink hover:text-paper disabled:opacity-40" title="Урт, бүтэц, давталт, түгээмэл алдааг шууд шалгана">
            {busy === 'local' ? <Loader2 className="h-4 w-4 animate-spin" /> : <ListChecks className="h-4 w-4" />} AI-гүй шалгах
          </button>
          <button type="button" onClick={submit} disabled={!!busy || len === 0} className="inline-flex items-center gap-2 bg-brand px-5 py-2.5 font-semibold text-white disabled:opacity-40">
            {busy === 'ai' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} AI-аар үнэлүүлэх
          </button>
        </div>
        {error && <p className="mt-3 border border-brand/40 bg-brand/5 px-3 py-2 text-sm text-brand" role="alert">{error}</p>}
        <p className="mt-3 text-[11px] text-ink/50">Ноорог энэ төхөөрөмжид автоматаар хадгалагдана. Илгээхэд зөвхөн энэ бичвэр AI руу очно.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Түвшин">
        {levels.map(l => (
          <button key={l} type="button" role="radio" aria-checked={level === l} onClick={() => setLevel(l)} className={cn('border px-4 py-2 text-sm', level === l ? 'border-ink bg-ink text-paper' : 'border-ink/25 hover:border-ink')}>
            {l}
          </button>
        ))}
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {prompts.filter(p => p.level === level).map(p => (
          <li key={p.id}>
            <button type="button" onClick={() => choose(p)} className="flex h-full w-full flex-col border border-ink bg-surface p-5 text-left hover:-translate-y-0.5 transition-transform">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/50">{p.kind} · {p.min}–{p.max} {lengthUnit(lang)} · {p.minutes} мин</span>
              <span className="mt-1 text-lg" lang={lang === 'japanese' ? 'ja' : 'en'}>{p.title}</span>
              <span className="mt-2 line-clamp-3 text-sm text-ink/65">{p.task}</span>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs text-brand"><PenLine className="h-3.5 w-3.5" /> Бичих</span>
            </button>
          </li>
        ))}
      </ul>

      {notice && <p className="mt-6 border border-ink/20 bg-surface px-3 py-2 text-sm" role="status">{notice}</p>}

      {history.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55">Миний бичвэрүүд</h2>
          <ul className="divide-y divide-ink/10 border border-ink/15">
            {history.map(w => (
              <li key={w.id} className="p-4">
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setOpenId(openId === w.id ? null : w.id)} className="min-w-0 flex-1 text-left" aria-expanded={openId === w.id}>
                    <span className="text-sm">{w.title}</span>
                    <span className="ml-2 text-[11px] text-ink/45">{w.source === 'local' ? 'автомат · ' : 'AI · '}{w.level} · {new Date(w.createdAt).toLocaleDateString('mn-MN')} · {textLength(lang, w.text)} {lengthUnit(lang)}</span>
                  </button>
                  <button type="button" onClick={() => setConfirm(w)} className="p-1.5 text-ink/40 hover:text-brand" aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
                </div>
                {openId === w.id && (
                  <div className="mt-3 grid gap-4 lg:grid-cols-2">
                    <p className="whitespace-pre-wrap border border-ink/10 bg-paper p-3 text-sm leading-relaxed" lang={lang === 'japanese' ? 'ja' : 'en'}>{w.text}</p>
                    <div className="prose prose-sm prose-neutral max-w-none dark:prose-invert"><ReactMarkdown remarkPlugins={[remarkGfm]}>{w.feedback || '_Үнэлгээ алга._'}</ReactMarkdown></div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <ConfirmDelete open={!!confirm} onOpenChange={o => !o && setConfirm(null)} title="Бичвэрийг устгах уу?" description={confirm?.title ?? ''} onConfirm={() => confirm && void remove(confirm.id)} />
    </div>
  );
}
