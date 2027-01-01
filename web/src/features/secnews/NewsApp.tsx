'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Bell, BellRing, ExternalLink, Flame, Lightbulb, Loader2, Newspaper, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { getSessionToken } from '@/supabase/client';
import { useReminders } from '@/features/pwa/reminders';
import { cn } from '@/lib/utils';
import type { Alert, Digest } from '@/lib/secnews/digest';
import type { Vuln } from '@/lib/secnews/sources';

interface View {
  digest: Digest | null;
  days: string[];
  alerts: Alert[];
}

async function api(method: 'GET' | 'POST', query = ''): Promise<View> {
  const res = await fetch(`/api/secnews${query}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-session-token': getSessionToken() ?? '',
    },
    body: method === 'POST' ? JSON.stringify({ action: 'refresh' }) : undefined,
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(d.message || `Алдаа (${res.status})`);
  return d as View;
}

const SRC: Record<Vuln['source'], string> = {
  kev: 'CISA KEV',
  nvd: 'NVD',
  ghsa: 'GitHub',
};
const time = (ms: number) =>
  new Date(ms).toLocaleString('mn-MN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

/** Cover gradients in the site palette, picked by a stable hash so a story keeps its colour. */
const COVERS = [
  'from-brand via-brand/50 to-[#0b0f14]',
  'from-red-600 via-red-900 to-[#0b0f14]',
  'from-amber-500 via-orange-700 to-[#0b0f14]',
  'from-emerald-500 via-teal-800 to-[#0b0f14]',
  'from-sky-500 via-indigo-800 to-[#0b0f14]',
  'from-fuchsia-500 via-purple-800 to-[#0b0f14]',
];
const cover = (key: string) => {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COVERS[h % COVERS.length];
};

/** Story picture from the source; until it loads (or if it fails) a gradient with a soft grid stands in. */
function Cover({ k, label, src, className, round }: { k: string; label: string; src?: string; className?: string; round?: boolean }) {
  const [broken, setBroken] = useState(false);
  const photo = src && !broken;
  return (
    <div className={cn('relative isolate overflow-hidden bg-gradient-to-br', cover(k), round ? 'rounded-full' : 'rounded-2xl', className)} aria-hidden>
      <div className="absolute inset-0 -z-10 opacity-25 [background-image:linear-gradient(rgba(255,255,255,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:22px_22px]" />
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element -- pictures come from many news sites
        <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
      )}
      {photo && !round && <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />}
      <span className={cn('absolute font-mono font-bold text-white/85', round ? 'inset-0 grid place-items-center text-[11px]' : 'bottom-3 left-4 text-[13px] tracking-wide')}>{label}</span>
    </div>
  );
}

function Pill({ children, tone = 'plain' }: { children: React.ReactNode; tone?: 'plain' | 'red' | 'amber' | 'brand' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider',
        tone === 'red' && 'bg-red-600 text-white',
        tone === 'amber' && 'bg-amber-400 text-black',
        tone === 'brand' && 'bg-brand text-[var(--brand-fg)]',
        tone === 'plain' && 'bg-ink/10 text-ink/70',
      )}
    >
      {children}
    </span>
  );
}

function Score({ v }: { v: Vuln }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {v.exploited && (
        <Pill tone="red">
          <Flame className="h-3 w-3" /> Халдлагад ашиглагдаж буй
        </Pill>
      )}
      {v.ransomware && <Pill tone="red">Ransomware</Pill>}
      {v.score !== null && <Pill tone={v.score >= 9 ? 'red' : 'amber'}>CVSS {v.score}</Pill>}
      <Pill>{SRC[v.source]}</Pill>
    </span>
  );
}

/** First story is big (2×2); the tail stretches so the last grid row never has holes. */
const newsSpan = (i: number, n: number) => {
  if (i === 0) return n >= 3 ? 'lg:col-span-2 lg:row-span-2' : '';
  const rem = (n - 3) % 3;
  if (n > 3 && i === n - 1) return rem === 1 ? 'lg:col-span-3' : rem === 2 ? 'lg:col-span-2' : '';
  return '';
};

function SectionTitle({ icon: Icon, children, tone }: { icon: typeof Newspaper; children: React.ReactNode; tone?: string }) {
  return (
    <h2 className={cn('mb-4 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.24em]', tone ?? 'text-ink/60')}>
      <Icon className="h-4 w-4" /> {children}
      <span className="ml-2 h-px flex-1 bg-ink/10" />
    </h2>
  );
}

/** The owner's security feed: instant alerts, the evening brief and the raw data behind it. */
export default function NewsApp() {
  const [view, setView] = useState<View | null>(null);
  const [day, setDay] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const push = useReminders();

  const load = useCallback(async (d?: string) => {
    setLoading(true);
    setError(null);
    try {
      const v = await api('GET', d ? `?day=${d}` : '');
      setView(v);
      setDay(v.digest?.day ?? '');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    setError(null);
    try {
      const v = await api('POST');
      setView(v);
      setDay(v.digest?.day ?? '');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRefreshing(false);
    }
  };

  const d = view?.digest ?? null;
  const byId = useMemo(() => new Map((d?.vulns ?? []).map(v => [v.id, v])), [d]);
  const exploited = d?.vulns.filter(v => v.exploited).length ?? 0;
  const images = useMemo(() => new Map((d?.news ?? []).filter(n => n.image).map(n => [n.url, n.image!])), [d]);
  const heroImage = (d?.ai?.news ?? d?.news ?? []).map(n => images.get(n.url)).find(Boolean);
  const lead = d?.ai?.items[0];
  const leadV = lead ? byId.get(lead.id) : d?.vulns[0];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-8 text-ink sm:px-8">
      {/* masthead */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand">Threat intelligence</p>
          <h1 className="mt-2 flex items-center gap-3 text-4xl font-bold uppercase tracking-tight sm:text-5xl">
            <ShieldAlert className="h-9 w-9 text-brand" /> Аюулгүй байдлын мэдээ
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-ink/60">Ноцтой эмзэг байдал (халдлагад ашиглагдаж буй, CVSS 9.8+) гармагц шууд мэдэгдэл ирнэ. Орой бүр 19:00-д өдрийн тоймыг AI монголоор тайлбарлаж бэлдэнэ.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {view && view.days.length > 0 && (
            <select value={day} onChange={e => load(e.target.value)} className="rounded-full border border-ink/20 bg-surface px-4 py-2 text-sm" aria-label="Өдөр сонгох">
              {view.days.map(x => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          )}
          <button onClick={refresh} disabled={refreshing} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 text-[12.5px] font-semibold text-[var(--brand-fg)] disabled:opacity-50">
            {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {refreshing ? 'Цуглуулж байна…' : 'Одоо шинэчлэх'}
          </button>
        </div>
      </header>

      {push.state !== 'unsupported' && push.state !== 'unconfigured' && push.state !== 'on' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <span className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            {push.state === 'denied' ? 'Мэдэгдэл хаалттай байна — браузерын тохиргооноос энэ сайтад зөвшөөрнө үү.' : 'Шуурхай сэрэмжлүүлэг авахын тулд энэ төхөөрөмж дээр мэдэгдэл асаана уу.'}
          </span>
          {push.state !== 'denied' && (
            <button
              onClick={push.enable}
              disabled={push.state === 'busy'}
              className="inline-flex items-center gap-2 rounded-full border border-ink/40 px-4 py-1.5 text-[12px] font-semibold transition hover:bg-ink hover:text-paper"
            >
              <BellRing className="h-4 w-4" /> Мэдэгдэл асаах
            </button>
          )}
        </div>
      )}

      {error && <p className="rounded-2xl border border-red-600/30 bg-red-600/5 p-4 text-sm text-red-500">{error}</p>}
      {loading && !view && (
        <div className="flex items-center gap-2 py-16 text-ink/50">
          <Loader2 className="h-5 w-5 animate-spin" /> Ачаалж байна…
        </div>
      )}

      {view && !d && !loading && (
        <div className="rounded-2xl border border-dashed border-ink/25 p-10 text-center text-sm text-ink/55">Одоогоор тойм алга. Өнөө орой 19:00-д автоматаар бэлдэнэ, эсвэл «Одоо шинэчлэх» дарна уу.</div>
      )}

      {/* featured story */}
      {d && (
        <section className="group grid items-center gap-6 md:grid-cols-[1.15fr_1fr] md:gap-10">
          <Cover k={leadV?.id ?? d.day} label={leadV?.id ?? d.day} src={heroImage} className="aspect-[16/10] w-full transition duration-500 group-hover:scale-[1.01]" />
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink/55">
              <Pill tone="brand">Өдрийн тойм</Pill>
              <span>{d.day}</span>
              <span>·</span>
              <span>{d.vulns.length} ноцтой эмзэг байдал</span>
              {exploited > 0 && (
                <>
                  <span>·</span>
                  <span className="text-red-500">{exploited} нь халдлагад ашиглагдаж байна</span>
                </>
              )}
              <span>·</span>
              <span>{d.news.length} мэдээ</span>
            </div>
            {d.ai ? (
              <>
                <h2 className="mt-4 text-3xl font-bold uppercase leading-[1.05] tracking-tight sm:text-4xl">{d.ai.headline}</h2>
                <p className="mt-4 text-[15px] leading-relaxed text-ink/70">{d.ai.overview}</p>
              </>
            ) : (
              <>
                <h2 className="mt-4 text-3xl font-bold uppercase leading-[1.05] tracking-tight">{leadV?.title ?? d.day}</h2>
                <p className="mt-4 text-sm text-ink/60">{d.aiNote ?? 'AI тайлбаргүй тойм.'} Доорх эх өгөгдлийг харна уу.</p>
              </>
            )}
            {d.errors.length > 0 && <p className="mt-3 text-[12px] text-amber-500">Зарим эх сурвалж ачаалагдсангүй: {d.errors.join('; ')}</p>}
          </div>
        </section>
      )}

      {/* carousel of instant alerts */}
      {view && view.alerts.length > 0 && (
        <section aria-label="Шуурхай сэрэмжлүүлэг">
          <SectionTitle icon={AlertTriangle} tone="text-red-500">
            Шуурхай сэрэмжлүүлэг
          </SectionTitle>
          <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:thin]">
            {view.alerts.slice(0, 12).map(a => (
              <a
                key={`${a.vuln.id}-${a.at}`}
                href={a.vuln.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'group relative flex h-80 w-60 shrink-0 snap-start flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white transition duration-300 hover:-translate-y-1 hover:shadow-2xl',
                  cover(a.vuln.id),
                )}
              >
                <span className="absolute left-4 top-4">
                  <Pill tone={a.vuln.exploited ? 'red' : 'amber'}>
                    {a.vuln.exploited ? (
                      <>
                        <Flame className="h-3 w-3" /> Халдлага
                      </>
                    ) : a.vuln.score !== null ? (
                      `CVSS ${a.vuln.score}`
                    ) : (
                      SRC[a.vuln.source]
                    )}
                  </Pill>
                </span>
                <span className="absolute right-4 top-4 rounded-full bg-black/40 px-2.5 py-0.5 text-[10.5px] font-semibold backdrop-blur">{time(a.at)}</span>
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <span className="relative font-mono text-[11px] text-white/70">{a.vuln.id}</span>
                <p className="relative mt-1 line-clamp-4 text-[17px] font-bold uppercase leading-tight">{a.vuln.title}</p>
                <p className="relative mt-2 line-clamp-1 text-[12px] text-white/70">{[a.vuln.vendor, a.vuln.product, a.vuln.ecosystem].filter(Boolean).join(' · ')}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      {d && (
        <>
          {/* alternating feed */}
          {d.ai && d.ai.items.length > 0 && (
            <section>
              <SectionTitle icon={ShieldAlert}>Эмзэг байдлын тойм</SectionTitle>
              <div className="grid gap-5 md:grid-cols-2">
                {d.ai.items.map((it, i) => {
                  const v = byId.get(it.id);
                  return (
                    <article
                      key={it.id}
                      className={cn(
                        'group flex flex-col rounded-3xl border bg-surface p-6 transition duration-300 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-xl',
                        it.level === 'critical' ? 'border-red-600/30' : 'border-ink/10',
                      )}
                    >
                      <div className="flex items-center gap-2 text-[11.5px] text-ink/55">
                        <span className={cn('h-2 w-2 rounded-full', it.level === 'critical' ? 'bg-red-500' : 'bg-amber-400')} />
                        <span className="font-semibold uppercase tracking-wider">{it.level === 'critical' ? 'Ноцтой эрсдэл' : 'Өндөр эрсдэл'}</span>
                        <span>·</span>
                        <span className="font-mono">{it.id}</span>
                      </div>
                      <div className={cn('mt-3 flex items-start gap-4', i % 2 === 1 && 'flex-row-reverse')}>
                        <h3 className="flex-1 text-xl font-bold uppercase leading-tight tracking-tight">{it.title}</h3>
                        <Cover k={it.id} label={it.id.split('-').pop() ?? ''} round className="h-16 w-16 shrink-0 transition duration-500 group-hover:rotate-6" />
                      </div>
                      {v && (
                        <div className="mt-3">
                          <Score v={v} />
                        </div>
                      )}
                      <p className="mt-4 text-[14px] leading-relaxed text-ink/75">{it.what}</p>
                      <p className="mt-2 text-[13px] text-ink/60">
                        <b className="text-ink/80">Хэнд:</b> {it.who}
                      </p>
                      <p className="mt-3 rounded-2xl bg-emerald-500/10 px-4 py-3 text-[13px]">
                        <ShieldCheck className="mr-1 inline h-4 w-4 text-emerald-500" />
                        {it.action}
                      </p>
                      {v && (
                        <a href={v.url} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-4 text-[12.5px] font-semibold text-brand">
                          Дэлгэрэнгүй <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* news grid */}
          {d.ai && d.ai.news.length > 0 && (
            <section>
              <SectionTitle icon={Newspaper}>Өдрийн мэдээ</SectionTitle>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {d.ai.news.map((n, i) => (
                  <a
                    key={n.url}
                    href={n.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'group flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-surface transition duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-xl',
                      newsSpan(i, d.ai!.news.length),
                    )}
                  >
                    <Cover
                      k={n.url}
                      label={host(n.url)}
                      src={images.get(n.url)}
                      className={cn(
                        'w-full rounded-none rounded-t-3xl',
                        i === 0 ? 'aspect-[16/8]' : 'aspect-[16/7]',
                        newsSpan(i, d.ai!.news.length) === 'lg:col-span-3' && 'lg:aspect-[16/3]',
                        newsSpan(i, d.ai!.news.length) === 'lg:col-span-2' && i > 0 && 'lg:aspect-[16/5]',
                      )}
                    />
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-brand">{host(n.url)}</p>
                      <p className={cn('mt-2 font-bold uppercase leading-tight tracking-tight group-hover:text-brand', i === 0 ? 'text-2xl' : 'text-[16px]')}>{n.title}</p>
                      <p className="mt-2 text-[13px] leading-relaxed text-ink/65">{n.summary}</p>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}

          {d.ai?.lesson && (
            <section className="relative overflow-hidden rounded-3xl border border-brand/30 bg-brand/10 p-6 text-[15px] leading-relaxed sm:p-8">
              <Lightbulb className="absolute -right-4 -top-4 h-28 w-28 text-brand/10" />
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-brand">Өнөөдрийн сургамж</p>
              <p className="relative mt-2">{d.ai.lesson}</p>
            </section>
          )}

          <section>
            <button onClick={() => setShowRaw(x => !x)} className="rounded-full border border-ink/15 px-4 py-1.5 text-[12px] font-semibold text-ink/60 transition hover:border-brand hover:text-brand">
              {showRaw || !d.ai ? 'Эх өгөгдөл' : `Эх өгөгдөл харах (${d.vulns.length} эмзэг байдал, ${d.news.length} мэдээ)`}
            </button>
            {(showRaw || !d.ai) && (
              <div className="mt-4 flex flex-col gap-4">
                <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-surface">
                  <table className="w-full min-w-[640px] text-[12.5px]">
                    <tbody>
                      {d.vulns.map(v => (
                        <tr key={v.id} className="border-b border-ink/10 align-top last:border-0">
                          <td className="whitespace-nowrap px-4 py-3 font-mono">
                            <a href={v.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
                              {v.id}
                            </a>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold">{v.title}</p>
                            <p className="mt-0.5 text-ink/55">{[v.vendor, v.product, v.ecosystem].filter(Boolean).join(' · ')}</p>
                          </td>
                          <td className="px-4 py-3">
                            <Score v={v} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {d.news.length > 0 && (
                  <ul className="rounded-2xl border border-ink/10 bg-surface p-4 text-[13px]">
                    {d.news.map(n => (
                      <li key={n.url} className="py-1">
                        <a href={n.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
                          <span className="text-ink/45">{n.source} · </span>
                          {n.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
