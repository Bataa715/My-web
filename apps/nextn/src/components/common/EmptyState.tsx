import type { LucideIcon } from 'lucide-react';

/**
 * Quiet placeholder for a home-page list that has no entries yet.
 * Matches the portal look: hairline frame, small caps label, muted copy.
 */
export default function EmptyState({
  icon: Icon,
  label,
  text,
}: {
  icon: LucideIcon;
  label: string;
  text: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 border border-dashed border-[#111]/20 px-6 py-14 text-center">
      <Icon className="h-6 w-6 text-[#c41212]/70" strokeWidth={1.5} aria-hidden />
      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#111]/45">
        {label}
      </span>
      <p className="max-w-sm text-sm text-[#111]/55">{text}</p>
    </div>
  );
}
