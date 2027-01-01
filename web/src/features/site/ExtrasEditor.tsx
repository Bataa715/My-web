'use client';

import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { planStatus, type Cert, type PlanStatus, type SiteExtras } from '@/lib/site-extras';

const PREFIX: Record<PlanStatus, string> = { done: '+ ', doing: '~ ', always: '* ', planned: '' };
const parsePlan = (l: string) => {
  const m = l.match(/^([+✓x~*])\s+(.+)$/i);
  const status: PlanStatus = !m ? 'planned' : m[1] === '~' ? 'doing' : m[1] === '*' ? 'always' : 'done';
  return { text: m ? m[2] : l, done: status === 'done', status };
};

const input = 'w-full border border-ink/20 bg-paper px-3 py-2 text-sm outline-none focus:border-ink';
const list = (s: string) =>
  s
    .split(/[,\n]/)
    .map(x => x.trim())
    .filter(Boolean);

const lines = (s: string) =>
  s
    .split('\n')
    .map(x => x.trim())
    .filter(Boolean);

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/55">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-ink/45">{hint}</span>}
    </label>
  );
}

/** Owner-only editor for the portfolio details that live outside the profile. */
export default function ExtrasEditor({ value, onSave, onClose, githubFallback }: { value: SiteExtras; onSave: (v: SiteExtras) => Promise<void>; onClose: () => void; githubFallback: string }) {
  const [v, setV] = useState<SiteExtras>(value);
  const [skills, setSkills] = useState(value.skills.join(', '));
  const [langs, setLangs] = useState(value.languages.join(', '));
  const [day, setDay] = useState(value.day.map(d => `${d.time} ${d.label}`).join('\n'));
  const [plans, setPlans] = useState(value.plans.map(p => `${PREFIX[planStatus(p)]}${p.text}`).join('\n'));
  const [favs, setFavs] = useState(value.favorites.map(f => [f.title, f.image, f.kind].filter(Boolean).join(' | ')).join('\n'));
  const [counters, setCounters] = useState(value.counters.map(c => `${c.label}: ${c.value}`).join('\n'));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof SiteExtras>(k: K, x: SiteExtras[K]) => setV(p => ({ ...p, [k]: x }));
  const setCert = (i: number, patch: Partial<Cert>) => set('certifications', v.certifications.map((c, k) => (k === i ? { ...c, ...patch } : c)));

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await onSave({
        ...v,
        skills: list(skills),
        languages: list(langs),
        day: lines(day).map(l => {
          const m = l.match(/^(\d{1,2}[:.]\d{2}(?:\s*[AaPp][Mm])?)\s+(.+)$/);
          return m ? { time: m[1], label: m[2] } : { time: '', label: l };
        }),
        plans: lines(plans).map(parsePlan),
        favorites: lines(favs).map(l => {
          const [title = '', image = '', kind = ''] = l.split('|').map(x => x.trim());
          return { title, image, kind };
        }),
        counters: lines(counters)
          .map(l => l.match(/^(.+?)\s*[:：]\s*(.+)$/))
          .filter((m): m is RegExpMatchArray => !!m)
          .map(m => ({ label: m[1], value: m[2] })),
      });
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal aria-label="Портфолио засах" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-2xl border border-ink bg-surface text-ink shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink/15 px-5 py-4">
          <h2 className="text-base font-bold">Портфолио засах</h2>
          <button onClick={onClose} aria-label="Хаах" className="p-1 text-ink/60 hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto p-5">
          <p className="text-[12.5px] text-ink/60">Нэр, зураг, имэйл, туршлага, боловсролыг «Миний тухай» хуудаснаас засна. Энд зөвхөн портфолиогийн нэмэлт мэдээлэл байна.</p>
          <Field label="Гарчиг (·-ээр тусгаарла)" hint="Жишээ: Data Analyst · Auditor · Full Stack Developer">
            <input className={input} value={v.headline} onChange={e => set('headline', e.target.value)} />
          </Field>
          <Field label="Товч танилцуулга">
            <textarea rows={3} className={input} value={v.tagline} onChange={e => set('tagline', e.target.value)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Байршил">
              <input className={input} value={v.location} onChange={e => set('location', e.target.value)} placeholder="Улаанбаатар, Монгол" />
            </Field>
            <Field label="Төлөв" hint="Жишээ: Шинэ боломжид нээлттэй">
              <input className={input} value={v.status} onChange={e => set('status', e.target.value)} />
            </Field>
          </div>
          <Field label="GitHub" hint={githubFallback ? `Хоосон бол профайлынх: ${githubFallback}` : 'Хэрэглэгчийн нэр эсвэл github.com/… холбоос'}>
            <input className={input} value={v.github} onChange={e => set('github', e.target.value)} />
          </Field>
          <Field label="Ур чадвар (таслалаар)" hint="SQL, Power BI, Python, Excel, React, Node.js, …">
            <textarea rows={2} className={input} value={skills} onChange={e => setSkills(e.target.value)} />
          </Field>
          <Field label="Хэл (таслалаар)" hint="Монгол (төрөлх), English (B2), …">
            <input className={input} value={langs} onChange={e => setLangs(e.target.value)} />
          </Field>

          <p className="mt-2 border-t border-ink/15 pt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-brand">Хувийн амьдрал хуудас</p>
          <Field label="Хоч нэр" hint="Хувийн хуудасны гарчигт гарна. Хоосон бол нэрийн эхний үг.">
            <input className={input} value={v.nickname} onChange={e => set('nickname', e.target.value)} />
          </Field>
          <Field label="Миний өдөр (мөр бүрт: цаг үйлдэл)" hint="06:00 Сэрэх ↵ 09:00 Ажил ↵ 19:00 Спорт">
            <textarea rows={4} className={input} value={day} onChange={e => setDay(e.target.value)} />
          </Field>
          <Field label="Зорилгууд (мөр бүрт нэг)" hint="“+ ” дууссан · “~ ” үргэлжилж буй · “* ” үргэлж · тэмдэггүй бол төлөвлөсөн">
            <textarea rows={4} className={input} value={plans} onChange={e => setPlans(e.target.value)} />
          </Field>
          <Field label="Тоолуур (мөр бүрт: нэр: тоо)" hint="Уншсан ном: 40 ↵ Үзсэн кино: 200 ↵ Очсон улс: 5">
            <textarea rows={3} className={input} value={counters} onChange={e => setCounters(e.target.value)} />
          </Field>
          <Field label="Дуртай ном, кино, тоглоом (мөр бүрт: нэр | зургийн https холбоос | төрөл)" hint="Dune | https://…/dune.jpg | Ном">
            <textarea rows={4} className={input} value={favs} onChange={e => setFavs(e.target.value)} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Дуртай дуу">
              <input className={input} value={v.song.title} onChange={e => set('song', { ...v.song, title: e.target.value })} />
            </Field>
            <Field label="Дуучин">
              <input className={input} value={v.song.artist} onChange={e => set('song', { ...v.song, artist: e.target.value })} />
            </Field>
            <Field label="Дууны холбоос" hint="mp3 эсвэл YouTube/Spotify (https)">
              <input className={input} value={v.song.url} onChange={e => set('song', { ...v.song, url: e.target.value })} />
            </Field>
            <Field label="Хавтасны зураг (https)">
              <input className={input} value={v.song.cover} onChange={e => set('song', { ...v.song, cover: e.target.value })} />
            </Field>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/55">Гэрчилгээ</span>
              <button onClick={() => set('certifications', [...v.certifications, { name: '', issuer: '', year: '', url: '' }])} className="inline-flex items-center gap-1 border border-ink/20 px-2.5 py-1 text-[12px] hover:border-ink">
                <Plus className="h-3.5 w-3.5" /> Нэмэх
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {v.certifications.map((c, i) => (
                <div key={i} className="grid gap-2 border border-ink/12 bg-paper p-3 sm:grid-cols-[2fr_1.4fr_0.7fr_auto]">
                  <input className={input} placeholder="IBM Full Stack Software Developer" value={c.name} onChange={e => setCert(i, { name: e.target.value })} />
                  <input className={input} placeholder="IBM · Coursera" value={c.issuer} onChange={e => setCert(i, { issuer: e.target.value })} />
                  <input className={input} placeholder="2025" value={c.year} onChange={e => setCert(i, { year: e.target.value })} />
                  <button onClick={() => set('certifications', v.certifications.filter((_, k) => k !== i))} aria-label="Устгах" className="flex items-center justify-center border border-ink/15 px-2 text-ink/50 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <input className={`${input} sm:col-span-4`} placeholder="Баталгаажуулах холбоос (Credly, Coursera…)" value={c.url} onChange={e => setCert(i, { url: e.target.value })} />
                </div>
              ))}
              {!v.certifications.length && <p className="text-[12px] text-ink/45">Одоогоор гэрчилгээ алга.</p>}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-ink/15 px-5 py-4">
          {error && <p className="mr-auto text-[12.5px] text-red-600">{error}</p>}
          <button onClick={onClose} className="border border-ink/20 px-4 py-2 text-[13px]">
            Болих
          </button>
          <button onClick={submit} disabled={busy} className="bg-ink px-5 py-2 text-[13px] font-semibold text-paper disabled:opacity-50">
            {busy ? 'Хадгалж байна…' : 'Хадгалах'}
          </button>
        </div>
      </div>
    </div>
  );
}
