'use client';

import { useEffect, useState } from 'react';
import { Check, Loader2, Mail, Send } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { doc, getDoc } from '@/supabase/db';
import { usePublicPortfolio } from '@/features/portfolio/public';

/**
 * "Contact" section on the home page. Sends through /api/contact when email
 * delivery is configured; otherwise shows a plain mailto link (if an email is
 * set in the profile). Hidden when neither is available.
 */
export default function ContactSection() {
  const { firestore, user } = useSupabase();
  const pub = usePublicPortfolio();
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [email, setEmail] = useState<string>('');
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/contact')
      .then(r => r.json())
      .then(j => setConfigured(!!j.configured))
      .catch(() => setConfigured(false));
  }, []);

  useEffect(() => {
    if (!user && pub) {
      setEmail((pub.profile?.email as string) ?? '');
      return;
    }
    if (!firestore || !user) return;
    getDoc(doc(firestore, 'users', user.uid))
      .then(s => setEmail((s.data()?.email as string) ?? ''))
      .catch(() => {});
  }, [firestore, user, pub]);

  if (configured === null || (!configured && !email)) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(j.message ?? 'Илгээж чадсангүй.');
        setState('error');
        return;
      }
      setState('sent');
      setForm({ name: '', email: '', message: '', website: '' });
    } catch {
      setError('Интернэт холболтоо шалгана уу.');
      setState('error');
    }
  };

  const input =
    'w-full border border-[#111]/30 bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-[#111]';

  return (
    <section id="contact" data-section="contact" className="relative scroll-mt-24 bg-[#f3f1ee] px-4 pb-20 pt-10 text-[#111] sm:px-8">
      <h2 className="portal-title">Contact</h2>
      <div className="mx-auto mt-14 grid max-w-4xl gap-10 md:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c41212]">Холбоо барих</p>
          <p className="mt-3 text-xl leading-snug">Хамтран ажиллах санал, асуулт байвал бичээрэй.</p>
          {email && (
            <a href={`mailto:${email}`} className="mt-6 inline-flex items-center gap-2 text-sm hover:text-[#c41212]">
              <Mail className="h-4 w-4" aria-hidden /> {email}
            </a>
          )}
        </div>

        {configured ? (
          state === 'sent' ? (
            <div className="flex items-center gap-3 border border-[#15803d] bg-white p-6 text-sm" role="status">
              <Check className="h-5 w-5 text-[#15803d]" aria-hidden />
              Баярлалаа! Мессеж тань илгээгдлээ, удахгүй хариу бичнэ.
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3 border border-[#111] bg-white p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs text-[#111]/70">
                  Нэр
                  <input required maxLength={100} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={`${input} mt-1`} />
                </label>
                <label className="text-xs text-[#111]/70">
                  Имэйл
                  <input required type="email" maxLength={200} value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className={`${input} mt-1`} />
                </label>
              </div>
              <label className="block text-xs text-[#111]/70">
                Мессеж
                <textarea required minLength={10} maxLength={4000} rows={5} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} className={`${input} mt-1 resize-y`} />
              </label>
              {/* Honeypot — hidden from people, filled by bots */}
              <input
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                value={form.website}
                onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
                name="website"
              />
              {state === 'error' && <p className="text-sm text-[#b91c1c]" role="alert">{error}</p>}
              <button
                type="submit"
                disabled={state === 'sending'}
                className="inline-flex items-center gap-2 bg-[#c41212] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#a50f0f] disabled:opacity-60"
              >
                {state === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Илгээх
              </button>
            </form>
          )
        ) : (
          <div className="flex items-center border border-dashed border-[#111]/30 p-6 text-sm text-[#111]/70">
            Дээрх имэйл хаягаар шууд бичээрэй.
          </div>
        )}
      </div>
    </section>
  );
}
