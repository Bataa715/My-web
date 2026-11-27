'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Eye, EyeOff, RotateCcw, Volume2 } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { collection, doc, getDocs, updateDoc } from '@/supabase/db';
import type { CurriculumLang } from '@/features/language/curriculum';
import { cn } from '@/lib/utils';
import {
  MASTERED_INTERVAL,
  MINUTE,
  compareDue,
  newCard,
  previewInterval,
  review,
  type CardState,
  type Grade,
} from './srs';
import { todayLog, useStudy, useStudyTimer } from './useStudy';
import { speak, useHasVoice } from './speech';

export interface Word {
  id: string;
  front: string;
  reading?: string;
  meaning: string;
  extra?: string;
  /** What the speak button reads (defaults to `front`) */
  speak?: string;
  memorized: boolean;
}

const COLLECTION: Record<CurriculumLang, string> = {
  english: 'englishWords',
  japanese: 'japaneseWords',
};

const GRADES: { g: Grade; label: string; key: string; cls: string }[] = [
  { g: 'again', label: 'Мартсан', key: '1', cls: 'border-[#b91c1c] text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white' },
  { g: 'hard', label: 'Хэцүү', key: '2', cls: 'border-[#111]/40 hover:bg-[#111] hover:text-white' },
  { g: 'good', label: 'Санасан', key: '3', cls: 'border-[#15803d] text-[#15803d] hover:bg-[#15803d] hover:text-white' },
  { g: 'easy', label: 'Амархан', key: '4', cls: 'border-[#1d4ed8] text-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white' },
];

function toWord(lang: CurriculumLang, id: string, d: any): Word {
  if (lang === 'japanese') {
    return { id, front: d.word, reading: d.romaji, meaning: d.meaning, memorized: !!d.memorized };
  }
  return {
    id,
    front: d.word,
    meaning: d.translation,
    extra: d.definition || undefined,
    memorized: !!d.memorized,
  };
}

interface Props {
  lang: CurriculumLang;
  /** Built-in deck (e.g. kanji). When given, the user's word list is not loaded. */
  deck?: Word[];
  /** New cards per day for a built-in deck (counted separately from vocabulary). */
  deckNewPerDay?: number;
  /** Where "no words yet" / "back" links point */
  backHref?: string;
}

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export default function ReviewSession({ lang, deck, deckNewPerDay = 5, backHref }: Props) {
  const { firestore, user } = useSupabase();
  const study = useStudy(lang);
  useStudyTimer(study.addStudyTime);
  const hasVoice = useHasVoice(lang);

  const [words, setWords] = useState<Word[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [showReading, setShowReading] = useState(true);
  const [sessionStats, setSessionStats] = useState({ done: 0, again: 0 });
  // Card states as of this session (study.data updates asynchronously).
  const localCards = useRef<Record<string, CardState>>({});

  /* Load the user's word list once (or use the built-in deck) */
  useEffect(() => {
    if (deck) {
      setWords(deck);
      return;
    }
    if (!firestore || !user) return;
    let cancelled = false;
    getDocs(collection(firestore, `users/${user.uid}/${COLLECTION[lang]}`))
      .then(snap => {
        if (cancelled) return;
        setWords(snap.docs.map(d => toWord(lang, d.id, d.data())).filter(w => w.front && w.meaning));
      })
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, [firestore, user, lang, deck]);

  const wordMap = useMemo(() => new Map((words ?? []).map(w => [w.id, w])), [words]);

  /** New cards still allowed today. Decks count their own cards; vocabulary uses the daily log. */
  const newAllowance = useCallback(() => {
    if (deck) {
      const since = startOfToday();
      const introduced = deck.filter(w => (study.data.cards[w.id]?.first ?? 0) >= since).length;
      return Math.max(0, deckNewPerDay - introduced);
    }
    return Math.max(0, study.data.newPerDay - todayLog(study.data).newCards);
  }, [deck, deckNewPerDay, study.data]);

  /* Overview numbers (live) */
  const overview = useMemo(() => {
    if (!words) return null;
    const now = Date.now();
    let due = 0;
    let learned = 0;
    let fresh = 0;
    for (const w of words) {
      const c = study.data.cards[w.id];
      if (!c) fresh++;
      else {
        if (c.due <= now) due++;
        if (c.interval >= MASTERED_INTERVAL) learned++;
      }
    }
    return { due, learned, fresh, newToday: Math.min(fresh, newAllowance()) };
  }, [words, study.data, newAllowance]);

  /* Build the session queue once both words and saved progress are available */
  const startSession = useCallback(() => {
    if (!words) return;
    const now = Date.now();
    localCards.current = { ...study.data.cards };
    const due = words
      .filter(w => study.data.cards[w.id] && study.data.cards[w.id].due <= now)
      .sort((a, b) => compareDue(study.data.cards[a.id], study.data.cards[b.id]))
      .map(w => w.id);
    const newLeft = newAllowance();
    const fresh = words.filter(w => !study.data.cards[w.id]).slice(0, newLeft).map(w => w.id);
    // Interleave new cards between reviews so old and new material mix.
    const mixed: string[] = [];
    let i = 0;
    let j = 0;
    while (i < due.length || j < fresh.length) {
      if (i < due.length) mixed.push(due[i++]);
      if (i < due.length) mixed.push(due[i++]);
      if (j < fresh.length) mixed.push(fresh[j++]);
    }
    setQueue(mixed);
    setRevealed(false);
    setSessionStats({ done: 0, again: 0 });
  }, [words, study.data, newAllowance]);

  useEffect(() => {
    if (queue === null && words && study.loaded) startSession();
  }, [queue, words, study.loaded, startSession]);

  const currentId = queue?.[0];
  const current = currentId ? wordMap.get(currentId) : undefined;
  const currentCard = currentId ? localCards.current[currentId] ?? newCard(Date.now()) : undefined;

  useEffect(() => {
    setRevealed(false);
  }, [currentId]);

  const grade = useCallback(
    (g: Grade) => {
      if (!current || !currentCard) return;
      const now = Date.now();
      study.gradeCard(current.id, g);
      // Mirror the scheduler locally to decide whether it comes back this session.
      const next = review(currentCard, g, now);
      localCards.current[current.id] = next;

      if (!deck && next.interval >= MASTERED_INTERVAL && !current.memorized && firestore && user) {
        updateDoc(doc(firestore, `users/${user.uid}/${COLLECTION[lang]}`, current.id), { memorized: true }).catch(
          () => {}
        );
      }

      setSessionStats(s => ({ done: s.done + 1, again: s.again + (g === 'again' ? 1 : 0) }));
      setQueue(q => {
        if (!q) return q;
        const rest = q.slice(1);
        if (next.due - now <= 20 * MINUTE) {
          // Short relearning step: show it again after a few other cards.
          const pos = Math.min(rest.length, g === 'again' ? 3 : 6);
          rest.splice(pos, 0, current.id);
        }
        return rest;
      });
    },
    [current, currentCard, study, firestore, user, lang, deck]
  );

  /* Keyboard: Space = show answer, 1–4 = grade, P = play audio */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!current) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && ['1', '2', '3', '4'].includes(e.key)) {
        grade(GRADES[Number(e.key) - 1].g);
      } else if (e.key.toLowerCase() === 'p') {
        speak(current.speak ?? current.front, lang);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, revealed, grade, lang]);

  /* ───────── States ───────── */

  if (loadError) {
    return <p className="py-16 text-center text-sm text-[#b91c1c]">Үгсийн санг ачаалж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.</p>;
  }

  if (!words || !study.loaded || queue === null) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#111]/15 border-t-[#c41212]" aria-label="Ачаалж байна" />
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="mx-auto max-w-lg border border-dashed border-[#111]/25 px-6 py-12 text-center">
        <p className="text-base">Таны үгсийн сан хоосон байна.</p>
        <p className="mt-2 text-sm text-[#111]/55">
          Эхлээд үгсийн сан руу орж бэлэн багцаас нэмээрэй — тэгвэл энд өдөр бүрийн давталт гарч ирнэ.
        </p>
        <Link
          href={`/tools/${lang}/vocabulary`}
          className="mt-6 inline-flex items-center gap-2 bg-[#c41212] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white"
        >
          Үгсийн сан руу <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  const stats = overview!;

  if (!current) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <div className="border border-[#111] bg-white px-6 py-12">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c41212]">Өнөөдрийн давталт</p>
          <p className="mt-3 text-2xl">{sessionStats.done > 0 ? 'Дууслаа!' : 'Одоогоор давтах үг алга'}</p>
          {sessionStats.done > 0 && (
            <p className="mt-2 text-sm text-[#111]/60">
              {sessionStats.done} карт давтлаа · {sessionStats.again} удаа мартсан
            </p>
          )}
          <p className="mt-4 text-sm text-[#111]/55">
            Цээжилсэн (21+ хоног): <b className="tabular-nums">{stats.learned}</b> · Шинэ үг үлдсэн:{' '}
            <b className="tabular-nums">{stats.fresh}</b>
          </p>
          <p className="mt-1 text-xs text-[#111]/60">
            Өдөрт {deck ? deckNewPerDay : study.data.newPerDay} шинэ карт нэмэгдэнэ. Маргааш дахин ороорой.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setQueue(null)}
              className="inline-flex items-center gap-2 border border-[#111] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-[#111] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Шинэчлэх
            </button>
            <Link
              href={backHref ?? `/tools/${lang}`}
              className="inline-flex items-center gap-2 bg-[#c41212] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white"
            >
              Буцах <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isNew = !study.data.cards[current.id] && !localCards.current[current.id];

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[11px] uppercase tracking-[0.18em] text-[#111]/55">
        <span className="tabular-nums">
          Үлдсэн <b className="text-[#111]">{queue.length}</b> · Хийсэн <b className="text-[#111]">{sessionStats.done}</b>
        </span>
        {lang === 'japanese' && (
          <button
            type="button"
            onClick={() => setShowReading(v => !v)}
            className="inline-flex items-center gap-1.5 hover:text-[#c41212]"
            aria-pressed={showReading}
          >
            {showReading ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            Уншлага {showReading ? 'нуух' : 'харуулах'}
          </button>
        )}
      </div>

      <div className="border border-[#111] bg-white">
        <div className="flex items-center justify-between border-b border-[#111]/10 px-5 py-2.5">
          <span
            className={cn(
              'text-[10px] font-semibold uppercase tracking-[0.22em]',
              isNew ? 'text-[#1d4ed8]' : currentCard!.lapses > 1 ? 'text-[#b91c1c]' : 'text-[#111]/60'
            )}
          >
            {isNew ? 'Шинэ үг' : currentCard!.lapses > 1 ? `Сул үг · ${currentCard!.lapses} удаа мартсан` : 'Давталт'}
          </span>
          {hasVoice !== false && (
            <button
              type="button"
              onClick={() => speak(current.speak ?? current.front, lang)}
              className="flex h-8 w-8 items-center justify-center border border-[#111]/20 hover:border-[#c41212] hover:text-[#c41212]"
              aria-label="Дуудлага сонсох (P)"
              title="Дуудлага сонсох (P)"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex min-h-[220px] flex-col items-center justify-center px-6 py-10 text-center">
          <p className={cn('break-words', lang === 'japanese' ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl')} lang={lang === 'japanese' ? 'ja' : 'en'}>
            {current.front}
          </p>
          {lang === 'japanese' && showReading && current.reading && (
            <p className="mt-3 text-sm tracking-wide text-[#111]/60">{current.reading}</p>
          )}

          {revealed ? (
            <div className="mt-8 w-full border-t border-dashed border-[#111]/20 pt-6">
              <p className="text-xl">{current.meaning}</p>
              {current.extra && <p className="mt-2 whitespace-pre-line text-sm text-[#111]/55" lang={lang === 'japanese' ? 'ja' : 'en'}>{current.extra}</p>}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="mt-10 border border-[#111] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#111] hover:text-white"
            >
              Хариуг харах <span className="ml-1 text-[#111]/60">(Space)</span>
            </button>
          )}
        </div>
      </div>

      {revealed && (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {GRADES.map(({ g, label, key, cls }) => (
            <button
              key={g}
              type="button"
              onClick={() => grade(g)}
              className={cn('flex flex-col items-center gap-0.5 border bg-white px-3 py-3 text-sm transition-colors', cls)}
            >
              <span>{label}</span>
              <span className="text-[10px] tabular-nums opacity-70">
                {previewInterval(currentCard!, g, Date.now())} · {key}
              </span>
            </button>
          ))}
        </div>
      )}

      <p className="mt-6 text-center text-xs text-[#111]/60">
        Өөрийгөө шударгаар үнэл: санахгүй бол «Мартсан» — тэр үг удахгүй дахин гарна.
        {hasVoice === false && ' Энэ төхөөрөмжид энэ хэлний дуу хоолой суугаагүй тул дуудлага тоглуулах боломжгүй.'}
      </p>
    </div>
  );
}
