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
export const PLAN_STATUS = ['done', 'doing', 'planned', 'always'] as const;
export type PlanStatus = (typeof PLAN_STATUS)[number];
export const PlanSchema = z.object({ text: s(80), done: z.boolean().catch(false), status: z.enum(PLAN_STATUS).optional().catch(undefined) });
/** a book / film / anime / game / album the owner loves, shown as a cover strip */
export const FavoriteSchema = z.object({ title: s(80), image: s(500), kind: s(30) });
/** photos (and an optional note) for one year of the timeline */
export const JourneyYearSchema = z.object({ year: s(8), photos: z.array(s(500)).max(8).catch([]), note: s(400) });
/** one area of expertise card (IT audit, cyber security, …) */
/** a project card: my own, or an override for a GitHub repo (repo = its name) */
export const ProjectSchema = z.object({ id: s(40), repo: s(100), title: s(100), text: s(400), image: s(500), url: s(300), code: s(300), tags: z.array(s(30)).max(6).catch([]) });
export const ExpertiseSchema = z.object({ key: s(20), title: s(60), text: s(300), tags: z.array(s(30)).max(6).catch([]) });
export const SongSchema = z.object({ title: s(80), artist: s(80), url: s(500), cover: s(500) });
export const CounterSchema = z.object({ label: s(40), value: s(20) });
export type DayItem = z.infer<typeof DaySchema>;
export type PlanItem = z.infer<typeof PlanSchema>;
export type CounterItem = z.infer<typeof CounterSchema>;
export type Favorite = z.infer<typeof FavoriteSchema>;
export type Song = z.infer<typeof SongSchema>;
export type JourneyYear = z.infer<typeof JourneyYearSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Expertise = z.infer<typeof ExpertiseSchema>;

/** `done` predates `status`; older saves only have the flag. */
export const planStatus = (p: PlanItem): PlanStatus => p.status ?? (p.done ? 'done' : 'planned');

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
  favorites: z.array(FavoriteSchema).max(24).catch([]),
  song: SongSchema.catch({ title: '', artist: '', url: '', cover: '' }),
  /** Portfolio bento: the big picture and its caption */
  nowImage: s(500),
  nowTitle: s(160),
  journey: z.array(JourneyYearSchema).max(40).catch([]),
  expertise: z.array(ExpertiseSchema).max(8).catch([]),
  projects: z.array(ProjectSchema).max(60).catch([]),
  hiddenRepos: z.array(s(100)).max(200).catch([]),
});
export type SiteExtras = z.infer<typeof ExtrasSchema>;

export const EMPTY_EXTRAS: SiteExtras = { headline: '', tagline: '', location: '', status: '', github: '', skills: [], languages: [], certifications: [], nickname: '', day: [], plans: [], counters: [], favorites: [], song: { title: '', artist: '', url: '', cover: '' }, nowImage: '', nowTitle: '', journey: [], expertise: [], projects: [], hiddenRepos: [] };

const https = (u: string) => /^https:\/\//.test(u);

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
    favorites: x.favorites.filter(f => f.title && https(f.image)),
    nowImage: https(x.nowImage) ? x.nowImage : '',
    journey: x.journey.map(j => ({ ...j, photos: j.photos.filter(https) })).filter(j => j.year && (j.photos.length || j.note)),
    expertise: x.expertise.filter(e => e.title),
    projects: x.projects.filter(p => p.id && (p.title || p.repo)).map(p => ({ ...p, image: https(p.image) ? p.image : '', url: https(p.url) ? p.url : '', code: https(p.code) ? p.code : '' })),
    song: { ...x.song, url: https(x.song.url) ? x.song.url : '', cover: https(x.song.cover) ? x.song.cover : '' },
  };
}
