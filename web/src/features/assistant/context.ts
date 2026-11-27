/**
 * Turns the pieces of personal data the user ticked into a short plain-text
 * summary for MyWord AI. Pure: callers pass in data they already loaded.
 */

export type ContextSource = 'tasks' | 'goals' | 'learning' | 'habits' | 'activity' | 'notes';

export const CONTEXT_SOURCES: { id: ContextSource; label: string; hint: string }[] = [
  { id: 'tasks', label: 'Даалгаврууд', hint: 'нээлттэй даалгавар, хугацаа' },
  { id: 'goals', label: 'Зорилгууд', hint: 'идэвхтэй зорилго, явц' },
  { id: 'learning', label: 'Суралцалт', hint: 'хэл, Full Stack, кибер явц' },
  { id: 'habits', label: 'Зуршил', hint: 'өнөөдөр ба 7 хоног' },
  { id: 'activity', label: '7 хоногийн үйл ажиллагаа', hint: 'чиглэлээр тоо' },
  { id: 'notes', label: 'Тэмдэглэлийн гарчиг', hint: 'зөвхөн гарчиг, шошго' },
];

export interface ContextData {
  tasks?: { task: string; due: string; priority: string }[];
  goals?: { title: string; progress: number; deadline: string; area: string }[];
  learning?: { label: string; line: string }[];
  habits?: { today: string[]; missing: string[]; consistency: number | null };
  activity?: { area: string; count: number }[];
  notes?: { title: string; tags: string[] }[];
}

const cap = <T,>(list: T[], n: number) => list.slice(0, n);

export function buildContext(sources: ContextSource[], d: ContextData): string {
  const out: string[] = [];
  if (sources.includes('tasks') && d.tasks) {
    out.push(
      d.tasks.length
        ? `Нээлттэй даалгаврууд (${d.tasks.length}):\n${cap(d.tasks, 30).map(t => `- ${t.task}${t.due ? ` (хугацаа ${t.due})` : ''}${t.priority === 'high' ? ' [чухал]' : ''}`).join('\n')}`
        : 'Нээлттэй даалгавар алга.'
    );
  }
  if (sources.includes('goals') && d.goals) {
    out.push(
      d.goals.length
        ? `Идэвхтэй зорилгууд:\n${cap(d.goals, 15).map(g => `- ${g.title} — ${Math.round(g.progress * 100)}%${g.deadline ? `, хугацаа ${g.deadline}` : ''} (${g.area})`).join('\n')}`
        : 'Идэвхтэй зорилго алга.'
    );
  }
  if (sources.includes('learning') && d.learning?.length) out.push(`Суралцалт:\n${d.learning.map(l => `- ${l.label}: ${l.line}`).join('\n')}`);
  if (sources.includes('habits') && d.habits) {
    const h = d.habits;
    out.push(
      `Зуршил: өнөөдөр хийсэн — ${h.today.join(', ') || 'алга'}; хийгээгүй — ${h.missing.join(', ') || 'алга'}` +
        (h.consistency === null ? '' : `; 7 хоногийн тогтвортой байдал ${Math.round(h.consistency * 100)}%`)
    );
  }
  if (sources.includes('activity') && d.activity) {
    out.push(d.activity.length ? `Сүүлийн 7 хоногт: ${d.activity.map(a => `${a.area} ${a.count}`).join(', ')}` : 'Сүүлийн 7 хоногт бүртгэгдсэн үйл ажиллагаа алга.');
  }
  if (sources.includes('notes') && d.notes) {
    out.push(d.notes.length ? `Тэмдэглэлийн гарчгууд:\n${cap(d.notes, 40).map(n => `- ${n.title || 'Гарчиггүй'}${n.tags.length ? ` #${n.tags.join(' #')}` : ''}`).join('\n')}` : 'Тэмдэглэл алга.');
  }
  return out.join('\n\n').slice(0, 11000);
}
