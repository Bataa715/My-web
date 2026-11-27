import type { ComponentType } from 'react';
import { resolveLayout, type DashboardLayout } from '../layout';
import { TodayWidget } from './today';
import { UpcomingWidget } from './upcoming';
import { ActivityFeedWidget, LevelWidget, MissionsWidget } from './progress';
import { CyberWidget, EnglishWidget, FullStackWidget, JapaneseWidget } from './learning';
import { FinanceWidget, FitnessWidget, FocusWidget, HabitsWidget, PoemsWidget, TasksWidget } from './life';

export type { DashboardLayout };

export interface WidgetDef {
  id: string;
  title: string;
  /** Columns on a wide screen (of 3) */
  span: 1 | 2 | 3;
  Component: ComponentType;
}

export const WIDGETS: WidgetDef[] = [
  { id: 'today', title: 'Өнөөдөр', span: 3, Component: TodayWidget },
  { id: 'level', title: 'Түвшин ба XP', span: 1, Component: LevelWidget },
  { id: 'missions', title: 'Өдрийн даалгавар', span: 2, Component: MissionsWidget },
  { id: 'tasks', title: 'Даалгаврууд', span: 2, Component: TasksWidget },
  { id: 'upcoming', title: 'Ойрын 7 хоног', span: 1, Component: UpcomingWidget },
  { id: 'focus', title: 'Төвлөрөл', span: 1, Component: FocusWidget },
  { id: 'habits', title: 'Зуршил', span: 2, Component: HabitsWidget },
  { id: 'english', title: 'Англи хэл', span: 1, Component: EnglishWidget },
  { id: 'japanese', title: 'Япон хэл', span: 1, Component: JapaneseWidget },
  { id: 'fullstack', title: 'Full Stack', span: 1, Component: FullStackWidget },
  { id: 'cyber', title: 'Кибер аюулгүй байдал', span: 1, Component: CyberWidget },
  { id: 'finance', title: 'Санхүү', span: 1, Component: FinanceWidget },
  { id: 'fitness', title: 'Фитнесс', span: 1, Component: FitnessWidget },
  { id: 'poems', title: 'Шүлгийн дэвтэр', span: 1, Component: PoemsWidget },
  { id: 'activity', title: 'Сүүлийн үйл ажиллагаа', span: 2, Component: ActivityFeedWidget },
];

export const WIDGET_BY_ID = new Map(WIDGETS.map(w => [w.id, w]));

export const DEFAULT_LAYOUT: DashboardLayout = { order: WIDGETS.map(w => w.id), hidden: [] };

export const resolveWidgetLayout = (saved: DashboardLayout) => resolveLayout(saved, WIDGETS.map(w => w.id));
