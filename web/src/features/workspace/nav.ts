import { BarChart3, Bot, Home, LayoutDashboard, Newspaper, Settings, UserRound, type LucideIcon } from 'lucide-react';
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
      { id: 'dashboard', title: 'Хянах самбар', href: '/dashboard', icon: LayoutDashboard, keywords: 'dashboard home өнөөдөр' },
      { id: 'assistant', title: 'MyWord AI', href: '/assistant', icon: Bot, keywords: 'ai assistant chat туслах асуух' },
      { id: 'analytics', title: 'Analytics', href: '/analytics', icon: BarChart3, keywords: 'analytics тайлан статистик report' },
      { id: 'home', title: 'Нүүр', href: '/', icon: Home, keywords: 'home нүүр хэрэгслүүд 3d' },
      { id: 'about', title: 'Миний тухай', href: '/about', icon: UserRound, keywords: 'about me профайл боловсрол education hobby' },
      { id: 'blog', title: 'Блог', href: '/blog', icon: Newspaper, keywords: 'blog post нийтлэл бичих' },
      { id: 'settings', title: 'Тохиргоо', href: '/settings', icon: Settings, keywords: 'settings theme dark загвар өнгө' },
    ],
  },
  {
    id: 'learning',
    title: 'Суралцах',
    items: [tool('english', 'english'), tool('japanese', 'japanese nihongo'), tool('fullstack', 'coding код'), tool('cyber', 'security')],
  },
  {
    id: 'make',
    title: 'Бүтээх',
    items: [tool('office', 'ai agent company компани агент оффис'), tool('poems', 'poem шүлэг'), tool('voice', 'sing synth дуу хоолой vocal'), tool('photobooth', 'photo booth camera зураг хос')],
  },
  {
    id: 'life',
    title: 'Амьдрал',
    items: [tool('pomodoro', 'focus timer'), tool('fitness', 'workout'), tool('clock', 'timezone world clock')],
  },
];

/** Everything, for the command palette (Ctrl+K). */
export const ALL_NAV_ITEMS: NavItem[] = WORKSPACE_NAV.flatMap(g => g.items);

/**
 * The sidebar only switches between the overview pages. Tools open as their
 * own full-screen pages (from the home page's tools section or Ctrl+K), and
 * AI / Settings live in the header menu.
 */
export const SIDEBAR_NAV: NavItem[] = ALL_NAV_ITEMS.filter(i => i.id === 'dashboard' || i.id === 'analytics');

/** Routes that render inside the sidebar shell for signed-in users. */
export function isWorkspacePath(pathname: string) {
  return SIDEBAR_NAV.some(i => pathname === i.href);
}

export function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(href + '/');
}

/** Pages reached from the header menu (desktop dropdown and phone menu). */
export const ACCOUNT_LINKS: NavItem[] = ALL_NAV_ITEMS.filter(i => i.id === 'analytics' || i.id === 'assistant' || i.id === 'settings');
