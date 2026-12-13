import {
  BookOpenText,
  Building2,
  Camera,
  Code2,
  Dumbbell,
  Feather,
  Globe2,
  Languages,
  Mic,
  ShieldCheck,
  Timer,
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

export type ToolGroup = 'learn' | 'make' | 'life';
export const TOOL_GROUPS: { id: ToolGroup; title: string; blurb: string }[] = [
  { id: 'learn', title: 'Суралцах', blurb: 'Хэл, програмчлал, аюулгүй байдал' },
  { id: 'make', title: 'Бүтээх', blurb: 'AI компани, шүлэг, дуу, зураг' },
  { id: 'life', title: 'Өдөр тутам', blurb: 'Төвлөрөл, биеийн тамир, цаг' },
];

export const TOOLS: ToolEntry[] = [
  { id: 'english', icon: Languages, title: 'Англи хэл', description: 'Үг сурах · Дүрэм · Дасгал', href: '/tools/english', tag: 'LANGUAGE', group: 'learn', color: '#3b82f6' },
  { id: 'japanese', icon: BookOpenText, title: 'Япон хэл', description: 'Hiragana · Katakana · Kanji', href: '/tools/japanese', tag: 'LANGUAGE', group: 'learn', color: '#ef4444' },
  { id: 'cyber', icon: ShieldCheck, title: 'Cyber Security', description: 'Хичээл · Тест · Дадлага', href: '/tools/cyber', tag: 'SECURITY', group: 'learn', color: '#10b981' },
  { id: 'fullstack', icon: Code2, title: 'Full Stack', description: 'IBM · Аялал · Хичээл · Дасгал', href: '/tools/fullstack', tag: 'CODE', group: 'learn', color: '#8b5cf6' },
  { id: 'poems', icon: Feather, title: 'Шүлгийн дэвтэр', description: 'Бичих · Хадгалах · Унших', href: '/tools/poems', tag: 'WRITING', group: 'make', color: '#f59e0b' },
  { id: 'fitness', icon: Dumbbell, title: 'Fitness', description: 'Дасгал · Биеийн жин', href: '/tools/fitness', tag: 'BODY', group: 'life', color: '#22c55e' },
  { id: 'pomodoro', icon: Timer, title: 'Pomodoro', description: 'Төвлөрөл · 25 минут', href: '/tools/pomodoro', tag: 'FOCUS', group: 'life', color: '#f97316' },
  { id: 'office', icon: Building2, title: 'AI компани', description: 'Менежер · Ажилтан · 3D оффис', href: '/tools/office', tag: 'AI', group: 'make', color: '#e07a5f' },
  { id: 'voice', icon: Mic, title: 'Дуулдаг синт', description: 'Үг бич · Шинэ жилийн дуу · WAV', href: '/tools/voice', tag: 'MUSIC', group: 'make', color: '#eab308' },
  { id: 'photobooth', icon: Camera, title: 'Photobooth', description: 'Хоёулаа · Камер · Тууз', href: '/tools/photobooth', tag: 'US', group: 'make', color: '#ec4899' },
  { id: 'clock', icon: Globe2, title: 'Дэлхийн цаг', description: 'Цагийн бүс · Хөрвүүлэх', href: '/tools/clock', tag: 'TIME', group: 'life', color: '#06b6d4' },
];
