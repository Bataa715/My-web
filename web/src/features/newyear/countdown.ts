/** Countdown to the next New Year (local time). Pure, for tests and the UI. */

export interface NewYearInfo {
  /** the year being counted down to (or just celebrated) */
  year: number;
  /** ms left until midnight; 0 while celebrating */
  ms: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** the first 15 days of January */
  celebrating: boolean;
}

export function newYearInfo(now: Date): NewYearInfo {
  const y = now.getFullYear();
  if (now.getMonth() === 0 && now.getDate() <= 15) {
    return { year: y, ms: 0, days: 0, hours: 0, minutes: 0, seconds: 0, celebrating: true };
  }
  const target = new Date(y + 1, 0, 1, 0, 0, 0, 0);
  const ms = Math.max(0, target.getTime() - now.getTime());
  const s = Math.floor(ms / 1000);
  return {
    year: y + 1,
    ms,
    days: Math.ceil(ms / 86_400_000),
    hours: Math.floor((s % 86_400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    celebrating: false,
  };
}

/** Whole days, hours, minutes, seconds left (for the big countdown clock). */
export function splitLeft(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86_400), h: Math.floor((s % 86_400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
