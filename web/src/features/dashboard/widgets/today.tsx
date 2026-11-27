'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Plus } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { doc, getDoc } from '@/supabase/db';
import { openCommandPalette } from '@/features/workspace/CommandPalette';
import { WidgetCard } from '../WidgetCard';

const WEEKDAYS = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];

function greeting(hour: number) {
  if (hour < 5) return 'Шөнө оройтлоо';
  if (hour < 12) return 'Өглөөний мэнд';
  if (hour < 18) return 'Өдрийн мэнд';
  return 'Оройн мэнд';
}

export function TodayWidget() {
  const { firestore, user } = useSupabase();
  const [name, setName] = useState('');
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!firestore || !user) return;
    getDoc(doc(firestore, 'users', user.uid))
      .then(snap => snap.exists() && setName(String(snap.data()?.name ?? '').split(/\s+/)[0] ?? ''))
      .catch(() => {});
  }, [firestore, user]);

  return (
    <WidgetCard title="Өнөөдөр" icon={CalendarDays}>
      <div className="flex flex-1 flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-2xl sm:text-3xl" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
            {now ? greeting(now.getHours()) : ' '}
            {name && `, ${name}`}
          </p>
          {now && (
            <p className="mt-1 text-sm text-[#111]/55">
              {now.getFullYear()} оны {now.getMonth() + 1}-р сарын {now.getDate()}, {WEEKDAYS[now.getDay()]} ·{' '}
              {String(now.getHours()).padStart(2, '0')}:{String(now.getMinutes()).padStart(2, '0')}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={openCommandPalette}
          className="inline-flex items-center gap-2 self-start border border-[#111] px-3 py-2 text-xs hover:bg-[#111] hover:text-white sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden /> Хурдан нэмэх
          <kbd className="font-mono text-[10px] opacity-60">Ctrl K</kbd>
        </button>
      </div>
    </WidgetCard>
  );
}
