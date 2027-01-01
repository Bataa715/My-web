import {
  BookOpenText,
  CandlestickChart,
  Building2,
  Code2,
  Languages,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

/** One place that lists every tool; the home Tools grid and Pick up read from here. */
export interface ToolEntry {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  tag: string;
  /** home page grouping */
  group: ToolGroup;
  /** accent for the 3D hub and cards */
  color: string;
}

export type ToolGroup = 'learn' | 'make';
export const TOOL_GROUPS: { id: ToolGroup; title: string; blurb: string }[] = [
  { id: 'learn', title: 'Суралцах', blurb: 'Хэл, програмчлал, аюулгүй байдал' },
  { id: 'make', title: 'Бүтээх', blurb: 'AI компани, агентууд' },
];

export const TOOLS: ToolEntry[] = [
  { id: 'english', icon: Languages, title: 'Англи хэл', description: 'Үг сурах · Дүрэм · Дасгал', href: '/tools/english', tag: 'LANGUAGE', group: 'learn', color: '#3b82f6' },
  { id: 'japanese', icon: BookOpenText, title: 'Япон хэл', description: 'Hiragana · Katakana · Kanji', href: '/tools/japanese', tag: 'LANGUAGE', group: 'learn', color: '#ef4444' },
  { id: 'cyber', icon: ShieldCheck, title: 'Cyber Security', description: 'Хичээл · Тест · Дадлага', href: '/tools/cyber', tag: 'SECURITY', group: 'learn', color: '#10b981' },
  { id: 'trading', icon: CandlestickChart, title: 'Trading', description: 'Хичээл · MT5 demo · Журнал', href: '/tools/trading', tag: 'TRADING', group: 'learn', color: '#f59e0b' },
  { id: 'fullstack', icon: Code2, title: 'Full Stack', description: 'IBM · Аялал · Хичээл · Дасгал', href: '/tools/fullstack', tag: 'CODE', group: 'learn', color: '#8b5cf6' },
  { id: 'office', icon: Building2, title: 'AI компани', description: 'Менежер · Ажилтан · 3D оффис', href: '/tools/office', tag: 'AI', group: 'make', color: '#e07a5f' },
];
