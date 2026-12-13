import {
  BookOpenText,
  Building2,
  Camera,
  Code2,
  Dumbbell,
  Feather,
  FolderKanban,
  Globe2,
  Languages,
  Mail,
  Mic,
  ShieldCheck,
  Timer,
  UserRound,
  Wrench,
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
}

export const TOOLS: ToolEntry[] = [
  { id: 'english', icon: Languages, title: 'Англи хэл', description: 'Үг сурах · Дүрэм · Дасгал', href: '/tools/english', tag: 'LANGUAGE' },
  { id: 'japanese', icon: BookOpenText, title: 'Япон хэл', description: 'Hiragana · Katakana · Kanji', href: '/tools/japanese', tag: 'LANGUAGE' },
  { id: 'cyber', icon: ShieldCheck, title: 'Cyber Security', description: 'Хичээл · Тест · Дадлага', href: '/tools/cyber', tag: 'SECURITY' },
  { id: 'fullstack', icon: Code2, title: 'Full Stack', description: 'IBM · Аялал · Хичээл · Дасгал', href: '/tools/fullstack', tag: 'CODE' },
  { id: 'poems', icon: Feather, title: 'Шүлгийн дэвтэр', description: 'Бичих · Хадгалах · Унших', href: '/tools/poems', tag: 'WRITING' },
  { id: 'fitness', icon: Dumbbell, title: 'Fitness', description: 'Дасгал · Биеийн жин', href: '/tools/fitness', tag: 'BODY' },
  { id: 'pomodoro', icon: Timer, title: 'Pomodoro', description: 'Төвлөрөл · 25 минут', href: '/tools/pomodoro', tag: 'FOCUS' },
  { id: 'office', icon: Building2, title: 'AI компани', description: 'Менежер · Ажилтан · 3D оффис', href: '/tools/office', tag: 'AI' },
  { id: 'voice', icon: Mic, title: 'Дуулдаг синт', description: 'Үг бич · Шинэ жилийн дуу · WAV', href: '/tools/voice', tag: 'MUSIC' },
  { id: 'photobooth', icon: Camera, title: 'Photobooth', description: 'Хоёулаа · Камер · Тууз', href: '/tools/photobooth', tag: 'US' },
  { id: 'clock', icon: Globe2, title: 'Дэлхийн цаг', description: 'Цагийн бүс · Хөрвүүлэх', href: '/tools/clock', tag: 'TIME' },
];

/** Sections of the home page that can also be pinned to Pick up. */
export const HOME_SECTIONS: ToolEntry[] = [
  { id: 'about', icon: UserRound, title: 'Миний тухай', description: 'Профайл · Сонирхол', href: '/#about', tag: 'ABOUT' },
  { id: 'projects', icon: FolderKanban, title: 'Төслүүд', description: 'Миний бүтээлүүд', href: '/#projects', tag: 'WORKS' },
  { id: 'tools', icon: Wrench, title: 'Хэрэгслүүд', description: 'Бүх хэрэгсэл', href: '/#tools', tag: 'TOOLS' },
  { id: 'contact', icon: Mail, title: 'Холбоо барих', description: 'Зурвас илгээх', href: '/#contact', tag: 'CONTACT' },
];

export const QUICK_TARGETS: ToolEntry[] = [...HOME_SECTIONS, ...TOOLS];
export const QUICK_TARGET_BY_ID = new Map(QUICK_TARGETS.map(t => [t.id, t]));

export const PICKUP_SLOTS = 4;
export const DEFAULT_PICKUP = ['about', 'tools', 'english', 'japanese'];
