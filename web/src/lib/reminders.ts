/**
 * Reminder preferences and message text, shared by the client settings,
 * the subscribe API and the cron job.
 */
export type ReminderSlot = 'morning' | 'evening';
export type ReminderSubject = 'english' | 'japanese' | 'fullstack' | 'habits' | 'typing';

/** Extra alerts built from the user's own data (see `AgendaItem`). */
export type AlertKind = 'deadlines' | 'subscriptions' | 'habits';
export const ALERTS: Record<AlertKind, { label: string; emoji: string }> = {
  deadlines: { label: 'Хугацаа (даалгавар, зорилго, үйл явдал)', emoji: '📅' },
  subscriptions: { label: 'Subscription төлбөр', emoji: '💳' },
  habits: { label: 'Хийгээгүй зуршил', emoji: '✅' },
};

export interface ReminderPrefs {
  slots: ReminderSlot[];
  subjects: ReminderSubject[];
  alerts: AlertKind[];
}

export const DEFAULT_PREFS: ReminderPrefs = {
  slots: ['evening'],
  subjects: ['english', 'japanese'],
  alerts: ['deadlines', 'subscriptions', 'habits'],
};

export const SUBJECTS: Record<ReminderSubject, { label: string; emoji: string; url: string; nudge: string }> = {
  english: { label: 'Англи хэл', emoji: '🇬🇧', url: '/tools/english', nudge: 'давталтын үгс, шинэ хичээл' },
  japanese: { label: 'Япон хэл', emoji: '🇯🇵', url: '/tools/japanese', nudge: 'кана, ханз, шинэ үгс' },
  fullstack: { label: 'Full Stack', emoji: '💻', url: '/tools/fullstack', nudge: 'нэг хичээл эсвэл жижиг дасгал' },
  habits: { label: 'Зуршил', emoji: '✅', url: '/tools/habits', nudge: 'өнөөдрийн зуршлаа тэмдэглэ' },
  typing: { label: 'Шивэлт', emoji: '⌨️', url: '/tools/typing', nudge: '60 секундын шивэлтийн дасгал' },
};

const SLOTS: ReminderSlot[] = ['morning', 'evening'];

/** Accepts anything, returns valid prefs (unknown values dropped). */
export function sanitizePrefs(input: unknown): ReminderPrefs {
  const o = (input && typeof input === 'object' ? input : {}) as Partial<Record<keyof ReminderPrefs, unknown>>;
  const slots = Array.isArray(o.slots) ? SLOTS.filter(s => (o.slots as unknown[]).includes(s)) : DEFAULT_PREFS.slots;
  const subjects = Array.isArray(o.subjects)
    ? (Object.keys(SUBJECTS) as ReminderSubject[]).filter(s => (o.subjects as unknown[]).includes(s))
    : DEFAULT_PREFS.subjects;
  const alerts = Array.isArray(o.alerts)
    ? (Object.keys(ALERTS) as AlertKind[]).filter(a => (o.alerts as unknown[]).includes(a))
    : DEFAULT_PREFS.alerts;
  return { slots, subjects: subjects.length ? subjects : DEFAULT_PREFS.subjects, alerts };
}

/** Which slot a cron run at this UTC hour belongs to (09:00 / 20:00 Ulaanbaatar). */
export function slotForUtcHour(h: number): ReminderSlot {
  return h < 6 ? 'morning' : 'evening';
}

export interface PushMessage {
  title: string;
  body: string;
  url: string;
  tag: string;
}

/** Notification text; `dayIndex` rotates the focus subject day by day. */
export function buildMessage(slot: ReminderSlot, prefs: ReminderPrefs, dayIndex: number): PushMessage {
  const subs = prefs.subjects.length ? prefs.subjects : DEFAULT_PREFS.subjects;
  const focus = SUBJECTS[subs[((dayIndex % subs.length) + subs.length) % subs.length]];
  if (slot === 'morning') {
    return {
      title: 'Өглөөний мэнд! Өнөөдрийн төлөвлөгөө ☀️',
      body: `${subs.map(s => `${SUBJECTS[s].emoji} ${SUBJECTS[s].label}`).join(' · ')}\nЭхлээд: ${focus.label} — ${focus.nudge}.`,
      url: focus.url,
      tag: 'reminder-morning',
    };
  }
  return {
    title: `${focus.emoji} Өнөөдөр хичээллээгүй байна`,
    body: `${focus.label}: ${focus.nudge}. 10 минут ч хангалттай — цувралаа бүү тасал!`,
    url: focus.url,
    tag: 'reminder-evening',
  };
}
