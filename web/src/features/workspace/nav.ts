import { BarChart3, Bot, Home, LayoutDashboard, Newspaper, Settings, type LucideIcon } from 'lucide-react';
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
      { id: 'home', title: 'Портфолио', href: '/', icon: Home, keywords: 'portfolio нүүр' },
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
    id: 'brain',
    title: 'Second Brain',
    items: [tool('notes', 'note markdown knowledge'), tool('journal', 'journal mood сэтгэл'), tool('ideas', 'idea inbox'), tool('bookmarks', 'link url'), tool('poems', 'poem шүлэг')],
  },
  {
    id: 'plan',
    title: 'Төлөвлөх',
    items: [tool('goals', 'goal milestone'), tool('office', 'ai agent company компани агент оффис'), tool('vision', 'vision board couple хос 2026'), tool('calendar', 'calendar event хуваарь'), tool('todo', 'task ажил')],
  },
  {
    id: 'life',
    title: 'Амьдрал',
    items: [tool('habits', 'habit'), tool('pomodoro', 'focus timer'), tool('finance', 'money мөнгө'), tool('fitness', 'workout'), tool('reading', 'book ном'), tool('subscriptions', 'subscription төлбөр')],
  },
  {
    id: 'dev',
    title: 'Хэрэгсэл',
    items: [tool('devtools', 'json base64 regex jwt hash uuid timestamp'), tool('snippets', 'snippet code sql python'), tool('typing', 'typing'), tool('photobooth', 'photo booth camera зураг хос'), tool('voice', 'sing synth дуу хоолой vocal'), tool('newyear', 'new year tree шинэ жил гацуур 2027'), tool('decide', 'random wheel'), tool('clock', 'timezone world clock')],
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
