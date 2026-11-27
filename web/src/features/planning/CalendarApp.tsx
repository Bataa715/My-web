'use client';

import { useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Download, Flag, Upload, ListChecks, Loader2, Plus, Repeat, Trash2 } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { useCollection } from '@/hooks/use-collection';
import { useToast } from '@/hooks/use-toast';
import { useUserCollection } from '@/features/dashboard/data';
import { dayKey } from '@/features/study/dates';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Chip, fieldClass, ghostButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import {
  CATEGORIES,
  addDays,
  fromKey,
  isDuplicate,
  monthGrid,
  occurrences,
  sortByTime,
  toEvent,
  toIcs,
  parseIcs,
  weekDays,
  type CalendarEvent,
  type Category,
  type Recurrence,
} from './calendar-model';
import { toGoal } from './goals-model';

type View = 'month' | 'week' | 'day';
const WEEKDAYS = ['Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя', 'Ня'];
const color = (c: Category) => CATEGORIES.find(x => x.id === c)?.color ?? 'var(--brand)';

interface Item {
  key: string;
  title: string;
  start: string;
  kind: 'event' | 'task' | 'goal';
  color: string;
  event?: CalendarEvent;
  repeating?: boolean;
}

export default function CalendarApp() {
  const { items: events, loading, add, update, remove } = useCollection<CalendarEvent>('events', toEvent);
  const todos = useUserCollection('todos', true);
  const goals = useUserCollection('goals', true);
  const { toast } = useToast();
  const today = dayKey();
  const [view, setView] = useState<View>('month');
  const [anchor, setAnchor] = useState(today);
  const [editing, setEditing] = useState<Partial<CalendarEvent> | null>(null);

  const days = useMemo(() => (view === 'month' ? monthGrid(anchor).flat() : view === 'week' ? weekDays(anchor) : [anchor]), [view, anchor]);
  const from = days[0];
  const to = days[days.length - 1];

  /** Everything that happens on each visible day: events (with repeats), task deadlines, goal deadlines. */
  const byDay = useMemo(() => {
    const map = new Map<string, Item[]>();
    const push = (d: string, it: Item) => map.set(d, [...(map.get(d) ?? []), it]);
    for (const ev of events)
      for (const d of occurrences(ev, from, to))
        push(d, { key: `${ev.id}:${d}`, title: ev.title, start: ev.start, kind: 'event', color: color(ev.category), event: ev, repeating: ev.recurrence !== 'none' });
    for (const t of todos.docs) {
      const due = String(t.data.dueDate ?? '');
      if (due >= from && due <= to && !t.data.completed) push(due, { key: `t${t.id}`, title: String(t.data.task ?? ''), start: '', kind: 'task', color: '#b45309' });
    }
    for (const g of goals.docs.map(d => toGoal(d.id, d.data)))
      if (g.deadline >= from && g.deadline <= to && g.status !== 'done') push(g.deadline, { key: `g${g.id}`, title: `Зорилго: ${g.title}`, start: '', kind: 'goal', color: '#7c3aed' });
    for (const [d, list] of map) map.set(d, sortByTime(list));
    return map;
  }, [events, todos.docs, goals.docs, from, to]);

  const move = (dir: 1 | -1) => {
    if (view === 'day') setAnchor(a => addDays(a, dir));
    else if (view === 'week') setAnchor(a => addDays(a, dir * 7));
    else {
      const d = fromKey(anchor);
      setAnchor(dayKey(new Date(d.getFullYear(), d.getMonth() + dir, 1, 12)));
    }
  };

  const title = (() => {
    const a = fromKey(anchor);
    if (view === 'month') return `${a.getFullYear()} оны ${a.getMonth() + 1}-р сар`;
    if (view === 'week') return `${from} — ${to}`;
    return a.toLocaleDateString('mn-MN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  })();

  const save = async (e: Partial<CalendarEvent>) => {
    const data = {
      title: (e.title ?? '').trim(),
      date: e.date ?? anchor,
      start: e.start ?? '',
      end: e.end ?? '',
      category: (e.category ?? 'personal') as Category,
      recurrence: (e.recurrence ?? 'none') as Recurrence,
      until: e.until ?? '',
      notes: e.notes ?? '',
    };
    if (!data.title) return;
    if (data.end && data.start && data.end < data.start) {
      toast({ title: 'Дуусах цаг эхлэх цагаас өмнө байна', variant: 'destructive' });
      return;
    }
    if (isDuplicate(events, data, e.id)) {
      toast({ title: 'Ийм үйл явдал аль хэдийн байна', description: `${data.date} ${data.start}`, variant: 'destructive' });
      return;
    }
    if (e.id) update(e.id, data, true);
    else await add(data);
    setEditing(null);
  };

  const fileRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const importIcs = async (file: File) => {
    if (file.size > 5_000_000) {
      toast({ title: 'Файл хэт том байна (5MB хүртэл)', variant: 'destructive' });
      return;
    }
    setImporting(true);
    try {
      const parsed = parseIcs(await file.text(), 1000);
      const known: Pick<CalendarEvent, 'id' | 'title' | 'date' | 'start'>[] = [...events];
      let added = 0;
      let skipped = 0;
      for (const ev of parsed) {
        if (isDuplicate(known, ev)) {
          skipped++;
          continue;
        }
        await add(ev);
        known.push({ id: `new-${added}`, title: ev.title, date: ev.date, start: ev.start });
        added++;
      }
      toast({
        title: parsed.length ? `${added} үйл явдал нэмэгдлээ` : 'Файлд үйл явдал олдсонгүй',
        description: skipped ? `${skipped} давхардсаныг алгаслаа` : undefined,
      });
    } catch {
      toast({ title: '.ics файлыг уншиж чадсангүй', variant: 'destructive' });
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const exportIcs = () => {
    const blob = new Blob([toIcs(events)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'myword-calendar.ics';
    a.click();
    URL.revokeObjectURL(url);
  };

  const DayCell = ({ d, tall }: { d: string; tall?: boolean }) => {
    const list = byDay.get(d) ?? [];
    const inMonth = view !== 'month' || fromKey(d).getMonth() === fromKey(anchor).getMonth();
    return (
      <div
        className={cn('flex min-w-0 flex-col border-b border-r border-ink/10 p-1.5', tall ? 'min-h-[50vh]' : 'min-h-[92px]', !inMonth && 'bg-ink/[0.03] text-ink/40')}
      >
        <div className="mb-1 flex items-center justify-between">
          <button type="button" onClick={() => { setAnchor(d); setView('day'); }} className={cn('h-6 w-6 text-xs tabular-nums', d === today && 'bg-brand text-white')} aria-label={`${d} өдрийг нээх`}>
            {fromKey(d).getDate()}
          </button>
          <button type="button" onClick={() => setEditing({ date: d })} className="text-ink/30 hover:text-brand" aria-label={`${d} өдөрт нэмэх`}><Plus className="h-3.5 w-3.5" /></button>
        </div>
        <ul className="space-y-0.5">
          {list.slice(0, tall ? 50 : 3).map(it => (
            <li key={it.key}>
              <button
                type="button"
                disabled={it.kind !== 'event'}
                onClick={() => it.event && setEditing(it.event)}
                className="flex w-full items-center gap-1 truncate px-1 py-0.5 text-left text-[11px] text-white disabled:cursor-default"
                style={{ background: it.color }}
                title={it.title}
              >
                {it.kind === 'task' && <ListChecks className="h-3 w-3 shrink-0" />}
                {it.kind === 'goal' && <Flag className="h-3 w-3 shrink-0" />}
                {it.repeating && <Repeat className="h-3 w-3 shrink-0" />}
                {it.start && <span className="tabular-nums opacity-80">{it.start}</span>}
                <span className="truncate">{it.title}</span>
              </button>
            </li>
          ))}
          {!tall && list.length > 3 && <li className="px-1 text-[10px] text-ink/50">+{list.length - 3}</li>}
        </ul>
      </div>
    );
  };

  return (
    <ToolPageShell title="Календарь" description="Үйл явдал, давтагдах хуваарь, даалгаврын болон зорилгын хугацаа — нэг дор." breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Календарь' }]} className="max-w-6xl">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => move(-1)} className={ghostButton} aria-label="Өмнөх"><ChevronLeft className="h-4 w-4" /></button>
        <button type="button" onClick={() => setAnchor(today)} className={ghostButton}>Өнөөдөр</button>
        <button type="button" onClick={() => move(1)} className={ghostButton} aria-label="Дараах"><ChevronRight className="h-4 w-4" /></button>
        <h2 className="min-w-0 flex-1 truncate px-2 text-lg" aria-live="polite">{title}</h2>
        <div className="flex gap-1.5">
          {(['month', 'week', 'day'] as const).map(v => <Chip key={v} active={view === v} onClick={() => setView(v)}>{{ month: 'Сар', week: '7 хоног', day: 'Өдөр' }[v]}</Chip>)}
        </div>
        <input ref={fileRef} type="file" accept=".ics,text/calendar" className="hidden" onChange={e => e.target.files?.[0] && importIcs(e.target.files[0])} />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={importing} className={ghostButton} title="Google, Apple, Outlook-оос татсан .ics файлаа оруулах">{importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Импорт</button>
        <button type="button" onClick={exportIcs} disabled={!events.length} className={ghostButton} title=".ics файлаар татах (Google, Apple, Outlook-д оруулж болно)"><Download className="h-3.5 w-3.5" /> .ics</button>
        <button type="button" onClick={() => setEditing({ date: anchor })} className={primaryButton}><Plus className="h-4 w-4" /> Нэмэх</button>
      </div>

      <div className="mb-3 flex flex-wrap gap-3 text-[11px] text-ink/60">
        {CATEGORIES.map(c => <span key={c.id} className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5" style={{ background: c.color }} />{c.label}</span>)}
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 bg-[#b45309]" />Даалгаврын хугацаа</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 bg-[#7c3aed]" />Зорилгын хугацаа</span>
      </div>

      {loading ? (
        <div className="flex justify-center py-24"><Loader2 className="h-6 w-6 animate-spin text-brand" aria-label="Ачаалж байна" /></div>
      ) : (
        <div className="overflow-x-auto border-l border-t border-ink/20 bg-surface/70">
          {view !== 'day' && (
            <div className="grid min-w-[640px] grid-cols-7 border-b border-ink/15">
              {WEEKDAYS.map((w, i) => <div key={w} className="border-r border-ink/10 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/50">{view === 'week' ? `${w} ${fromKey(days[i]).getDate()}` : w}</div>)}
            </div>
          )}
          <div className={cn('grid', view === 'day' ? 'grid-cols-1' : 'min-w-[640px] grid-cols-7')}>
            {days.map(d => <DayCell key={d} d={d} tall={view !== 'month'} />)}
          </div>
        </div>
      )}
      {!loading && events.length === 0 && (
        <p className="mt-3 flex items-center gap-2 text-sm text-ink/55"><CalendarDays className="h-4 w-4" /> Үйл явдал алга. Өдөр дээрх «+» эсвэл «Нэмэх» товчоор нэмээрэй.</p>
      )}

      <EventDialog value={editing} onClose={() => setEditing(null)} onSave={save} onDelete={id => { void remove(id); setEditing(null); }} />
    </ToolPageShell>
  );
}

function EventDialog({ value, onClose, onSave, onDelete }: { value: Partial<CalendarEvent> | null; onClose: () => void; onSave: (e: Partial<CalendarEvent>) => void; onDelete: (id: string) => void }) {
  const [draft, setDraft] = useState<Partial<CalendarEvent>>({});
  const [last, setLast] = useState<Partial<CalendarEvent> | null>(null);
  if (value !== last) {
    setLast(value);
    if (value) setDraft({ category: 'personal', recurrence: 'none', start: '', end: '', until: '', notes: '', title: '', ...value });
  }
  const set = (patch: Partial<CalendarEvent>) => setDraft(d => ({ ...d, ...patch }));

  return (
    <Dialog open={!!value} onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{draft.id ? 'Үйл явдал засах' : 'Шинэ үйл явдал'}</DialogTitle>
          <DialogDescription>Цагийг хоосон орхивол бүтэн өдрийн үйл явдал болно.</DialogDescription>
        </DialogHeader>
        <form onSubmit={e => { e.preventDefault(); onSave(draft); }} className="grid gap-3 sm:grid-cols-2">
          <input autoFocus value={draft.title ?? ''} onChange={e => set({ title: e.target.value })} placeholder="Гарчиг" aria-label="Гарчиг" required className={cn(fieldClass, 'sm:col-span-2')} />
          <label className="text-xs text-ink/60">Өдөр<input type="date" value={draft.date ?? ''} onChange={e => set({ date: e.target.value })} required className={cn(fieldClass, 'mt-1')} /></label>
          <label className="text-xs text-ink/60">Ангилал
            <select value={draft.category} onChange={e => set({ category: e.target.value as Category })} className={cn(fieldClass, 'mt-1')}>{CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
          </label>
          <label className="text-xs text-ink/60">Эхлэх<input type="time" value={draft.start ?? ''} onChange={e => set({ start: e.target.value })} className={cn(fieldClass, 'mt-1')} /></label>
          <label className="text-xs text-ink/60">Дуусах<input type="time" value={draft.end ?? ''} onChange={e => set({ end: e.target.value })} className={cn(fieldClass, 'mt-1')} /></label>
          <label className="text-xs text-ink/60">Давтамж
            <select value={draft.recurrence} onChange={e => set({ recurrence: e.target.value as Recurrence })} className={cn(fieldClass, 'mt-1')}>
              <option value="none">Давтахгүй</option><option value="daily">Өдөр бүр</option><option value="weekly">7 хоног бүр</option><option value="monthly">Сар бүр</option>
            </select>
          </label>
          {draft.recurrence !== 'none' && <label className="text-xs text-ink/60">Хүртэл (заавал биш)<input type="date" value={draft.until ?? ''} onChange={e => set({ until: e.target.value })} className={cn(fieldClass, 'mt-1')} /></label>}
          <textarea value={draft.notes ?? ''} onChange={e => set({ notes: e.target.value })} rows={2} placeholder="Тэмдэглэл" aria-label="Тэмдэглэл" className={cn(fieldClass, 'sm:col-span-2')} />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className={primaryButton}>Хадгалах</button>
            <button type="button" onClick={onClose} className={ghostButton}>Болих</button>
            {draft.id && <button type="button" onClick={() => onDelete(draft.id!)} className={cn(ghostButton, 'ml-auto hover:text-brand')}><Trash2 className="h-3.5 w-3.5" /> Устгах</button>}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
