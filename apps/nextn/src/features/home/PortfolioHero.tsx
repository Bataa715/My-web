'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import TiltCard from '@/components/motion/TiltCard';
import { ArrowDown, ArrowRight, FileText, Github, Instagram, Facebook, Mail, PencilLine } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { doc, getDoc, updateDoc } from '@/supabase/db';
import { useEditMode } from '@/providers/EditModeContext';
import { PORTFOLIO_OWNER_ID, usePublicPortfolio } from '@/features/portfolio/public';
import type { UserProfile } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const EASE = [0.16, 1, 0.3, 1] as const;

type HeroProfile = Pick<
  UserProfile,
  | 'name'
  | 'bio'
  | 'profileImage'
  | 'greeting'
  | 'role'
  | 'github'
  | 'instagram'
  | 'facebook'
  | 'email'
  | 'cvUrl'
  | 'portfolioPublic'
>;

const EMPTY: HeroProfile = { name: '', bio: '', profileImage: '' };

/**
 * Personal portfolio hero: name, role, short intro, call-to-actions and links,
 * read from the user's profile (`users/<uid>`). Editable in edit mode.
 * Sits on the site-wide paper background; red is only an accent colour.
 */
export default function PortfolioHero() {
  const { firestore, user } = useSupabase();
  const { isEditMode } = useEditMode();
  const reduce = useReducedMotion();
  const [profile, setProfile] = useState<HeroProfile>(EMPTY);
  // Pointer parallax for the floating depth layers
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 40, damping: 16 });
  const smy = useSpring(my, { stiffness: 40, damping: 16 });
  const far = { x: useTransform(smx, v => v * -14), y: useTransform(smy, v => v * -10) };
  const mid = { x: useTransform(smx, v => v * -28), y: useTransform(smy, v => v * -20) };
  const near = { x: useTransform(smx, v => v * 44), y: useTransform(smy, v => v * 30) };
  const [loaded, setLoaded] = useState(false);

  const pub = usePublicPortfolio();

  useEffect(() => {
    if (!user && pub) {
      if (pub.status !== 'loading') {
        setProfile({ ...EMPTY, ...(pub.profile as HeroProfile | null) });
        setLoaded(true);
      }
      return;
    }
    if (!firestore || !user) return;
    let cancelled = false;
    getDoc(doc(firestore, 'users', user.uid))
      .then(snap => {
        if (!cancelled && snap.exists()) setProfile({ ...EMPTY, ...(snap.data() as HeroProfile) });
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, [firestore, user, pub]);

  const name = profile.name || user?.displayName || '';
  const greeting = profile.greeting || 'Сайн байна уу, би';
  const role = profile.role || 'Хөгжүүлэгч · Суралцагч';
  const bio =
    profile.bio ||
    'Программчлал, англи, япон хэлийг өдөр бүр сурч, өөрт хэрэгтэй хэрэгслүүдээ өөрөө бүтээдэг. Энд миний төслүүд, ур чадвар болон өдөр тутам ашигладаг хэрэгслүүд байна.';
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0]?.toUpperCase())
      .join('') || '進';

  const socials = [
    { href: profile.github, label: 'GitHub', icon: Github },
    { href: profile.instagram, label: 'Instagram', icon: Instagram },
    { href: profile.facebook, label: 'Facebook', icon: Facebook },
    { href: profile.email ? `mailto:${profile.email}` : '', label: 'Имэйл', icon: Mail },
  ].filter(s => s.href);

  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, ease: EASE, delay },
        };

  const save = async (next: HeroProfile) => {
    if (!firestore || !user) return;
    await updateDoc(doc(firestore, 'users', user.uid), next);
    setProfile(p => ({ ...p, ...next }));
  };

  return (
    <section
      className="relative isolate flex min-h-[88svh] items-center overflow-hidden px-4 pb-16 pt-10 text-[#111] sm:px-8"
      onPointerMove={e => {
        if (reduce || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
    >
      {/* Depth layers: faint outlined kanji drifting at different distances */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 select-none" lang="ja">
        <motion.span
          style={reduce ? undefined : far}
          className="hero-glyph absolute -left-6 top-[8%] text-[38vw] leading-none md:text-[22vw]"
        >
          学
        </motion.span>
        <motion.span
          style={reduce ? undefined : mid}
          className="hero-glyph hero-float absolute right-[2%] top-[52%] text-[22vw] leading-none md:text-[13vw]"
        >
          創
        </motion.span>
        <motion.span
          style={reduce ? undefined : near}
          className="hero-glyph hero-float-slow absolute left-[46%] top-[4%] hidden text-[8vw] leading-none md:block"
        >
          進
        </motion.span>
      </div>
      {/* faint vertical guides, as in the rest of the site */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-[4%] w-px bg-black/[0.07]" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-[4%] w-px bg-black/[0.07]" />

      <div className="mx-auto grid w-full max-w-5xl items-center gap-12 md:grid-cols-[1.25fr_1fr]">
        <div>
          <motion.p
            {...fade(0.05)}
            className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#c41212]"
          >
            <span className="h-px w-10 bg-[#c41212]" aria-hidden />
            Portfolio · {new Date().getFullYear()}
          </motion.p>

          <motion.p {...fade(0.12)} className="mt-8 text-lg text-[#111]/60">
            {greeting}
          </motion.p>
          <motion.h1
            {...fade(0.18)}
            className="mt-1 break-words text-[clamp(2.75rem,8vw,6rem)] uppercase leading-[0.95] tracking-[0.04em]"
            style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}
          >
            <FlipText text={name || (loaded ? 'Таны нэр' : '\u00a0')} reduce={!!reduce} />
          </motion.h1>
          <motion.p {...fade(0.26)} className="mt-4 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#c41212]">
            {role}
          </motion.p>
          <motion.p {...fade(0.32)} className="mt-6 max-w-xl text-[15px] leading-relaxed text-[#111]/70">
            {bio}
          </motion.p>

          <motion.div {...fade(0.4)} className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 bg-[#c41212] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#a50f0f]"
            >
              Төслүүд үзэх
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </a>
            <a
              href="#tools"
              className="inline-flex items-center gap-2 border border-[#111] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors hover:bg-[#111] hover:text-white"
            >
              Хэрэгслүүд
            </a>
            {profile.cvUrl && (
              <a
                href={profile.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#111]/70 hover:text-[#c41212]"
              >
                <FileText className="h-4 w-4" aria-hidden /> CV
              </a>
            )}
          </motion.div>

          {socials.length > 0 && (
            <motion.ul {...fade(0.48)} className="mt-8 flex items-center gap-2">
              {socials.map(s => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target={s.href!.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex h-10 w-10 items-center justify-center border border-[#111]/25 transition-colors hover:border-[#c41212] hover:text-[#c41212]"
                  >
                    <s.icon className="h-4 w-4" aria-hidden />
                  </a>
                </li>
              ))}
            </motion.ul>
          )}

          {isEditMode && user && (
            <EditHeroDialog profile={{ ...profile, name }} ownerId={user.uid} onSave={save}>
              <button
                type="button"
                className="mt-8 inline-flex items-center gap-2 border border-dashed border-[#111]/40 px-4 py-2 text-xs hover:border-[#c41212] hover:text-[#c41212]"
              >
                <PencilLine className="h-4 w-4" /> Нүүрний мэдээлэл засах
              </button>
            </EditHeroDialog>
          )}
        </div>

        {/* Portrait / monogram with 3D tilt and depth */}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.92, rotateY: -18 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.2 }}
          className="relative mx-auto w-full max-w-[220px] md:max-w-[340px]"
          style={{ transformPerspective: 1000 }}
        >
          <TiltCard max={12}>
            <div style={{ transformStyle: 'preserve-3d' }} className="relative">
              <div
                aria-hidden
                className="absolute -bottom-4 -right-4 h-full w-full border border-[#c41212]"
                style={{ transform: 'translateZ(-40px)' }}
              />
              <div
                className="relative aspect-[4/5] w-full overflow-hidden border border-[#111] bg-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]"
                style={{ transform: 'translateZ(30px)' }}
              >
                {profile.profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.profileImage}
                    alt={name || 'Профайл зураг'}
                    className="h-full w-full object-cover"
                    fetchPriority="high"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#f3f1ee]">
                    <span
                      className="text-7xl tracking-[0.06em] text-[#111]"
                      style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}
                    >
                      {initials}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.22em] text-[#111]/60">
                      {isEditMode ? 'Засах горимд зураг нэмнэ үү' : ''}
                    </span>
                  </div>
                )}
              </div>
              {/* small wireframe cube floating in front */}
              <div className="absolute -left-6 -top-6 hidden md:block" style={{ transform: 'translateZ(80px)' }} aria-hidden>
                <div className={reduce ? 'hero-cube' : 'hero-cube hero-cube-spin'}>
                  {['front', 'back', 'right', 'left', 'top', 'bottom'].map(f => (
                    <span key={f} className={`hero-cube-face hero-cube-${f}`} />
                  ))}
                </div>
              </div>
            </div>
          </TiltCard>
        </motion.div>
      </div>

      <a
        href="#about"
        aria-label="Доош гүйлгэх"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#111]/60 hover:text-[#c41212] md:flex"
      >
        Scroll
        <ArrowDown className={reduce ? 'h-4 w-4' : 'h-4 w-4 animate-bounce'} />
      </a>
    </section>
  );
}

/* ───────────── Edit dialog ───────────── */

function EditHeroDialog({
  profile,
  ownerId,
  onSave,
  children,
}: {
  profile: HeroProfile;
  ownerId: string;
  onSave: (p: HeroProfile) => Promise<void>;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<HeroProfile>(profile);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setForm(profile);
  }, [open, profile]);

  const field = (key: keyof HeroProfile, label: string, placeholder = '', multiline = false) => (
    <label className="block text-xs font-medium text-[#111]/70">
      {label}
      {multiline ? (
        <textarea
          rows={3}
          value={(form[key] as string) ?? ''}
          placeholder={placeholder}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          className="mt-1 w-full resize-y border border-[#111]/30 bg-white px-3 py-2 text-sm outline-none focus:border-[#111]"
        />
      ) : (
        <input
          value={(form[key] as string) ?? ''}
          placeholder={placeholder}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          className="mt-1 w-full border border-[#111]/30 bg-white px-3 py-2 text-sm outline-none focus:border-[#111]"
        />
      )}
    </label>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Нүүр хэсгийн мэдээлэл</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          {field('greeting', 'Мэндчилгээ', 'Сайн байна уу, би')}
          {field('name', 'Нэр', 'Таны нэр')}
          {field('role', 'Мэргэжил / чиглэл', 'Fullstack хөгжүүлэгч')}
          {field('bio', 'Товч танилцуулга', '2–3 өгүүлбэр', true)}
          {field('profileImage', 'Зургийн URL', 'https://…')}
          {field('cvUrl', 'CV-ийн холбоос', 'https://…')}
          {field('github', 'GitHub', 'https://github.com/…')}
          {field('instagram', 'Instagram', 'https://instagram.com/…')}
          {field('facebook', 'Facebook', 'https://facebook.com/…')}
          {field('email', 'Имэйл', 'name@example.com')}

          <div className="border-t border-[#111]/10 pt-4">
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={!!form.portfolioPublic}
                onChange={e => setForm(f => ({ ...f, portfolioPublic: e.target.checked }))}
                className="mt-1 accent-[#c41212]"
              />
              <span>
                <b>Портфолиог нийтэд нээх</b>
                <span className="mt-1 block text-xs text-[#111]/60">
                  Нэвтрээгүй зочид нүүр хуудсан дээрх танилцуулга, төсөл, ур чадвар, боловсрол, ажлын туршлага,
                  хоббиг харна. Үгсийн сан, санхүү, todo зэрэг бусад бүх зүйл хувийн хэвээр.
                </span>
              </span>
            </label>
            {form.portfolioPublic && PORTFOLIO_OWNER_ID !== ownerId && (
              <div className="mt-3 space-y-1 bg-[#f3f1ee] p-3 text-xs text-[#111]/75">
                <p>Нэг удаагийн тохиргоо:</p>
                <p>
                  1. Supabase → SQL Editor дээр <code>supabase/migrations/0003_public_portfolio.sql</code>-г ажиллуул.
                </p>
                <p>2. Vercel → Environment Variables:</p>
                <code className="block select-all break-all bg-white px-2 py-1">
                  NEXT_PUBLIC_PORTFOLIO_OWNER_ID={ownerId}
                </code>
                <p>3. Дахин deploy хий.</p>
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                await onSave(form);
                setOpen(false);
              } finally {
                setSaving(false);
              }
            }}
            className="bg-[#c41212] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white disabled:opacity-50"
          >
            {saving ? 'Хадгалж байна…' : 'Хадгалах'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Letters flip up in 3D one after another (words never break mid-word). */
function FlipText({ text, reduce }: { text: string; reduce: boolean }) {
  if (reduce) return <>{text}</>;
  let i = 0;
  return (
    <span aria-label={text} style={{ perspective: 600 }}>
      {text.split(/(\s+)/).map((word, w) =>
        /^\s+$/.test(word) ? (
          <span key={`s${w}`}> </span>
        ) : (
          <span key={`w${w}`} aria-hidden style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
            {[...word].map(ch => {
              const d = 0.25 + i++ * 0.045;
              return (
                <motion.span
                  key={`${ch}-${i}`}
                  initial={{ opacity: 0, rotateX: -90, y: 20 }}
                  animate={{ opacity: 1, rotateX: 0, y: 0 }}
                  transition={{ duration: 0.7, ease: EASE, delay: d }}
                  style={{ display: 'inline-block', transformOrigin: '50% 100%' }}
                >
                  {ch}
                </motion.span>
              );
            })}
          </span>
        )
      )}
    </span>
  );
}
