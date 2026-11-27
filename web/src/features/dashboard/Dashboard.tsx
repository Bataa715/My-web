'use client';

import { useState } from 'react';
import { Reorder, useDragControls } from 'framer-motion';
import { Eye, EyeOff, GripVertical, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useSyncedState } from '@/hooks/use-synced-state';
import { cn } from '@/lib/utils';
import { DEFAULT_LAYOUT, WIDGET_BY_ID, resolveWidgetLayout, type DashboardLayout } from './widgets';

const SPAN: Record<number, string> = { 1: '', 2: 'lg:col-span-2', 3: 'md:col-span-2 lg:col-span-3' };

/** Personal dashboard: real data from every tool, in an order the user chooses. */
export default function Dashboard() {
  const [saved, setSaved] = useSyncedState<DashboardLayout>('dashboard-layout', DEFAULT_LAYOUT);
  const [editing, setEditing] = useState(false);
  const layout = resolveWidgetLayout(saved);
  const visible = layout.order.filter(id => !layout.hidden.includes(id));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#c41212]">Workspace</p>
          <h1 className="mt-1 text-3xl sm:text-4xl" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
            Хянах самбар
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setEditing(e => !e)}
          aria-pressed={editing}
          className={cn(
            'inline-flex items-center gap-2 border px-3 py-2 text-xs transition-colors',
            editing ? 'border-[#c41212] bg-[#c41212] text-white' : 'border-[#111]/30 hover:border-[#111]'
          )}
        >
          {editing ? <X className="h-3.5 w-3.5" /> : <SlidersHorizontal className="h-3.5 w-3.5" />}
          {editing ? 'Дуусгах' : 'Самбар тохируулах'}
        </button>
      </div>

      {editing && <LayoutEditor layout={layout} onChange={setSaved} />}

      {visible.length === 0 ? (
        <p className="border border-dashed border-[#111]/30 p-10 text-center text-sm text-[#111]/55">
          Бүх widget нуугдсан байна. «Самбар тохируулах» дээр дарж буцааж нээнэ үү.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visible.map(id => {
            const w = WIDGET_BY_ID.get(id)!;
            return (
              <div key={id} className={cn('min-w-0', SPAN[w.span])}>
                <w.Component />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function LayoutEditor({ layout, onChange }: { layout: DashboardLayout; onChange: (l: DashboardLayout) => void }) {
  const toggle = (id: string) =>
    onChange({
      ...layout,
      hidden: layout.hidden.includes(id) ? layout.hidden.filter(x => x !== id) : [...layout.hidden, id],
    });

  return (
    <div className="mb-6 border border-[#111]/20 bg-white/80 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#111]/60">Чирж дарааллаа солино, нүдээр харуулах/нуухыг сонгоно. Өөрчлөлт шууд хадгалагдана.</p>
        <button
          type="button"
          onClick={() => onChange(DEFAULT_LAYOUT)}
          className="inline-flex items-center gap-1.5 text-xs text-[#111]/60 hover:text-[#c41212]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Анхны байдал
        </button>
      </div>
      <Reorder.Group axis="y" values={layout.order} onReorder={order => onChange({ ...layout, order })} className="grid gap-1.5">
        {layout.order.map((id, i) => (
          <EditorRow
            key={id}
            id={id}
            index={i}
            total={layout.order.length}
            hidden={layout.hidden.includes(id)}
            onToggle={() => toggle(id)}
            onMove={dir => {
              const order = [...layout.order];
              const j = i + dir;
              [order[i], order[j]] = [order[j], order[i]];
              onChange({ ...layout, order });
            }}
          />
        ))}
      </Reorder.Group>
    </div>
  );
}

function EditorRow({
  id,
  index,
  total,
  hidden,
  onToggle,
  onMove,
}: {
  id: string;
  index: number;
  total: number;
  hidden: boolean;
  onToggle: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const controls = useDragControls();
  const w = WIDGET_BY_ID.get(id)!;
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controls}
      className={cn('flex items-center gap-2 border border-[#111]/15 bg-white px-2 py-1.5 text-sm', hidden && 'opacity-50')}
    >
      <button
        type="button"
        onPointerDown={e => controls.start(e)}
        className="cursor-grab touch-none p-1 text-[#111]/40 active:cursor-grabbing"
        aria-label={`${w.title} чирэх`}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <span className="flex-1 truncate">{w.title}</span>
      {/* Keyboard alternative to dragging */}
      <button type="button" disabled={index === 0} onClick={() => onMove(-1)} className="px-1.5 text-[#111]/50 disabled:opacity-25" aria-label={`${w.title} дээш`}>
        ↑
      </button>
      <button type="button" disabled={index === total - 1} onClick={() => onMove(1)} className="px-1.5 text-[#111]/50 disabled:opacity-25" aria-label={`${w.title} доош`}>
        ↓
      </button>
      <button type="button" onClick={onToggle} className="p-1 text-[#111]/60 hover:text-[#c41212]" aria-pressed={!hidden} aria-label={hidden ? `${w.title} харуулах` : `${w.title} нуух`}>
        {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </Reorder.Item>
  );
}
