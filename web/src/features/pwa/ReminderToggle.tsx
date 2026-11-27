'use client';

import { useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useReminders } from './reminders';
import { ALERTS, SUBJECTS, type AlertKind, type ReminderSubject } from '@/lib/reminders';

/** Push reminder switch with times, subjects and agenda alerts. */
export default function ReminderToggle() {
  const { state, enable, disable, prefs, setPrefs, sendTest } = useReminders();
  const [open, setOpen] = useState(false);
  const [tested, setTested] = useState<'idle' | 'ok' | 'fail'>('idle');
  if (state === 'unsupported' || state === 'unconfigured') return null;
  if (state === 'denied') {
    return <p className="mt-4 text-xs text-ink/60">Мэдэгдэл хаалттай — браузерын тохиргооноос энэ сайтад зөвшөөрнө үү.</p>;
  }
  const on = state === 'on';
  const toggleIn = <T extends string>(list: T[], v: T) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v]);
  const chip = (active: boolean) =>
    cn('border px-2 py-1 text-[11px] transition-colors', active ? 'border-brand bg-brand text-white' : 'border-ink/25 hover:border-ink');
  return (
    <div className="mt-4 border border-ink/15 bg-surface px-4 py-3 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={state === 'busy'}
          onClick={on ? disable : enable}
          className={cn(
            'inline-flex items-center gap-1.5 border px-2 py-1 transition-colors disabled:opacity-50',
            on ? 'border-[#15803d] text-[#15803d]' : 'border-ink/30 hover:border-ink'
          )}
        >
          {on ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
          {on ? 'Сануулга асаалттай' : 'Компьютер / утсанд сануулга авах'}
        </button>
        <button type="button" onClick={() => setOpen(o => !o)} className="ml-auto text-ink/60 underline-offset-2 hover:underline">
          {open ? 'Хаах' : 'Тохиргоо'}
        </button>
      </div>
      {open && (
        <div className="mt-3 space-y-3 border-t border-ink/10 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-16 text-ink/60">Цаг</span>
            <button type="button" className={chip(prefs.slots.includes('morning'))} onClick={() => setPrefs({ ...prefs, slots: toggleIn(prefs.slots, 'morning') })}>
              ☀️ Өглөө 09:00
            </button>
            <button type="button" className={chip(prefs.slots.includes('evening'))} onClick={() => setPrefs({ ...prefs, slots: toggleIn(prefs.slots, 'evening') })}>
              🌙 Орой 20:00 (хичээллээгүй бол)
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-16 text-ink/60">Сэдэв</span>
            {(Object.keys(SUBJECTS) as ReminderSubject[]).map(k => (
              <button key={k} type="button" className={chip(prefs.subjects.includes(k))} onClick={() => setPrefs({ ...prefs, subjects: toggleIn(prefs.subjects, k) })}>
                {SUBJECTS[k].emoji} {SUBJECTS[k].label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-16 text-ink/60">Мөн</span>
            {(Object.keys(ALERTS) as AlertKind[]).map(k => (
              <button key={k} type="button" className={chip(prefs.alerts.includes(k))} onClick={() => setPrefs({ ...prefs, alerts: toggleIn(prefs.alerts, k) })}>
                {ALERTS[k].emoji} {ALERTS[k].label}
              </button>
            ))}
          </div>
          {on && (
            <button
              type="button"
              onClick={async () => setTested((await sendTest(prefs.slots[0] ?? 'evening')) ? 'ok' : 'fail')}
              className="border border-ink/30 px-2 py-1 hover:border-ink"
            >
              Туршилтын мэдэгдэл илгээх
            </button>
          )}
          {tested === 'ok' && <span className="ml-2 text-[#15803d]">Илгээлээ — дэлгэцийн буланд гарч ирнэ.</span>}
          {tested === 'fail' && <span className="ml-2 text-brand">Илгээж чадсангүй.</span>}
          <p className="text-ink/50">
            Компьютер дээр: Chrome/Edge-ээр сайтыг апп болгон суулгавал (хаягийн мөрний ⊕ товч) браузер хаалттай үед ч Windows/macOS-ийн мэдэгдэл ирнэ.
          </p>
        </div>
      )}
    </div>
  );
}
