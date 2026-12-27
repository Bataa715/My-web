'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Bell, BellRing, ExternalLink, Flame, Loader2, Newspaper, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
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
    headers: { 'Content-Type': 'application/json', 'x-session-token': getSessionToken() ?? '' },
    body: method === 'POST' ? JSON.stringify({ action: 'refresh' }) : undefined,
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(d.message || `Алдаа (${res.status})`);
  return d as View;
}

const SRC: Record<Vuln['source'], string> = { kev: 'CISA KEV', nvd: 'NVD', ghsa: 'GitHub' };
const time = (ms: number) => new Date(ms).toLocaleString('mn-MN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

function Score({ v }: { v: Vuln }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
      {v.exploited && (
        <span className="inline-flex items-center gap-1 bg-red-600 px-1.5 py-0.5 text-white">
          <Flame className="h-3 w-3" /> Халдлагад ашиглагдаж буй
        </span>
      )}
      {v.ransomware && <span className="bg-red-900 px-1.5 py-0.5 text-white">Ransomware</span>}
      {v.score !== null && <span className={cn('px-1.5 py-0.5', v.score >= 9 ? 'bg-red-600/10 text-red-700' : 'bg-amber-500/15 text-amber-800')}>CVSS {v.score}</span>}
      <span className="bg-ink/5 px-1.5 py-0.5 text-ink/60">{SRC[v.source]}</span>
    </span>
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

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 text-ink sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand">Threat intelligence</p>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-semibold tracking-tight">
            <ShieldAlert className="h-8 w-8 text-brand" /> Аюулгүй байдлын мэдээ
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink/60">
            Ноцтой эмзэг байдал (халдлагад ашиглагдаж буй, CVSS 9.8+) гармагц шууд мэдэгдэл ирнэ. Орой бүр 19:00-д өдрийн тоймыг AI монголоор тайлбарлаж бэлдэнэ.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {view && view.days.length > 0 && (
            <select value={day} onChange={e => load(e.target.value)} className="border border-ink/20 bg-surface px-3 py-2 text-sm" aria-label="Өдөр сонгох">
              {view.days.map(x => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          )}
          <button onClick={refresh} disabled={refreshing} className="inline-flex items-center gap-2 bg-ink px-4 py-2 text-[12px] font-semibold text-paper disabled:opacity-50">
            {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {refreshing ? 'Цуглуулж байна…' : 'Одоо шинэчлэх'}
          </button>
        </div>
      </header>

      {push.state !== 'unsupported' && push.state !== 'unconfigured' && push.state !== 'on' && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <span className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            {push.state === 'denied' ? 'Мэдэгдэл хаалттай байна — браузерын тохиргооноос энэ сайтад зөвшөөрнө үү.' : 'Шуурхай сэрэмжлүүлэг авахын тулд энэ төхөөрөмж дээр мэдэгдэл асаана уу.'}
          </span>
          {push.state !== 'denied' && (
            <button onClick={push.enable} disabled={push.state === 'busy'} className="inline-flex items-center gap-2 border border-ink px-3 py-1.5 text-[12px] font-semibold hover:bg-ink hover:text-paper">
              <BellRing className="h-4 w-4" /> Мэдэгдэл асаах
            </button>
          )}
        </div>
      )}

      {error && <p className="border border-red-600/30 bg-red-600/5 p-4 text-sm text-red-700">{error}</p>}
      {loading && !view && (
        <div className="flex items-center gap-2 py-16 text-ink/50">
          <Loader2 className="h-5 w-5 animate-spin" /> Ачаалж байна…
        </div>
      )}

      {view && view.alerts.length > 0 && (
        <section aria-label="Шуурхай сэрэмжлүүлэг">
          <h2 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-red-700">
            <AlertTriangle className="h-4 w-4" /> Шуурхай сэрэмжлүүлэг
          </h2>
          <div className="flex snap-x gap-3 overflow-x-auto pb-2">
            {view.alerts.slice(0, 12).map(a => (
              <a key={`${a.vuln.id}-${a.at}`} href={a.vuln.url} target="_blank" rel="noopener noreferrer" className="w-72 shrink-0 snap-start border border-red-600/30 bg-surface p-4 transition hover:border-red-600">
                <div className="flex items-center justify-between text-[11px] text-ink/50">
                  <span className="font-mono font-semibold text-ink">{a.vuln.id}</span>
                  <span>{time(a.at)}</span>
                </div>
                <p className="mt-2 line-clamp-2 text-[13.5px] font-semibold leading-snug">{a.vuln.title}</p>
                <p className="mt-1 text-[12px] text-ink/55">{[a.vuln.vendor, a.vuln.product, a.vuln.ecosystem].filter(Boolean).join(' · ')}</p>
                <div className="mt-3">
                  <Score v={a.vuln} />
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {view && !d && !loading && (
        <div className="border border-dashed border-ink/25 p-10 text-center text-sm text-ink/55">
          Одоогоор тойм алга. Өнөө орой 19:00-д автоматаар бэлдэнэ, эсвэл «Одоо шинэчлэх» дарна уу.
        </div>
      )}

      {d && (
        <>
          <section className="border-2 border-ink bg-surface p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/50">
              {d.day} · {d.vulns.length} ноцтой эмзэг байдал{exploited ? ` · ${exploited} нь халдлагад ашиглагдаж байна` : ''} · {d.news.length} мэдээ
            </p>
            {d.ai ? (
              <>
                <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight">{d.ai.headline}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-ink/70">{d.ai.overview}</p>
              </>
            ) : (
              <p className="mt-3 text-sm text-ink/60">{d.aiNote ?? 'AI тайлбаргүй тойм.'} Доорх эх өгөгдлийг харна уу.</p>
            )}
            {d.errors.length > 0 && <p className="mt-3 text-[12px] text-amber-700">Зарим эх сурвалж ачаалагдсангүй: {d.errors.join('; ')}</p>}
          </section>

          {d.ai && d.ai.items.length > 0 && (
            <section className="grid gap-3 md:grid-cols-2">
              {d.ai.items.map(it => {
                const v = byId.get(it.id);
                return (
                  <article key={it.id} className={cn('flex flex-col border bg-surface p-5', it.level === 'critical' ? 'border-red-600/40' : 'border-ink/15')}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[12px] font-semibold">{it.id}</span>
                      <span className={cn('px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider', it.level === 'critical' ? 'bg-red-600 text-white' : 'bg-amber-500 text-black')}>{it.level === 'critical' ? 'Ноцтой' : 'Өндөр'}</span>
                    </div>
                    <h3 className="mt-2 text-[16px] font-semibold leading-snug">{it.title}</h3>
                    {v && (
                      <div className="mt-2">
                        <Score v={v} />
                      </div>
                    )}
                    <p className="mt-3 text-[13.5px] leading-relaxed text-ink/75">{it.what}</p>
                    <p className="mt-2 text-[13px] text-ink/60">
                      <b className="text-ink/80">Хэнд:</b> {it.who}
                    </p>
                    <p className="mt-2 border-l-2 border-emerald-600 bg-emerald-600/5 px-3 py-2 text-[13px]">
                      <ShieldCheck className="mr-1 inline h-4 w-4 text-emerald-700" />
                      {it.action}
                    </p>
                    {v && (
                      <a href={v.url} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-3 text-[12px] font-semibold text-brand">
                        Дэлгэрэнгүй <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </article>
                );
              })}
            </section>
          )}

          {d.ai && d.ai.news.length > 0 && (
            <section className="border border-ink/15 bg-surface p-6">
              <h2 className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/55">
                <Newspaper className="h-4 w-4" /> Өдрийн мэдээ
              </h2>
              <ul className="flex flex-col divide-y divide-ink/10">
                {d.ai.news.map(n => (
                  <li key={n.url} className="py-3">
                    <a href={n.url} target="_blank" rel="noopener noreferrer" className="group">
                      <p className="font-semibold group-hover:text-brand">{n.title}</p>
                      <p className="mt-1 text-[13px] text-ink/65">{n.summary}</p>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {d.ai?.lesson && (
            <section className="border border-brand/30 bg-brand/5 p-5 text-[14px] leading-relaxed">
              <b className="text-brand">💡 Өнөөдрийн сургамж:</b> {d.ai.lesson}
            </section>
          )}

          <section>
            <button onClick={() => setShowRaw(x => !x)} className="text-[12px] font-semibold text-ink/60 underline-offset-4 hover:underline">
              {showRaw || !d.ai ? 'Эх өгөгдөл' : `Эх өгөгдөл харах (${d.vulns.length} эмзэг байдал, ${d.news.length} мэдээ)`}
            </button>
            {(showRaw || !d.ai) && (
              <div className="mt-3 flex flex-col gap-4">
                <div className="overflow-x-auto border border-ink/15 bg-surface">
                  <table className="w-full min-w-[640px] text-[12.5px]">
                    <tbody>
                      {d.vulns.map(v => (
                        <tr key={v.id} className="border-b border-ink/10 align-top last:border-0">
                          <td className="whitespace-nowrap px-3 py-2 font-mono">
                            <a href={v.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
                              {v.id}
                            </a>
                          </td>
                          <td className="px-3 py-2">
                            <p className="font-semibold">{v.title}</p>
                            <p className="mt-0.5 text-ink/55">{[v.vendor, v.product, v.ecosystem].filter(Boolean).join(' · ')}</p>
                          </td>
                          <td className="px-3 py-2">
                            <Score v={v} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {d.news.length > 0 && (
                  <ul className="border border-ink/15 bg-surface p-4 text-[13px]">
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
