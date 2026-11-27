import type { DocumentData } from '@/supabase/db';
import { num, str, type Stored } from '@/hooks/use-collection';

export const LIFE_AREAS = ['Суралцах', 'Карьер', 'Эрүүл мэнд', 'Санхүү', 'Хувь хүн', 'Харилцаа', 'Бусад'] as const;
export type Priority = 'high' | 'medium' | 'low';
export type GoalStatus = 'active' | 'paused' | 'done';

export interface Milestone {
  id: string;
  title: string;
  done: boolean;
  doneAt: number;
}

export interface Goal extends Stored {
  title: string;
  area: string;
  notes: string;
  /** YYYY-MM-DD or '' */
  deadline: string;
  priority: Priority;
  status: GoalStatus;
  milestones: Milestone[];
  completedAt: number;
}

export const toGoal = (id: string, d: DocumentData): Goal => ({
  id,
  title: str(d.title),
  area: str(d.area) || 'Бусад',
  notes: str(d.notes),
  deadline: str(d.deadline),
  priority: (['high', 'medium', 'low'].includes(d.priority) ? d.priority : 'medium') as Priority,
  status: (['active', 'paused', 'done'].includes(d.status) ? d.status : 'active') as GoalStatus,
  milestones: Array.isArray(d.milestones)
    ? d.milestones.map((m: DocumentData) => ({ id: str(m.id), title: str(m.title), done: Boolean(m.done), doneAt: num(m.doneAt) }))
    : [],
  completedAt: num(d.completedAt),
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

/** 0…1 — finished goals count as complete, otherwise the share of finished milestones. */
export function goalProgress(g: Pick<Goal, 'status' | 'milestones'>) {
  if (g.status === 'done') return 1;
  if (!g.milestones.length) return 0;
  return g.milestones.filter(m => m.done).length / g.milestones.length;
}

export function isOverdue(g: Pick<Goal, 'deadline' | 'status'>, today: string) {
  return Boolean(g.deadline) && g.status !== 'done' && g.deadline < today;
}

/** Whole days from `today` to the deadline (negative when overdue), or null. */
export function daysLeft(deadline: string, today: string) {
  if (!deadline) return null;
  const ms = new Date(`${deadline}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime();
  return Math.round(ms / 86_400_000);
}

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

/** Active first; then overdue, nearest deadline, priority. */
export function sortGoals(list: Goal[], today: string) {
  const statusRank = { active: 0, paused: 1, done: 2 };
  return [...list].sort(
    (a, b) =>
      statusRank[a.status] - statusRank[b.status] ||
      Number(isOverdue(b, today)) - Number(isOverdue(a, today)) ||
      (a.deadline || '9999').localeCompare(b.deadline || '9999') ||
      PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
  );
}

export function goalStats(list: Goal[], today: string) {
  return {
    active: list.filter(g => g.status === 'active').length,
    done: list.filter(g => g.status === 'done').length,
    overdue: list.filter(g => isOverdue(g, today)).length,
    avgProgress: list.length ? list.reduce((s, g) => s + goalProgress(g), 0) / list.length : 0,
  };
}

/** Starting points the user can pick — nothing is created until they choose one. */
export const GOAL_TEMPLATES: { title: string; area: string; milestones: string[]; href?: string }[] = [
  { title: 'Англи хэл B2 түвшин', area: 'Суралцах', milestones: ['Түвшин тогтоох тест өгөх', 'B1 дүрэм дуусгах', '1500 үг цээжлэх', 'B2 дүрэм дуусгах', 'Дахин тест өгөх'], href: '/tools/english' },
  { title: 'JLPT N5 өгөх', area: 'Суралцах', milestones: ['Хирагана, катакана цээжлэх', 'N5 ханз 100', 'N5 дүрэм дуусгах', 'N5 үгсийн сан 800', 'Жишиг шалгалт'], href: '/tools/japanese' },
  { title: 'Full Stack хөгжүүлэгч болох', area: 'Карьер', milestones: ['HTML/CSS курс', 'JavaScript курс', 'Python/Flask курс', 'Портфолио төсөл', 'Анхны ажлын анкет'], href: '/tools/fullstack' },
  { title: 'Кибер аюулгүй байдлын сургалт дуусгах', area: 'Суралцах', milestones: ['Оношилгооны тест', 'Сүлжээ', 'Вэб аюулгүй байдал', 'Mock шалгалт 80%+'], href: '/tools/cyber' },
  { title: 'Жилд 20 ном унших', area: 'Хувь хүн', milestones: ['5 ном', '10 ном', '15 ном', '20 ном'], href: '/tools/reading' },
  { title: 'Тогтмол дасгал хийх', area: 'Эрүүл мэнд', milestones: ['7 хоногт 3 удаа × 4 долоо хоног', 'Жингийн зорилтод хүрэх'], href: '/tools/fitness' },
];
