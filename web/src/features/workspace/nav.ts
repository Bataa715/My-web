import { Bot, Home, LayoutDashboard, Newspaper, Settings, Shapes, ShieldAlert, UserRound, type LucideIcon } from 'lucide-react';
import { TOOLS, type ToolEntry } from '@/lib/tools';

export interface NavItem {
  id: string;
  title: string;
  href: string;
  icon: LucideIcon;
  /** Extra words the command palette matches on */
  keywords?: string;
}

export interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

const tool = (id: string, keywords?: string): NavItem => {
  const t = TOOLS.find(x => x.id === id) as ToolEntry;
  return { id: t.id, title: t.title, href: t.href, icon: t.icon, keywords: [t.description, keywords].filter(Boolean).join(' ') };
};

/** Private workspace navigation, grouped the way the sidebar shows it. */
export const WORKSPACE_NAV: NavGroup[] = [
  {
    id: 'main',
    title: 'Ерөнхий',
    items: [
      { id: 'dashboard', title: 'Хянах самбар', href: '/dashboard', icon: LayoutDashboard, keywords: 'dashboard өнөөдөр analytics тайлан статистик report' },
      { id: 'assistant', title: 'MyWord AI', href: '/assistant', icon: Bot, keywords: 'ai assistant chat туслах асуух' },
      { id: 'news', title: 'Аюулгүй байдлын мэдээ', href: '/news', icon: ShieldAlert, keywords: 'security news cve vulnerability эмзэг байдал халдлага мэдээ' },
      { id: 'hub', title: 'Хэрэгслүүд', href: '/hub', icon: Shapes, keywords: 'tools hub хэрэгслүүд 3d' },
      { id: 'home', title: 'Портфолио', href: '/', icon: Home, keywords: 'portfolio нүүр home cv' },
      { id: 'about', title: 'Миний тухай', href: '/about', icon: UserRound, keywords: 'about me профайл боловсрол education hobby' },
      { id: 'blog', title: 'Блог', href: '/blog', icon: Newspaper, keywords: 'blog post нийтлэл бичих' },
      { id: 'settings', title: 'Тохиргоо', href: '/settings', icon: Settings, keywords: 'settings theme dark загвар өнгө' },
    ],
  },
  {
    id: 'learning',
    title: 'Суралцах',
    items: [tool('english', 'english'), tool('japanese', 'japanese nihongo'), tool('fullstack', 'coding код'), tool('cyber', 'security'), tool('trading', 'trade forex mt5 трейд')],
  },
  {
    id: 'make',
    title: 'Бүтээх',
    items: [tool('office', 'ai agent company компани агент оффис'), tool('voice', 'sing synth дуу хоолой vocal')],
  },
  {
    id: 'life',
    title: 'Амьдрал',
    items: [tool('pomodoro', 'focus timer'), tool('fitness', 'workout'), tool('clock', 'timezone world clock')],
  },
];

/** Everything, for the command palette (Ctrl+K). */
export const ALL_NAV_ITEMS: NavItem[] = WORKSPACE_NAV.flatMap(g => g.items);

export function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(href + '/');
}

/** Pages reached from the header menu (desktop dropdown and phone menu). */
export const ACCOUNT_LINKS: NavItem[] = ALL_NAV_ITEMS.filter(i => i.id === 'assistant' || i.id === 'settings');
