'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { WORKSPACE_NAV, isActive } from './nav';
import { openCommandPalette } from './CommandPalette';

const COLLAPSE_KEY = 'workspace-sidebar-collapsed';

/** Desktop sidebar for the private workspace (phones use the header menu). */
export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === '1');
    } catch {
      /* private mode */
    }
  }, []);

  const toggle = () => {
    setCollapsed(c => {
      try {
        localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1');
      } catch {
        /* private mode */
      }
      return !c;
    });
  };

  return (
    <aside
      className={cn(
        'sticky top-20 hidden h-[calc(100vh-5rem)] shrink-0 flex-col border-r border-[#111]/15 bg-[#f3f1ee]/80 backdrop-blur-sm transition-[width] duration-300 lg:flex',
        collapsed ? 'w-16' : 'w-60'
      )}
      aria-label="Workspace"
    >
      <div className="flex items-center gap-1 p-2">
        <button
          type="button"
          onClick={openCommandPalette}
          className={cn(
            'flex h-9 min-w-0 flex-1 items-center gap-2 border border-[#111]/15 bg-white/70 px-2.5 text-xs text-[#111]/50 hover:border-[#111]/40',
            collapsed && 'justify-center px-0'
          )}
          title="Хайх (Ctrl+K)"
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden />
          {!collapsed && (
            <>
              <span className="flex-1 truncate text-left">Хайх, нэмэх…</span>
              <kbd className="font-mono text-[10px]">Ctrl K</kbd>
            </>
          )}
          {collapsed && <span className="sr-only">Хайх</span>}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-4">
        {WORKSPACE_NAV.map(group => (
          <div key={group.id} className="mt-4 first:mt-1">
            {!collapsed && (
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#111]/40">{group.title}</p>
            )}
            <ul className="space-y-0.5">
              {group.items.map(item => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      title={collapsed ? item.title : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group flex h-9 items-center gap-3 border-l-2 px-2.5 text-sm transition-colors',
                        active
                          ? 'border-[#c41212] bg-white text-[#111]'
                          : 'border-transparent text-[#111]/65 hover:bg-white/60 hover:text-[#111]',
                        collapsed && 'justify-center px-0'
                      )}
                    >
                      <Icon className={cn('h-4 w-4 shrink-0', active && 'text-[#c41212]')} aria-hidden />
                      {!collapsed && <span className="truncate">{item.title}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <button
        type="button"
        onClick={toggle}
        className="flex h-10 items-center justify-center gap-2 border-t border-[#111]/10 text-xs text-[#111]/50 hover:text-[#111]"
        aria-label={collapsed ? 'Цэсийг дэлгэх' : 'Цэсийг хураах'}
      >
        {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        {!collapsed && 'Хураах'}
      </button>
    </aside>
  );
}
