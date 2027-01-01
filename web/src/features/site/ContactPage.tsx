'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, Check, CheckCircle2, Copy, Globe2, Languages, Loader2, Mail } from 'lucide-react';
import { useExperience } from '@/features/portfolio/context/ExperienceContext';
import { EASE, Reveal } from './motion';
import { toDate, useExtras, useProfile, yearsOfExperience } from './data';
import { PageGrid, SiteData, SiteFooter, TopGlow } from './shared';

const field = 'w-full rounded-[10px] border border-ink/12 bg-surface/80 px-3.5 py-2.5 text-[13px] outline-none transition placeholder:text-ink/35 focus:border-brand/60 focus:ring-2 focus:ring-brand/15';

export default function ContactPage() {
  return (
    <SiteData>
      <ContactInner />
    </SiteData>
  );
}

function ContactInner() {
  const { profile } = useProfile();
  const { extras } = useExtras();
  const { experiences } = useExperience();
  const jobs = useMemo(
    () => experiences.map(e => ({ ...e, start: toDate(e.startDate), end: e.current ? null : toDate(e.endDate) })).sort((a, b) => (b.start?.getTime() ?? 0) - (a.start?.getTime() ?? 0)),
    [experiences]
  );
  const current = jobs.find(j => j.current);
  const years = Math.floor(yearsOfExperience(jobs));
  const companies = new Set(jobs.map(j => j.company.trim().toLowerCase()).filter(Boolean)).size;

  return (
    <div className="relative isolate overflow-x-clip">
      <PageGrid />
      <TopGlow />
      <section className="mx-auto max-w-3xl px-5 pb-16 pt-16 sm:px-8 md:pt-24">
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="text-xl font-bold">
          Холбоо барих
        </motion.h1>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}>
          <MessageForm email={profile.email} />
        </motion.div>
        {profile.email && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }}>
            <div aria-hidden className="my-8 h-px bg-linear-to-r from-transparent via-ink/15 to-transparent" />
            <EmailRow email={profile.email} />
          </motion.div>
        )}
      </section>

      <section className="relative mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-6 -z-10 h-64 [background-image:linear-gradient(color-mix(in_srgb,var(--ink)_7%,transparent)_2px,transparent_2px),linear-gradient(90deg,color-mix(in_srgb,var(--ink)_7%,transparent)_2px,transparent_2px)] [background-size:100px_100px] [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
        <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-[1.2fr_0.8fr_1.6fr]">
          <InfoCard icon={Briefcase} title="Одоогийн ажил" delay={0}>
            {current ? (
              <>
                <p className="font-semibold">{current.title}</p>
                <p className="text-brand">{current.company}</p>
              </>
            ) : (
              <p>{extras.status || 'Шинэ боломжид нээлттэй'}</p>
            )}
          </InfoCard>
          <InfoCard icon={Languages} title="Хэл" delay={0.08}>
            {extras.languages.length ? (
              <ul className="space-y-1">
                {extras.languages.map(l => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            ) : (
              <p>Монгол</p>
            )}
          </InfoCard>
          <InfoCard icon={Globe2} title="Туршлага" delay={0.16}>
            {jobs.length ? (
              <p>
                <b className="text-2xl text-ink">{Math.max(1, years)}+</b> жил, <b className="text-ink">{companies}</b> байгууллагад
                {extras.location ? ` · ${extras.location}` : ''}
              </p>
            ) : (
              <p>{extras.location || 'Монгол Улс'}</p>
            )}
          </InfoCard>
        </div>
      </section>

      <SiteFooter profile={profile} />
    </div>
  );
}

function InfoCard({ icon: Icon, title, delay, children }: { icon: typeof Mail; title: string; delay: number; children: React.ReactNode }) {
  return (
    <Reveal delay={delay} className="rounded-2xl border border-ink/8 bg-surface p-6 shadow-[0_20px_60px_-30px_#000]">
      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-ink/20">
        <Icon className="h-4 w-4 text-ink/70" />
      </span>
      <h2 className="mt-6 text-2xl font-bold">{title}</h2>
      <div className="mt-3 text-[13px] leading-relaxed text-ink/65">{children}</div>
    </Reveal>
  );
}

function MessageForm({ email }: { email?: string }) {
  const [v, setV] = useState({ name: '', email: '', message: '', website: '' });
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.message || 'Илгээж чадсангүй.');
      setState('sent');
      setV({ name: '', email: '', message: '', website: '' });
    } catch (err) {
      setState('error');
      setError((err as Error).message);
    }
  };

  if (state === 'sent') {
    return (
      <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-10 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-400" />
        <p className="text-lg font-bold">Амжилттай илгээгдлээ</p>
        <p className="text-[13px] text-ink/65">Удахгүй {email ? 'имэйлээр' : ''} хариу бичнэ. Баярлалаа.</p>
        <button onClick={() => setState('idle')} className="mt-2 text-[12px] text-ink/55 underline underline-offset-4 hover:text-ink">
          Дахин бичих
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-[13px] font-semibold">Нэр</span>
          <input required maxLength={80} className={field} placeholder="Таны нэр" value={v.name} onChange={e => setV({ ...v, name: e.target.value })} />
        </label>
        <label className="block">
          <span className="mb-2 block text-[13px] font-semibold">Имэйл хаяг</span>
          <input required type="email" maxLength={160} className={field} placeholder="Хариу илгээх хаяг" value={v.email} onChange={e => setV({ ...v, email: e.target.value })} />
        </label>
      </div>
      <label className="block">
        <span className="mb-2 block text-[13px] font-semibold">Агуулга</span>
        <textarea required minLength={5} maxLength={3000} rows={4} className={field} placeholder="Асуулт, санал хүсэлтээ энд бичнэ үү" value={v.message} onChange={e => setV({ ...v, message: e.target.value })} />
      </label>
      {/* honeypot */}
      <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={v.website} onChange={e => setV({ ...v, website: e.target.value })} />
      {state === 'error' && <p className="text-[12.5px] text-amber-400">{error}</p>}
      <button type="submit" disabled={state === 'sending'} className="group flex w-full items-center justify-center gap-2 rounded-[10px] border border-ink/10 bg-surface py-3 text-[14px] font-bold transition hover:border-brand/50 hover:bg-brand/10 disabled:opacity-60">
        {state === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Захидал илгээх <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
      </button>
    </form>
  );
}

function EmailRow({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-3 rounded-[10px] border border-ink/10 bg-surface/80 py-2 pl-4 pr-2 text-[13px]">
      <Mail className="h-4 w-4 shrink-0 text-ink/60" />
      <span className="min-w-0 flex-1 truncate font-semibold">
        Имэйл:{' '}
        <a href={`mailto:${email}`} className="hover:text-brand">
          {email}
        </a>
      </span>
      <button
        onClick={() =>
          navigator.clipboard?.writeText(email).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          })
        }
        aria-label="Имэйл хуулах"
        className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#7c6cff]/70 transition hover:bg-[#7c6cff]/20"
      >
        {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}
