'use client';

import { useMemo, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw, X } from 'lucide-react';
import { iconButton } from '@/components/common/workspace-ui';
import { linkEdges, type Note } from './notes-model';
import { layoutGraph } from './graph-layout';

/**
 * Knowledge map: notes as nodes, solid lines for [[links]], dotted lines for
 * shared tags. Drag to pan, wheel or buttons to zoom, click a node to open it.
 */
export default function NoteGraph({ notes, onOpen, onClose }: { notes: Note[]; onOpen: (id: string) => void; onClose: () => void }) {
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);

  const { nodes, links, tagLinks } = useMemo(() => {
    const links = linkEdges(notes);
    const tagLinks: [string, string][] = [];
    for (let i = 0; i < notes.length; i++)
      for (let j = i + 1; j < notes.length; j++)
        if (notes[i].tags.some(t => notes[j].tags.includes(t))) tagLinks.push([notes[i].id, notes[j].id]);
    const pos = layoutGraph(notes.map(n => n.id), [...links, ...tagLinks]);
    const degree = new Map<string, number>();
    [...links, ...tagLinks].forEach(([a, b]) => {
      degree.set(a, (degree.get(a) ?? 0) + 1);
      degree.set(b, (degree.get(b) ?? 0) + 1);
    });
    return {
      nodes: notes.map(n => ({ note: n, ...pos.get(n.id)!, r: 6 + Math.min(8, (degree.get(n.id) ?? 0) * 1.5) })),
      links,
      tagLinks,
    };
  }, [notes]);

  const at = new Map(nodes.map(n => [n.note.id, n]));
  const zoom = (f: number) => setView(v => ({ ...v, k: Math.max(0.3, Math.min(3, v.k * f)) }));

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center gap-1 border-b border-ink/15 px-2 py-2 sm:px-4">
        <span className="px-2 text-[11px] text-ink/55">
          {notes.length} тэмдэглэл · {links.length} холбоос
        </span>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={() => zoom(1.25)} className={iconButton} aria-label="Томруулах"><Plus className="h-4 w-4" /></button>
          <button type="button" onClick={() => zoom(0.8)} className={iconButton} aria-label="Жижигрүүлэх"><Minus className="h-4 w-4" /></button>
          <button type="button" onClick={() => setView({ x: 0, y: 0, k: 1 })} className={iconButton} aria-label="Анхны байдал"><RotateCcw className="h-4 w-4" /></button>
          <button type="button" onClick={onClose} className={iconButton} aria-label="Хаах"><X className="h-4 w-4" /></button>
        </div>
      </div>
      {notes.length === 0 ? (
        <p className="p-10 text-center text-sm text-ink/55">Тэмдэглэл нэмэхэд энд холбоосын зураглал гарна.</p>
      ) : (
        <svg
          viewBox="-400 -300 800 600"
          className="min-h-[60vh] w-full flex-1 cursor-grab touch-none select-none bg-paper/60 active:cursor-grabbing"
          role="img"
          aria-label="Тэмдэглэлийн холбоосын зураглал"
          onWheel={e => zoom(e.deltaY < 0 ? 1.1 : 0.9)}
          onPointerDown={e => {
            (e.currentTarget as Element).setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
          }}
          onPointerMove={e => {
            const d = drag.current;
            if (d) setView(v => ({ ...v, x: d.vx + (e.clientX - d.x) / v.k, y: d.vy + (e.clientY - d.y) / v.k }));
          }}
          onPointerUp={() => (drag.current = null)}
        >
          <g transform={`scale(${view.k}) translate(${view.x} ${view.y})`}>
            {tagLinks.map(([a, b]) => (
              <line key={`t${a}${b}`} x1={at.get(a)!.x} y1={at.get(a)!.y} x2={at.get(b)!.x} y2={at.get(b)!.y} stroke="var(--ink)" strokeOpacity={0.12} strokeDasharray="3 4" />
            ))}
            {links.map(([a, b], i) => (
              <line key={`l${i}`} x1={at.get(a)!.x} y1={at.get(a)!.y} x2={at.get(b)!.x} y2={at.get(b)!.y} stroke="var(--brand)" strokeOpacity={0.55} strokeWidth={1.5} />
            ))}
            {nodes.map(n => (
              <g
                key={n.note.id}
                transform={`translate(${n.x} ${n.y})`}
                className="cursor-pointer"
                onPointerDown={e => e.stopPropagation()}
                onClick={() => onOpen(n.note.id)}
                role="button"
                tabIndex={0}
                aria-label={n.note.title || 'Гарчиггүй'}
                onKeyDown={e => e.key === 'Enter' && onOpen(n.note.id)}
              >
                <circle r={n.r} fill={n.note.pinned ? 'var(--brand)' : 'var(--ink)'} fillOpacity={0.85} />
                <text y={n.r + 12} textAnchor="middle" fontSize={11} fill="var(--ink)" fillOpacity={0.8}>
                  {(n.note.title || 'Гарчиггүй').slice(0, 24)}
                </text>
              </g>
            ))}
          </g>
        </svg>
      )}
    </div>
  );
}
