import {
  BookOpenText,
  Camera,
  Building2,
  Mic,
  TreePine,
  Heart,
  CalendarCheck,
  Code2,
  Dumbbell,
  Feather,
  Lightbulb,
  NotebookPen,
  NotebookText,
  Bookmark,
  Goal,
  SquareTerminal,
  Braces,
  BookOpen,
  CreditCard,
  Dices,
  Globe2,
  CalendarDays,
  FolderKanban,
  Keyboard,
  Languages,
  ListChecks,
  Mail,
  ShieldCheck,
  Timer,
  UserRound,
  Wallet,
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
  { id: 'notes', icon: NotebookPen, title: 'Тэмдэглэл', description: 'Markdown · Шошго · Холбоос', href: '/tools/notes', tag: 'BRAIN' },
  { id: 'journal', icon: NotebookText, title: 'Өдрийн тэмдэглэл', description: 'Сэтгэл санаа · Амжилт · Сургамж', href: '/tools/journal', tag: 'BRAIN' },
  { id: 'ideas', icon: Lightbulb, title: 'Санааны сан', description: 'Хурдан бичих · Даалгавар болгох', href: '/tools/ideas', tag: 'BRAIN' },
  { id: 'bookmarks', icon: Bookmark, title: 'Bookmark', description: 'Холбоос · Шошго · Дуртай', href: '/tools/bookmarks', tag: 'BRAIN' },
  { id: 'poems', icon: Feather, title: 'Шүлгийн дэвтэр', description: 'Бичих · Хадгалах · Унших', href: '/tools/poems', tag: 'WRITING' },
  { id: 'goals', icon: Goal, title: 'Зорилго', description: 'Зорилго · Алхам · Явц', href: '/tools/goals', tag: 'PLAN' },
  { id: 'calendar', icon: CalendarDays, title: 'Календарь', description: 'Өдөр · 7 хоног · Сар', href: '/tools/calendar', tag: 'PLAN' },
  { id: 'todo', icon: ListChecks, title: 'Todo List', description: 'Хийх ажил · Тэмдэглэл', href: '/tools/todo', tag: 'WORK' },
  { id: 'fitness', icon: Dumbbell, title: 'Fitness', description: 'Дасгал · Биеийн жин', href: '/tools/fitness', tag: 'BODY' },
  { id: 'pomodoro', icon: Timer, title: 'Pomodoro', description: 'Төвлөрөл · 25 минут', href: '/tools/pomodoro', tag: 'FOCUS' },
  { id: 'finance', icon: Wallet, title: 'Санхүү', description: 'Орлого · Зарлага', href: '/tools/finance', tag: 'MONEY' },
  { id: 'habits', icon: CalendarCheck, title: 'Зуршил', description: 'Өдөр тутам · Streak · Heatmap', href: '/tools/habits', tag: 'DAILY' },
  { id: 'reading', icon: BookOpen, title: 'Ном унших', description: 'Номын сан · Хуудас · Ишлэл', href: '/tools/reading', tag: 'READ' },
  { id: 'subscriptions', icon: CreditCard, title: 'Subscription', description: 'Сарын төлбөр · Сунгалт', href: '/tools/subscriptions', tag: 'MONEY' },
  { id: 'devtools', icon: SquareTerminal, title: 'Developer Toolkit', description: 'JSON · Regex · JWT · Hash', href: '/tools/devtools', tag: 'DEV' },
  { id: 'snippets', icon: Braces, title: 'Snippet', description: 'SQL · Python · JS · CSS', href: '/tools/snippets', tag: 'DEV' },
  { id: 'office', icon: Building2, title: 'AI компани', description: 'Менежер · Ажилтан · 3D оффис', href: '/tools/office', tag: 'AI' },
  { id: 'newyear', icon: TreePine, title: 'Шинэ жилийн гацуур', description: 'Усалж амьд байлга · Хүсэл · Салют', href: '/tools/newyear', tag: '2027' },
  { id: 'voice', icon: Mic, title: 'Дуулдаг синт', description: 'Үг бич · Шинэ жилийн дуу · WAV', href: '/tools/voice', tag: 'MUSIC' },
  { id: 'vision', icon: Heart, title: 'Vision Board 2026', description: 'Хосоороо · 6 алхам · Wallpaper', href: '/tools/vision', tag: 'US' },
  { id: 'photobooth', icon: Camera, title: 'Photobooth', description: 'Хоёулаа · Камер · Тууз', href: '/tools/photobooth', tag: 'US' },
  { id: 'decide', icon: Dices, title: 'Шийдвэр гаргагч', description: 'Жинтэй сонголтын хүрд', href: '/tools/decide', tag: 'FUN' },
  { id: 'clock', icon: Globe2, title: 'Дэлхийн цаг', description: 'Цагийн бүс · Хөрвүүлэх', href: '/tools/clock', tag: 'TIME' },
  { id: 'typing', icon: Keyboard, title: 'Шивэлт', description: 'WPM · Нарийвчлал · Англи өгүүлбэр', href: '/tools/typing', tag: 'SKILL' },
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
