/**
 * Spaced repetition scheduler (a compact variant of Anki's SM-2).
 *
 *  • New / relearning cards go through short minute-level steps first.
 *  • Review cards grow their interval by the card's "ease" factor.
 *  • "Again" on a review card is a lapse: ease drops and the card is relearned.
 *  • Cards that lapse often are shown first (see `compareDue`).
 *
 * Pure functions only — easy to unit test and to run on any device.
 */

export type Grade = 'again' | 'hard' | 'good' | 'easy';

export interface CardState {
  /** Next time the card is due (epoch ms) */
  due: number;
  /** Current interval in days (0 while still learning) */
  interval: number;
  /** Ease factor, 1.3 – 3.0 */
  ease: number;
  /** Successful reviews in a row */
  reps: number;
  /** Times the card was forgotten after it had been learned */
  lapses: number;
  /** Last review time (epoch ms) */
  last: number;
  /** Most recent grades, newest last (capped) */
  history: Grade[];
  /** First time the card was studied (epoch ms) */
  first?: number;
}

export const MINUTE = 60_000;
export const DAY = 86_400_000;
const MIN_EASE = 1.3;
const MAX_EASE = 3.0;
const MAX_INTERVAL = 365;
const HISTORY_CAP = 10;

/** A card counts as "mastered" once its interval reaches three weeks. */
export const MASTERED_INTERVAL = 21;

export function newCard(now: number): CardState {
  return { due: now, interval: 0, ease: 2.5, reps: 0, lapses: 0, last: 0, history: [], first: now };
}

const clampEase = (e: number) => Math.min(MAX_EASE, Math.max(MIN_EASE, Math.round(e * 100) / 100));
const clampInterval = (d: number) => Math.min(MAX_INTERVAL, Math.max(1, Math.round(d)));

export function review(card: CardState, grade: Grade, now: number): CardState {
  const history = [...card.history, grade].slice(-HISTORY_CAP);
  const learning = card.interval === 0;

  if (learning) {
    switch (grade) {
      case 'again':
        return { ...card, due: now + 1 * MINUTE, reps: 0, last: now, history };
      case 'hard':
        return { ...card, due: now + 6 * MINUTE, last: now, history };
      case 'good':
        return { ...card, interval: 1, due: now + DAY, reps: card.reps + 1, last: now, history };
      case 'easy':
        return {
          ...card,
          interval: 4,
          due: now + 4 * DAY,
          reps: card.reps + 1,
          ease: clampEase(card.ease + 0.15),
          last: now,
          history,
        };
    }
  }

  switch (grade) {
    case 'again':
      // Lapse: back to learning, remembered as a weak card.
      return {
        ...card,
        interval: 0,
        due: now + 10 * MINUTE,
        reps: 0,
        lapses: card.lapses + 1,
        ease: clampEase(card.ease - 0.2),
        last: now,
        history,
      };
    case 'hard': {
      const interval = clampInterval(card.interval * 1.2);
      return {
        ...card,
        interval,
        due: now + interval * DAY,
        reps: card.reps + 1,
        ease: clampEase(card.ease - 0.15),
        last: now,
        history,
      };
    }
    case 'good': {
      const interval = clampInterval(Math.max(card.interval + 1, card.interval * card.ease));
      return { ...card, interval, due: now + interval * DAY, reps: card.reps + 1, last: now, history };
    }
    case 'easy': {
      const interval = clampInterval(Math.max(card.interval + 2, card.interval * card.ease * 1.3));
      return {
        ...card,
        interval,
        due: now + interval * DAY,
        reps: card.reps + 1,
        ease: clampEase(card.ease + 0.15),
        last: now,
        history,
      };
    }
  }
}

/** Human-readable preview of when a grade would bring the card back. */
export function previewInterval(card: CardState, grade: Grade, now: number): string {
  const next = review(card, grade, now);
  const ms = next.due - now;
  if (ms < 60 * MINUTE) return `${Math.max(1, Math.round(ms / MINUTE))} мин`;
  if (ms < DAY) return `${Math.round(ms / (60 * MINUTE))} цаг`;
  const days = Math.round(ms / DAY);
  if (days < 30) return `${days} өдөр`;
  if (days < 365) return `${Math.round(days / 30)} сар`;
  return '1 жил';
}

/** Weak (often forgotten) cards first, then the most overdue. */
export function compareDue(a: CardState, b: CardState): number {
  if (b.lapses !== a.lapses) return b.lapses - a.lapses;
  return a.due - b.due;
}
