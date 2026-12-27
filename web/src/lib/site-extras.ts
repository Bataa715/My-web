import { z } from 'zod';

/**
 * Portfolio details that the profile document has no field for (certificates,
 * skills, headline, …). Public by design: shown to every visitor.
 */
const s = (n: number) => z.string().trim().max(n).catch('');

export const CertSchema = z.object({
  name: s(140),
  issuer: s(100),
  year: s(20),
  url: s(500),
});
export type Cert = z.infer<typeof CertSchema>;

export const DaySchema = z.object({ time: s(20), label: s(80) });
export const PlanSchema = z.object({ text: s(80), done: z.boolean().catch(false) });
export const CounterSchema = z.object({ label: s(40), value: s(20) });
export type DayItem = z.infer<typeof DaySchema>;
export type PlanItem = z.infer<typeof PlanSchema>;
export type CounterItem = z.infer<typeof CounterSchema>;

export const ExtrasSchema = z.object({
  headline: s(160),
  tagline: s(400),
  location: s(80),
  status: s(120),
  github: s(100),
  skills: z.array(s(40)).max(40).catch([]),
  languages: z.array(s(60)).max(10).catch([]),
  certifications: z.array(CertSchema).max(30).catch([]),
  /** Personal page */
  nickname: s(40),
  day: z.array(DaySchema).max(12).catch([]),
  plans: z.array(PlanSchema).max(16).catch([]),
  counters: z.array(CounterSchema).max(8).catch([]),
});
export type SiteExtras = z.infer<typeof ExtrasSchema>;

export const EMPTY_EXTRAS: SiteExtras = { headline: '', tagline: '', location: '', status: '', github: '', skills: [], languages: [], certifications: [], nickname: '', day: [], plans: [], counters: [] };

export function cleanExtras(v: unknown): SiteExtras {
  const r = ExtrasSchema.safeParse(v ?? {});
  const x = r.success ? r.data : EMPTY_EXTRAS;
  return {
    ...x,
    skills: x.skills.filter(Boolean),
    languages: x.languages.filter(Boolean),
    certifications: x.certifications.filter(c => c.name).map(c => ({ ...c, url: /^https?:\/\//.test(c.url) ? c.url : '' })),
    day: x.day.filter(d => d.label),
    plans: x.plans.filter(p => p.text),
    counters: x.counters.filter(c => c.label && c.value),
  };
}
