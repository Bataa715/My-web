'use client';

import Link from 'next/link';
import { useSupabase } from '@/supabase';
import { ArrowRight, Lock } from 'lucide-react';
import { TOOLS } from '@/lib/tools';

export default function ToolsSection() {
  const { user } = useSupabase();
  return (
    <section
      id="tools"
      data-section="tools"
      className="relative scroll-mt-24 bg-[#f3f1ee] px-4 pb-24 pt-10 text-[#111] sm:px-8"
    >
      <h2 className="portal-title">Tools</h2>
      <p className="mt-6 text-center text-xs uppercase tracking-[0.2em] text-[#111]/60">
        {TOOLS.length} хэрэгсэл · хэл · код · бүтээмж
      </p>
      {!user && (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#111]/60">
          <Lock className="h-3.5 w-3.5" aria-hidden /> Хувийн хэрэгслүүд — ашиглахын тулд нэвтэрнэ.
        </p>
      )}
      <ul className="reveal-stagger mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2">
        {TOOLS.map((tool, i) => {
          const Icon = tool.icon;
          return (
            <li key={tool.id}>
              <Link
                href={tool.href}
                className="group relative flex h-full items-center gap-5 overflow-hidden border border-[#111] px-5 py-6 outline-none transition-colors duration-300 hover:border-[#c41212] hover:text-white focus-visible:border-[#c41212] focus-visible:text-white"
              >
                {/* Crimson fill that wipes in from the left on hover / focus */}
                <span
                  aria-hidden
                  className="absolute inset-0 -z-0 origin-left scale-x-0 bg-[#c41212] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                />
                <span className="relative flex h-11 w-11 shrink-0 items-center justify-center border border-current/20 transition-colors">
                  <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c41212] transition-colors group-hover:text-white/80 group-focus-visible:text-white/80">
                    <span className="tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    {tool.tag}
                  </span>
                  <span className="mt-1.5 block text-lg">{tool.title}</span>
                  <span className="mt-0.5 block truncate text-xs text-[#111]/60 transition-colors group-hover:text-white/75 group-focus-visible:text-white/75">
                    {tool.description}
                  </span>
                </span>
                <ArrowRight
                  className="relative h-5 w-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
