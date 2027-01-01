'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Flame, Target, Timer } from 'lucide-react';
import ReminderToggle from '@/features/pwa/ReminderToggle';
import { useSupabase } from '@/supabase';
import { collection, getDocs } from '@/supabase/db';
import { CURRICULA, type CurriculumLang } from '@/features/language/curriculum';
import { useCurriculumProgress } from '@/features/language/components/curriculum/useCurriculumProgress';
import { cn } from '@/lib/utils';
import { MASTERED_INTERVAL } from './srs';
import { KANJI } from '@/features/kanji/data';
import { WEEKDAY_MN } from './dates';
import { streak, todayLog, useStudy, weakTopics, weekLogs } from './useStudy';

const COLLECTION: Record<CurriculumLang, string> = { english: 'englishWords', japanese: 'japaneseWords' };

interface Action {
  id: string;
  title: string;
  detail: string;
  href: string;
  done: boolean;
  minutes: number;
}

export default function TodayDashboard({ lang, hideStats }: { lang: CurriculumLang; hideStats?: boolean }) {
  const { firestore, user } = useSupabase();
  const study = useStudy(lang);
  const { done: lessonDone } = useCurriculumProgress(lang);
  const [wordIds, setWordIds] = useState<string[] | null>(null);

  useEffect(() => {
    if (!firestore || !user) return;
    let cancelled = false;
    getDocs(collection(firestore, `users/${user.uid}/${COLLECTION[lang]}`))
      .then(s => !cancelled && setWordIds(s.docs.map(d => d.id)))
      .catch(() => !cancelled && setWordIds([]));
    return () => {
      cancelled = true;
    };
  }, [firestore, user, lang]);

  const d = study.data;
  const today = todayLog(d);
  const minutes = Math.round(today.ms / 60_000);
  const goal = d.goalMinutes;
  const days = streak(d);
  const week = weekLogs(d);
  const weak = weakTopics(d, 4);
  const lessons = CURRICULA[lang].lessons;

  const vocab = useMemo(() => {
    if (!wordIds) return null;
    const now = Date.now();
    let due = 0;
    let mastered = 0;
    let fresh = 0;
    for (const id of wordIds) {
      const c = d.cards[id];
      if (!c) fresh++;
      else {
        if (c.due <= now) due++;
        if (c.interval >= MASTERED_INTERVAL) mastered++;
      }
    }
    const newToday = Math.min(fresh, Math.max(0, d.newPerDay - today.newCards));
    return { total: wordIds.length, due, mastered, fresh, newToday };
  }, [wordIds, d, today.newCards]);

  /* Next lesson: a weak one to redo first, otherwise the next unfinished one from the recommended start. */
  const nextLesson = useMemo(() => {
    const weakLesson = lessons.find(l => typeof lessonDone[l.id] === 'number' && (lessonDone[l.id] as number) < 70);
    if (weakLesson) return { lesson: weakLesson, redo: true };
    const startIdx = Math.max(0, lessons.findIndex(l => l.id === d.placement?.startLessonId));
    const ordered = [...lessons.slice(startIdx), ...lessons.slice(0, startIdx)];
    const next = ordered.find(l => !(l.id in lessonDone));
    return next ? { lesson: next, redo: false } : null;
  }, [lessons, lessonDone, d.placement?.startLessonId]);

  const grammarDone = lessons.filter(l => l.id in lessonDone).length;
  const scored = lessons.map(l => lessonDone[l.id]).filter((v): v is number => typeof v === 'number');
  const grammarAvg = scored.length ? Math.round(scored.reduce((a, b) => a + b, 0) / scored.length) : null;

  const actions: Action[] = [];
  if (!d.placement) {
    actions.push({
      id: 'placement',
      title: 'Түвшнээ тогтоох',
      detail: 'Эхлээд 10 минутын тест өг — хаанаас эхлэхийг тодорхойлно.',
      href: `/tools/${lang}/placement`,
      done: false,
      minutes: 10,
    });
  }
  if (lang === 'japanese' && (d.placement?.skills.kana ?? 100) < 80) {
    actions.push({
      id: 'kana',
      title: 'Кана давтах',
      detail: `Тестэд кана ${d.placement?.skills.kana}% — үндсийг эхлээд бататга.`,
      href: '/tools/japanese/kana',
      done: false,
      minutes: 10,
    });
  }
  if (vocab) {
    const pending = vocab.due + vocab.newToday;
    actions.push({
      id: 'review',
      title: vocab.total === 0 ? 'Үгсийн сан бүрдүүлэх' : pending > 0 ? `${pending} үг давтах` : 'Үгийн давталт',
      detail:
        vocab.total === 0
          ? 'Бэлэн багцаас үг нэмбэл өдөр бүр давталт үүснэ.'
          : pending > 0
            ? `${vocab.due} давтах + ${vocab.newToday} шинэ үг`
            : 'Өнөөдрийн давталт дууссан.',
      href: vocab.total === 0 ? `/tools/${lang}/vocabulary` : `/tools/${lang}/review`,
      done: vocab.total > 0 && pending === 0,
      minutes: Math.max(5, Math.min(15, Math.ceil(pending / 3))),
    });
  }
  if (nextLesson) {
    actions.push({
      id: 'lesson',
      title: nextLesson.redo ? `Дахин үзэх: ${nextLesson.lesson.title}` : `Хичээл: ${nextLesson.lesson.title}`,
      detail: nextLesson.redo
        ? `Өмнө ${lessonDone[nextLesson.lesson.id]}% авсан — 70%-иас дээш гаргая.`
        : nextLesson.lesson.titleMn,
      href: `/tools/${lang}/grammar/lesson/${nextLesson.lesson.id}`,
      done: today.lessons > 0,
      minutes: 10,
    });
  }
  if (lang === 'japanese') {
    const now = Date.now();
    const kanjiCards = Object.entries(d.cards).filter(([id]) => id.startsWith('kanji:'));
    const kanjiDue = kanjiCards.filter(([, c]) => c.due <= now).length;
    const kanjiPrereq = (d.placement?.skills.kana ?? 100) >= 80;
    if (kanjiPrereq && (kanjiDue > 0 || kanjiCards.length < KANJI.length)) {
      actions.push({
        id: 'kanji',
        title: kanjiDue > 0 ? `Ханз: ${kanjiDue} давтах` : kanjiCards.length === 0 ? 'Ханз сурч эхлэх' : 'Ханз: шинэ 5',
        detail: kanjiDue > 0 ? 'Давталтын хугацаа нь болсон ханз.' : 'Өдөрт 5 шинэ ханз — утга, уншлага, жишээ үг.',
        href: '/tools/japanese/kanji',
        done: false,
        minutes: 10,
      });
    }
  }
  actions.push({
    id: 'listening',
    title: 'Сонсгол',
    detail: 'Өгүүлбэр сонсоод утгыг нь ойлгох, бичих.',
    href: `/tools/${lang}/listening`,
    done: false,
    minutes: 10,
  });
  actions.push({
    id: 'drill',
    title: weak[0] ? `Сул тал: ${weak[0].topic}` : 'Хувийн дасгал',
    detail: weak[0] ? `Сүүлийн 30 хоногт ${weak[0].count} алдаа — AI-аар шинэ дасгал үүсгэ.` : 'Сонгосон сэдвээр AI шинэ дасгал үүсгэнэ.',
    href: `/tools/${lang}/tutor?mode=drill${weak[0] ? `&topic=${encodeURIComponent(weak[0].topic)}` : ''}`,
    done: false,
    minutes: 10,
  });
  actions.push({
    id: 'speak',
    title: 'Ярих ба дуудлага',
    detail: 'Өгүүлбэр чангаар уншиж дуудлагаа үнэлүүл, дараа нь AI-тай ярилц.',
    href: `/tools/${lang}/speaking`,
    done: false,
    minutes: 10,
  });

  const maxWeekMin = Math.max(goal, ...week.map(w => w.log.ms / 60_000));
  const weekAnswered = week.reduce((a, w) => a + w.log.answered, 0);
  const weekCorrect = week.reduce((a, w) => a + w.log.correct, 0);
  const weekMinutes = Math.round(week.reduce((a, w) => a + w.log.ms, 0) / 60_000);

  return (
    <section className="mb-12" aria-labelledby="today-heading">
      {/* Stat strip */}
      {!hideStats && (
      <div className="grid grid-cols-3 overflow-hidden rounded-3xl border border-ink/10 bg-surface/80">
        <Stat icon={Flame} label="Цуврал" value={`${days}`} unit="өдөр" accent={days > 0} />
        <Stat
          icon={Timer}
          label="Өнөөдөр"
          value={`${minutes}`}
          unit={`/ ${goal} мин`}
          accent={minutes >= goal}
          bar={Math.min(1, minutes / goal)}
        />
        <Stat icon={Target} label="Түвшин" value={d.placement?.level ?? '—'} unit={d.placement ? '' : 'тест өгөөгүй'} />
      </div>
      )}

      <ReminderToggle />

      {/* Today plan */}
      <div className={hideStats ? 'mt-6' : 'mt-8'}>
        <h2 id="today-heading" className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
          Өнөөдөр юу сурах вэ
        </h2>
        <ol className="divide-y divide-ink/10 overflow-hidden rounded-3xl border border-ink/10 bg-surface/80">
          {actions.map((a, i) => (
            <li key={a.id}>
              <Link href={a.href} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-ink/[0.04]">
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums',
                    a.done ? 'border-emerald-500 bg-emerald-500 text-white' : i === 0 ? 'border-brand text-brand' : 'border-ink/30 text-ink/60'
                  )}
                >
                  {a.done ? <Check className="h-4 w-4" /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block truncate text-sm', a.done && 'text-ink/60 line-through')}>{a.title}</span>
                  <span className="block truncate text-xs text-ink/60">{a.detail}</span>
                </span>
                <span className="hidden text-[11px] tabular-nums text-ink/60 sm:block">~{a.minutes} мин</span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ol>
      </div>

      {/* Progress */}
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-ink/10 bg-surface/80 p-5">
          <div className="flex items-baseline justify-between">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55">Сүүлийн 7 хоног</h3>
            <span className="text-[11px] tabular-nums text-ink/60">
              {weekMinutes} мин · {weekAnswered ? Math.round((weekCorrect / weekAnswered) * 100) : 0}% зөв
            </span>
          </div>
          <div className="mt-4 flex h-28 items-end gap-2" role="img" aria-label="Өдөр бүрийн суралцсан минут">
            {week.map(w => {
              const m = w.log.ms / 60_000;
              const date = new Date(`${w.day}T12:00:00`);
              return (
                <div key={w.day} className="flex h-full flex-1 flex-col items-center gap-1">
                  <div className="relative w-full flex-1">
                    <div
                      className={cn('absolute inset-x-0 bottom-0 rounded-md', m >= goal ? 'bg-emerald-500' : m > 0 ? 'bg-brand' : 'bg-ink/10')}
                      style={{ height: `${Math.max(3, (m / maxWeekMin) * 100)}%` }}
                      title={`${Math.round(m)} мин`}
                    />
                  </div>
                  <span className="text-[10px] text-ink/60">{WEEKDAY_MN[date.getDay()]}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] text-ink/60">Ногоон = өдрийн зорилго биелсэн. Хугацааг хуудас идэвхтэй үед л тоолно.</p>
        </div>

        <div className="rounded-3xl border border-ink/10 bg-surface/80 p-5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55">Ур чадвар</h3>
          <div className="mt-3 space-y-3">
            <Meter label="Дүрмийн хичээл" value={grammarDone / lessons.length} text={`${grammarDone}/${lessons.length}${grammarAvg !== null ? ` · дундаж ${grammarAvg}%` : ''}`} />
            <Meter
              label="Цээжилсэн үг (21+ хоног)"
              value={vocab && vocab.total ? vocab.mastered / vocab.total : 0}
              text={vocab ? `${vocab.mastered}/${vocab.total}` : '…'}
            />
            {d.placement &&
              Object.entries(d.placement.skills).map(([k, v]) => (
                <Meter key={k} label={`Тест: ${SKILL[k] ?? k}`} value={(v ?? 0) / 100} text={`${v}%`} muted />
              ))}
          </div>
          {weak.length > 0 && (
            <div className="mt-4 border-t border-ink/10 pt-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-red-400">Давтагддаг алдаа</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {weak.map(w => (
                  <Link
                    key={w.topic}
                    href={`/tools/${lang}/tutor?mode=drill&topic=${encodeURIComponent(w.topic)}`}
                    className="rounded-full border border-red-500/30 px-2.5 py-0.5 text-xs hover:border-red-500"
                  >
                    {w.topic} · {w.count}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Goals */}
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink/60">
        <label className="flex items-center gap-2">
          Өдрийн зорилго
          <select
            value={d.goalMinutes}
            onChange={e => study.setGoals({ goalMinutes: Number(e.target.value) })}
            className="rounded-lg border border-ink/20 bg-surface px-2 py-1"
          >
            {[15, 30, 45, 60, 90].map(m => (
              <option key={m} value={m}>
                {m} мин
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          Өдөрт шинэ үг
          <select
            value={d.newPerDay}
            onChange={e => study.setGoals({ newPerDay: Number(e.target.value) })}
            className="rounded-lg border border-ink/20 bg-surface px-2 py-1"
          >
            {[5, 10, 15, 20, 30].map(n => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        {!study.loaded && <span className="text-ink/60">Синк хийж байна…</span>}
      </div>
    </section>
  );
}

const SKILL: Record<string, string> = { grammar: 'дүрэм', vocabulary: 'үг', reading: 'уншлага', kana: 'кана' };

function Stat({
  icon: Icon,
  label,
  value,
  unit,
  accent,
  bar,
}: {
  icon: typeof Flame;
  label: string;
  value: string;
  unit: string;
  accent?: boolean;
  bar?: number;
}) {
  return (
    <div className="relative border-r border-ink/15 p-4 last:border-r-0">
      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/60">
        <Icon className={cn('h-3.5 w-3.5', accent ? 'text-brand' : '')} aria-hidden /> {label}
      </p>
      <p className="mt-1 text-2xl tabular-nums sm:text-3xl">
        {value}
        {unit && <span className="ml-1 text-xs text-ink/60">{unit}</span>}
      </p>
      {bar !== undefined && (
        <div className="absolute inset-x-0 bottom-0 h-1 bg-ink/5">
          <div className={cn('h-full', bar >= 1 ? 'bg-emerald-500' : 'bg-brand')} style={{ width: `${bar * 100}%` }} />
        </div>
      )}
    </div>
  );
}

function Meter({ label, value, text, muted }: { label: string; value: number; text: string; muted?: boolean }) {
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className={muted ? 'text-ink/55' : ''}>{label}</span>
        <span className="tabular-nums text-ink/55">{text}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink/10">
        <div className={cn('h-full rounded-full', muted ? 'bg-ink/40' : 'bg-brand')} style={{ width: `${Math.min(100, value * 100)}%` }} />
      </div>
    </div>
  );
}

