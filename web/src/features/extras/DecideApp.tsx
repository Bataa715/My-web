'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Dices, Plus, Save, Trash2, X } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { useSyncedState } from '@/hooks/use-synced-state';
import { fieldClass, ghostButton, iconButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import { weightedPick, type WeightedOption } from './model';

interface SavedList {
  name: string;
  options: WeightedOption[];
}

const COLORS = ['var(--brand)', '#475569', '#2563eb', '#15803d', '#b45309', '#7c3aed', '#0f766e', '#be185d'];
const START: WeightedOption[] = [
  { label: '', weight: 1 },
  { label: '', weight: 1 },
];

/** Weighted wheel of options; lists can be saved for reuse. */
export default function DecideApp() {
  const reduce = useReducedMotion();
  const [options, setOptions] = useState<WeightedOption[]>(START);
  const [saved, setSaved] = useSyncedState<SavedList[]>('decision-lists', []);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [listName, setListName] = useState('');

  const valid = options.filter(o => o.label.trim() && o.weight > 0);
  const total = valid.reduce((s, o) => s + o.weight, 0);

  // Wheel slices sized by weight.
  let acc = 0;
  const slices = valid.map((o, i) => {
    const start = (acc / total) * 360;
    acc += o.weight;
    const end = (acc / total) * 360;
    return { ...o, start, end, color: COLORS[i % COLORS.length] };
  });

  const spin = () => {
    const i = weightedPick(valid);
    if (i < 0) return;
    const s = slices[i];
    const mid = (s.start + s.end) / 2;
    // land the chosen slice under the pointer at the top
    const target = rotation - (rotation % 360) + 360 * 5 + (360 - mid);
    setResult(null);
    setSpinning(true);
    setRotation(target);
    setTimeout(() => {
      setResult(i);
      setSpinning(false);
    }, reduce ? 0 : 3200);
  };

  const arc = (start: number, end: number) => {
    const r = 140;
    const p = (a: number) => [150 + r * Math.sin((a * Math.PI) / 180), 150 - r * Math.cos((a * Math.PI) / 180)];
    const [x1, y1] = p(start);
    const [x2, y2] = p(end);
    if (end - start >= 359.99) return `M150 10 A${r} ${r} 0 1 1 149.99 10 Z`;
    return `M150 150 L${x1} ${y1} A${r} ${r} 0 ${end - start > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;
  };

  return (
    <ToolPageShell title="Шийдвэр гаргагч" description="Сонголтуудаа жинтэй нь бичээд хүрдийг эргүүл. Жин их байх тусам магадлал өндөр." breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Шийдвэр гаргагч' }]}>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="border border-ink bg-surface/70 p-4">
          <ul className="space-y-2">
            {options.map((o, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="h-3 w-3 shrink-0" style={{ background: COLORS[i % COLORS.length] }} aria-hidden />
                <input value={o.label} onChange={e => setOptions(list => list.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} placeholder={`Сонголт ${i + 1}`} aria-label={`Сонголт ${i + 1}`} className={fieldClass} />
                <input type="number" min={0} max={100} value={o.weight} onChange={e => setOptions(list => list.map((x, j) => (j === i ? { ...x, weight: Math.max(0, Number(e.target.value) || 0) } : x)))} aria-label="Жин" title="Жин" className={cn(fieldClass, 'w-20')} />
                <button type="button" onClick={() => setOptions(list => list.filter((_, j) => j !== i))} disabled={options.length <= 2} className={iconButton} aria-label="Хасах"><X className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setOptions(l => [...l, { label: '', weight: 1 }])} disabled={options.length >= 12} className={ghostButton}><Plus className="h-3.5 w-3.5" /> Сонголт</button>
            <input value={listName} onChange={e => setListName(e.target.value)} placeholder="Жагсаалтын нэр" aria-label="Жагсаалтын нэр" className={cn(fieldClass, 'w-40 py-1.5')} />
            <button type="button" disabled={!listName.trim() || valid.length < 2} onClick={() => { setSaved(s => [...s.filter(x => x.name !== listName.trim()), { name: listName.trim(), options: valid }]); setListName(''); }} className={ghostButton}><Save className="h-3.5 w-3.5" /> Хадгалах</button>
          </div>
          {saved.length > 0 && (
            <div className="mt-4 border-t border-ink/10 pt-3">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/50">Хадгалсан жагсаалт</p>
              <ul className="flex flex-wrap gap-2">
                {saved.map(l => (
                  <li key={l.name} className="flex items-center border border-ink/20">
                    <button type="button" onClick={() => { setOptions(l.options); setResult(null); }} className="px-2.5 py-1 text-xs hover:text-brand">{l.name}</button>
                    <button type="button" onClick={() => setSaved(s => s.filter(x => x.name !== l.name))} className="px-1.5 text-ink/40 hover:text-brand" aria-label={`${l.name} устгах`}><Trash2 className="h-3 w-3" /></button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="flex flex-col items-center gap-4">
          <div className="relative w-full max-w-[320px]">
            <div className="absolute left-1/2 top-0 z-10 h-0 w-0 -translate-x-1/2 border-x-[10px] border-t-[18px] border-x-transparent border-t-ink" aria-hidden />
            <motion.svg viewBox="0 0 300 300" className="w-full" animate={{ rotate: rotation }} transition={{ duration: reduce ? 0 : 3.2, ease: [0.2, 0.8, 0.2, 1] }} role="img" aria-label="Сонголтын хүрд">
              {slices.length === 0 ? (
                <circle cx="150" cy="150" r="140" fill="none" stroke="var(--ink)" strokeOpacity={0.2} strokeDasharray="6 6" />
              ) : (
                slices.map((s, i) => (
                  <g key={i}>
                    <path d={arc(s.start, s.end)} fill={s.color} fillOpacity={0.9} stroke="var(--paper)" strokeWidth={2} />
                    <text
                      x="150"
                      y="58"
                      transform={`rotate(${(s.start + s.end) / 2} 150 150)`}
                      textAnchor="middle"
                      fontSize="12"
                      fill="#fff"
                    >
                      {s.label.slice(0, 14)}
                    </text>
                  </g>
                ))
              )}
            </motion.svg>
          </div>
          <button type="button" onClick={spin} disabled={valid.length < 2 || spinning} className={primaryButton}><Dices className="h-4 w-4" /> Эргүүлэх</button>
          <p className="min-h-[2rem] text-center text-2xl" aria-live="polite" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
            {result !== null && valid[result] ? valid[result].label : valid.length < 2 ? <span className="text-sm text-ink/50">Дор хаяж 2 сонголт бичнэ үү.</span> : ''}
          </p>
          {result !== null && total > 0 && <p className="text-xs text-ink/50">Магадлал: {Math.round((valid[result].weight / total) * 100)}%</p>}
        </section>
      </div>
    </ToolPageShell>
  );
}
