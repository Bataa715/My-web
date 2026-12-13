/**
 * Turns the pieces of personal data the user ticked into a short plain-text
 * summary for MyWord AI. Pure: callers pass in data they already loaded.
 */

export type ContextSource = 'learning' | 'activity';

export const CONTEXT_SOURCES: { id: ContextSource; label: string; hint: string }[] = [
  { id: 'learning', label: 'Суралцалт', hint: 'хэл, Full Stack, кибер явц' },
  { id: 'activity', label: '7 хоногийн үйл ажиллагаа', hint: 'чиглэлээр тоо' },
];

export interface ContextData {
  learning?: { label: string; line: string }[];
  activity?: { area: string; count: number }[];
}

export function buildContext(sources: ContextSource[], d: ContextData): string {
  const out: string[] = [];
  if (sources.includes('learning') && d.learning?.length) out.push(`Суралцалт:\n${d.learning.map(l => `- ${l.label}: ${l.line}`).join('\n')}`);
  if (sources.includes('activity') && d.activity) {
    out.push(d.activity.length ? `Сүүлийн 7 хоногт: ${d.activity.map(a => `${a.area} ${a.count}`).join(', ')}` : 'Сүүлийн 7 хоногт бүртгэгдсэн үйл ажиллагаа алга.');
  }
  return out.join('\n\n').slice(0, 11000);
}
