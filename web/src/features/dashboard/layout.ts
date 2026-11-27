export interface DashboardLayout {
  order: string[];
  hidden: string[];
}

/** Saved layout → every known widget in order (new widgets go last, removed ones drop out). */
export function resolveLayout(saved: Partial<DashboardLayout> | null | undefined, ids: string[]): DashboardLayout {
  const known = (saved?.order ?? []).filter(id => ids.includes(id));
  return {
    order: [...known, ...ids.filter(id => !known.includes(id))],
    hidden: (saved?.hidden ?? []).filter(id => ids.includes(id)),
  };
}
