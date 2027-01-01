'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bot, CircleDollarSign, Mail, Trash2, ExternalLink, Image as ImageIcon, Instagram, Link2, Loader2, LogOut, Pause, Play, Power, RefreshCw, Send, ShieldAlert, Sparkles, Upload, Wand2 } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { getSessionToken } from '@/supabase/client';
import { getDownloadURL, ref, uploadBytes } from '@/supabase/storage';
import { cn } from '@/lib/utils';
import type { AiControl, AiFeature, SpendSummary } from '@/lib/ai-control';
import type { IgMedia, IgProfile, PostKind } from '@/lib/instagram';

async function call<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json', 'x-session-token': getSessionToken() ?? '' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(d.message || `Алдаа (${res.status})`);
  return d as T;
}

const card = 'border border-ink/15 bg-surface p-5 sm:p-6';
const btn = 'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[12px] font-semibold transition disabled:opacity-40';
const usd = (n: number) => (n >= 1 ? `$${n.toFixed(2)}` : n > 0 ? `$${n.toFixed(4)}` : '$0');

/** Everything the owner runs from one place: AI switches and spend, Instagram, security feed. */
export default function ControlPanel() {
  return (
    <section aria-labelledby="control-h" className="pt-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-ink/15 pb-3">
        <h2 id="control-h" className="text-xl font-semibold tracking-tight">
          Удирдлага
        </h2>
        <div className="flex flex-wrap gap-2 text-[12px]">
          <Link href="/news" className={cn(btn, 'border-ink/20 hover:border-ink')}>
            <ShieldAlert className="h-4 w-4 text-red-600" /> Аюулгүй байдлын мэдээ
          </Link>
          <Link href="/tools/office" className={cn(btn, 'border-ink/20 hover:border-ink')}>
            <Bot className="h-4 w-4" /> AI компаниуд
          </Link>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <AiCard />
        <InstagramCard />
        <InboxCard />
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- inbox

interface InboxMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  at: string;
}

/** Messages left on the /contact page. */
function InboxCard() {
  const [list, setList] = useState<InboxMessage[] | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    call<{ messages: InboxMessage[] }>('/api/contact')
      .then(d => setList(d.messages))
      .catch(e => setError((e as Error).message));
  }, []);
  useEffect(load, [load]);
  const remove = async (id: string) => {
    const res = await fetch(`/api/contact?id=${encodeURIComponent(id)}`, { method: 'DELETE', headers: { 'x-session-token': getSessionToken() ?? '' } });
    const d = await res.json().catch(() => ({}));
    if (res.ok) setList(d.messages);
  };
  return (
    <div id="inbox" className={cn(card, 'scroll-mt-24 lg:col-span-2')}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-base font-semibold">
          <Mail className="h-5 w-5" /> Ирсэн захидал {list && list.length > 0 && <span className="bg-brand px-1.5 text-[11px] text-white">{list.length}</span>}
        </h3>
        <button onClick={load} className={cn(btn, 'border-ink/20 hover:border-ink')}>
          <RefreshCw className="h-3.5 w-3.5" /> Шинэчлэх
        </button>
      </div>
      {error && <p className="mt-3 text-[12.5px] text-red-600">{error}</p>}
      {list && !list.length && <p className="mt-3 text-[13px] text-ink/55">Одоогоор захидал алга. “Холбоо барих” хуудаснаас ирсэн захидал энд гарч, утсанд тань мэдэгдэл очно.</p>}
      {list && list.length > 0 && (
        <ul className="mt-4 divide-y divide-ink/10">
          {list.map(m => (
            <li key={m.id} className="flex gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13px]">
                  <b>{m.name}</b>{' '}
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: Таны захидал')}`} className="text-brand hover:underline">
                    {m.email}
                  </a>{' '}
                  <span className="text-ink/40">· {new Date(m.at).toLocaleString('mn-MN')}</span>
                </p>
                <p className="mt-1 whitespace-pre-line text-[13px] text-ink/75">{m.message}</p>
              </div>
              <button onClick={() => remove(m.id)} aria-label="Устгах" className="self-start p-1 text-ink/40 hover:text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- AI

interface AiView {
  control: AiControl;
  spend: SpendSummary;
  features: Record<AiFeature, string>;
  keySet: boolean;
  redis: boolean;
}

function AiCard() {
  const [v, setV] = useState<AiView | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [budget, setBudget] = useState('');

  useEffect(() => {
    call<AiView>('/api/admin/ai')
      .then(x => {
        setV(x);
        setBudget(x.control.budgetUsd ? String(x.control.budgetUsd) : '');
      })
      .catch(e => setError((e as Error).message));
  }, []);

  const save = async (control: AiControl) => {
    setBusy(true);
    setError(null);
    try {
      setV(await call<AiView>('/api/admin/ai', { control }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!v) return <div className={card}>{error ? <p className="text-sm text-red-600">{error}</p> : <Loader2 className="h-5 w-5 animate-spin text-ink/40" />}</div>;
  const c = v.control;
  const max = Math.max(0.0001, ...v.spend.days.map(d => d.usd));
  const pct = c.budgetUsd ? Math.min(100, (v.spend.monthUsd / c.budgetUsd) * 100) : 0;

  return (
    <div className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold">
            <Sparkles className="h-5 w-5 text-brand" /> AI удирдлага
          </h3>
          <p className="mt-1 text-[12.5px] text-ink/55">{v.keySet ? 'Claude API түлхүүр тохируулагдсан.' : 'Серверт ANTHROPIC_API_KEY алга.'}</p>
        </div>
        <button
          disabled={busy || !v.redis}
          onClick={() => save({ ...c, paused: !c.paused })}
          className={cn(btn, c.paused ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-red-600 text-red-700 hover:bg-red-600 hover:text-white')}
        >
          {c.paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          {c.paused ? 'AI-г асаах' : 'AI-г бүгдийг түр унтраах'}
        </button>
      </div>

      {c.paused && <p className="mt-3 border border-red-600/30 bg-red-600/5 px-3 py-2 text-[12.5px] text-red-700">Бүх AI зогссон байна. Хадгалсан хариултууд болон шуурхай сэрэмжлүүлэг ажилласаар байна.</p>}
      {v.spend.lastError && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[12.5px]">
          <span>⚠️ {/credit balance/i.test(v.spend.lastError.message) ? 'Anthropic кредит дууссан байна.' : v.spend.lastError.message}</span>
          <span className="flex gap-2">
            <a href="https://console.anthropic.com/settings/billing" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
              Цэнэглэх
            </a>
            <button onClick={() => call<AiView>('/api/admin/ai', { action: 'clearError' }).then(setV)} className="text-ink/50 hover:text-ink">
              Нуух
            </button>
          </span>
        </div>
      )}

      {/* spend */}
      <div className="mt-5 grid grid-cols-[auto_1fr] items-end gap-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-ink/50">Энэ сар ({v.spend.month})</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">{usd(v.spend.monthUsd)}</p>
          <p className="text-[11.5px] text-ink/50">{v.spend.calls} дуудлага · тооцоолсон дүн</p>
        </div>
        <div className="flex h-14 items-end gap-[3px]" aria-label="Сүүлийн 14 хоногийн зардал">
          {v.spend.days.map(d => (
            <div key={d.day} title={`${d.day}: ${usd(d.usd)}`} className="flex-1 bg-brand/70 transition-all hover:bg-brand" style={{ height: `${Math.max(3, (d.usd / max) * 100)}%`, opacity: d.usd ? 1 : 0.2 }} />
          ))}
        </div>
      </div>
      {c.budgetUsd > 0 && (
        <div className="mt-3">
          <div className="h-1.5 w-full bg-ink/10">
            <div className={cn('h-full transition-all', pct >= 90 ? 'bg-red-600' : 'bg-emerald-600')} style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-[11.5px] text-ink/50">
            Төсвийн {pct.toFixed(0)}% ({usd(v.spend.monthUsd)} / ${c.budgetUsd})
          </p>
        </div>
      )}

      {/* features */}
      <div className="mt-5 grid gap-1.5 sm:grid-cols-2">
        {(Object.keys(v.features) as AiFeature[]).map(f => {
          const on = !c.off.includes(f) && !c.paused;
          return (
            <label key={f} className={cn('flex cursor-pointer items-center justify-between gap-2 border px-3 py-2 text-[13px]', on ? 'border-ink/15' : 'border-ink/10 text-ink/45')}>
              <span>
                {v.features[f]}
                {v.spend.byFeature[f] ? <span className="ml-1.5 text-[11px] text-ink/45">{usd(v.spend.byFeature[f]!)}</span> : null}
              </span>
              <input type="checkbox" className="h-4 w-4 accent-[var(--brand)]" disabled={busy || c.paused} checked={!c.off.includes(f)} onChange={() => save({ ...c, off: c.off.includes(f) ? c.off.filter(x => x !== f) : [...c.off, f] })} />
            </label>
          );
        })}
      </div>

      <form
        className="mt-4 flex flex-wrap items-center gap-2"
        onSubmit={e => {
          e.preventDefault();
          save({ ...c, budgetUsd: Number(budget) || 0 });
        }}
      >
        <CircleDollarSign className="h-4 w-4 text-ink/50" />
        <span className="text-[12.5px] text-ink/60">Сарын төсөв ($):</span>
        <input value={budget} onChange={e => setBudget(e.target.value)} inputMode="decimal" placeholder="хязгааргүй" className="w-28 border border-ink/20 bg-paper px-2 py-1.5 text-sm outline-none focus:border-ink" />
        <button disabled={busy} className={cn(btn, 'border-ink/25 hover:border-ink')}>
          Хадгалах
        </button>
        <span className="text-[11px] text-ink/45">Хүрэхэд AI автоматаар зогсоно.</span>
      </form>

      <p className="mt-4 text-[11.5px] leading-relaxed text-ink/45">
        Бодит кредитийн үлдэгдлийг Anthropic зөвхөн консол дээр харуулдаг:{' '}
        <a href="https://console.anthropic.com/settings/billing" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 underline">
          console.anthropic.com <ExternalLink className="h-3 w-3" />
        </a>
        . Энд харагдах дүн нь хариу бүрийн токеноос тооцоолсон зардал.
      </p>
      {error && <p className="mt-2 text-[12.5px] text-red-600">{error}</p>}
    </div>
  );
}

// ---------------------------------------------------------------- Instagram

interface Draft {
  id: string;
  type: string;
  title: string;
  content: string;
}
type IgView = { connected: false; drafts: Draft[]; error?: string } | { connected: true; profile?: IgProfile; media?: IgMedia[]; drafts: Draft[]; error?: string };

const KINDS: { id: PostKind; label: string; hint: string }[] = [
  { id: 'image', label: 'Зураг пост', hint: 'JPEG зураг' },
  { id: 'carousel', label: 'Carousel', hint: '2–10 зураг/видео' },
  { id: 'reel', label: 'Reel', hint: 'MP4 видео, 9:16, 3–90 сек' },
  { id: 'story', label: 'Story', hint: 'Зураг эсвэл видео' },
];

function InstagramCard() {
  const { storage, user } = useSupabase();
  const [v, setV] = useState<IgView | null>(null);
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [kind, setKind] = useState<PostKind>('image');
  const [urls, setUrls] = useState<string[]>([]);
  const [caption, setCaption] = useState('');
  const [brief, setBrief] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    call<IgView>('/api/instagram')
      .then(setV)
      .catch(e => setMsg({ ok: false, text: (e as Error).message }));
  }, []);
  useEffect(load, [load]);

  const run = async <T,>(label: string, fn: () => Promise<T>, ok?: (r: T) => string) => {
    setBusy(label);
    setMsg(null);
    try {
      const r = await fn();
      if (ok) setMsg({ ok: true, text: ok(r) });
      return r;
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  };

  const upload = async (files: FileList) => {
    if (!storage || !user) return;
    await run('upload', async () => {
      const out: string[] = [];
      for (const f of Array.from(files).slice(0, 10)) {
        if (f.size > 300 * 1024 * 1024) throw new Error(`${f.name}: 300MB-аас том файл.`);
        const ext = (f.name.split('.').pop() || (f.type.startsWith('video') ? 'mp4' : 'jpg')).toLowerCase().replace(/[^a-z0-9]/g, '');
        const path = `users/${user.uid}/instagram/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
        const r = ref(storage, path);
        await uploadBytes(r, f, { contentType: f.type || undefined });
        out.push(await getDownloadURL(r));
      }
      setUrls(u => (kind === 'carousel' ? [...u, ...out].slice(0, 10) : out.slice(0, 1)));
    }, () => 'Файл орлоо.');
  };

  const publish = async () => {
    const r = await run('publish', () => call<{ state: 'published'; permalink?: string } | { state: 'processing'; containerId: string }>('/api/instagram', { action: 'publish', kind, urls, caption }));
    if (!r) return;
    if (r.state === 'processing') {
      setPending(r.containerId);
      setMsg({ ok: true, text: 'Instagram видеог боловсруулж байна. Хэдэн минутын дараа «Дуусгах» дарна уу.' });
    } else {
      setMsg({ ok: true, text: r.permalink ? `Нийтлэгдлээ: ${r.permalink}` : 'Нийтлэгдлээ!' });
      setUrls([]);
      setCaption('');
      load();
    }
  };

  if (!v) return <div className={card}>{msg ? <p className="text-sm text-red-600">{msg.text}</p> : <Loader2 className="h-5 w-5 animate-spin text-ink/40" />}</div>;

  return (
    <div className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="flex items-center gap-2 text-base font-semibold">
          <Instagram className="h-5 w-5 text-[#E1306C]" /> Instagram
        </h3>
        {v.connected && v.profile && (
          <div className="flex gap-2">
            <button disabled={!!busy} onClick={() => run('refresh', () => call('/api/instagram', { action: 'refresh' }), () => 'Token 60 хоногоор сунгагдлаа.').then(load)} className={cn(btn, 'border-ink/20 hover:border-ink')} title="Token сунгах">
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              disabled={!!busy}
              onClick={() => confirm('Instagram холболтыг салгах уу?') && run('disconnect', () => call('/api/instagram', { action: 'disconnect' })).then(load)}
              className={cn(btn, 'border-ink/20 hover:border-red-600 hover:text-red-600')}
              title="Салгах"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {!v.connected ? (
        <div className="mt-4">
          <ol className="list-decimal space-y-1 pl-5 text-[12.5px] leading-relaxed text-ink/65">
            <li>Instagram акаунтаа Professional (Creator эсвэл Business) болгоно.</li>
            <li>
              <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener noreferrer" className="underline">
                developers.facebook.com
              </a>{' '}
              дээр апп үүсгээд «Instagram API with Instagram Login» нэмнэ.
            </li>
            <li>instagram_business_basic, instagram_business_content_publish эрхтэй long-lived access token үүсгэнэ.</li>
            <li>Token-оо доор оруулна. Сервер дээр хадгалагдаж, браузерт буцаж ирэхгүй.</li>
          </ol>
          <form
            className="mt-4 flex gap-2"
            onSubmit={e => {
              e.preventDefault();
              run('connect', () => call<IgView>('/api/instagram', { action: 'connect', token }), () => 'Instagram холбогдлоо.').then(r => {
                if (r) {
                  setToken('');
                  load();
                }
              });
            }}
          >
            <input type="password" autoComplete="off" value={token} onChange={e => setToken(e.target.value)} placeholder="IGAA…" className="min-w-0 flex-1 border border-ink/20 bg-paper px-3 py-2 text-sm outline-none focus:border-ink" />
            <button disabled={!!busy || token.length < 20} className={cn(btn, 'border-ink bg-ink text-paper')}>
              {busy === 'connect' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />} Холбох
            </button>
          </form>
        </div>
      ) : (
        <>
          {v.profile && (
            <div className="mt-4 flex items-center gap-3">
              {v.profile.picture && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={v.profile.picture} alt="" className="h-11 w-11 rounded-full border border-ink/10" />
              )}
              <div className="text-[13px]">
                <b>@{v.profile.username}</b>
                <p className="text-ink/55">
                  {v.profile.followers ?? '—'} дагагч · {v.profile.mediaCount ?? '—'} пост · token {new Date(v.profile.refreshedAt).toLocaleDateString('mn-MN')}-нд
                </p>
              </div>
            </div>
          )}
          {v.error && <p className="mt-3 text-[12.5px] text-red-600">{v.error}</p>}

          {/* composer */}
          <div className="mt-5 flex flex-col gap-3 border-t border-ink/10 pt-4">
            <div className="flex flex-wrap gap-1.5">
              {KINDS.map(k => (
                <button
                  key={k.id}
                  onClick={() => {
                    setKind(k.id);
                    if (k.id !== 'carousel') setUrls(u => u.slice(0, 1));
                  }}
                  title={k.hint}
                  className={cn('border px-3 py-1.5 text-[12px] font-semibold', kind === k.id ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-ink/65 hover:border-ink/50')}
                >
                  {k.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input ref={file} type="file" hidden multiple={kind === 'carousel'} accept={kind === 'reel' ? 'video/mp4,video/quicktime' : 'image/jpeg,image/png,video/mp4'} onChange={e => e.target.files && upload(e.target.files)} />
              <button disabled={!!busy} onClick={() => file.current?.click()} className={cn(btn, 'border-ink/25 hover:border-ink')}>
                {busy === 'upload' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Файл оруулах
              </button>
              <span className="text-[11.5px] text-ink/45">{KINDS.find(k => k.id === kind)?.hint}</span>
            </div>
            {urls.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {urls.map(u => (
                  <div key={u} className="relative h-16 w-16 overflow-hidden border border-ink/15 bg-paper">
                    {/\.(mp4|mov|m4v)$/i.test(u) ? (
                      <span className="flex h-full items-center justify-center text-[10px] text-ink/50">видео</span>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={u} alt="" className="h-full w-full object-cover" />
                    )}
                    <button onClick={() => setUrls(x => x.filter(y => y !== u))} className="absolute right-0 top-0 bg-black/60 px-1 text-[10px] text-white" aria-label="Хасах">
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {v.drafts.length > 0 && (
              <select
                onChange={e => {
                  const d = v.drafts.find(x => x.id === e.target.value);
                  if (d) setBrief(`${d.title}\n\n${d.content}`);
                }}
                defaultValue=""
                className="border border-ink/20 bg-paper px-3 py-2 text-[13px]"
              >
                <option value="" disabled>
                  AI компанийн бэлэн контентоос сонгох ({v.drafts.length})
                </option>
                {v.drafts.map(d => (
                  <option key={d.id} value={d.id}>
                    [{d.type}] {d.title}
                  </option>
                ))}
              </select>
            )}
            <div className="flex gap-2">
              <textarea rows={2} value={brief} onChange={e => setBrief(e.target.value)} placeholder="Юуны тухай пост вэ? (AI caption бичнэ)" className="min-w-0 flex-1 border border-ink/20 bg-paper px-3 py-2 text-[13px] outline-none focus:border-ink" />
              <button disabled={!!busy || brief.trim().length < 3} onClick={() => run('caption', () => call<{ caption: string }>('/api/instagram', { action: 'caption', brief, kind })).then(r => r && setCaption(r.caption))} className={cn(btn, 'self-stretch border-brand text-brand hover:bg-brand hover:text-white')}>
                {busy === 'caption' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />} AI
              </button>
            </div>
            <textarea rows={5} value={caption} onChange={e => setCaption(e.target.value)} maxLength={2200} placeholder="Caption…" className="border border-ink/20 bg-paper px-3 py-2 text-[13px] outline-none focus:border-ink" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-ink/45">{caption.length}/2200</span>
              <div className="flex gap-2">
                {pending && (
                  <button
                    disabled={!!busy}
                    onClick={() =>
                      run('pending', () => call<{ state: string; permalink?: string }>('/api/instagram', { action: 'pending', containerId: pending })).then(r => {
                        if (r?.state === 'published') {
                          setPending(null);
                          setMsg({ ok: true, text: 'Нийтлэгдлээ!' });
                          load();
                        } else if (r) setMsg({ ok: true, text: 'Боловсруулж байна. Дахин түр хүлээгээрэй.' });
                      })
                    }
                    className={cn(btn, 'border-amber-600 text-amber-700')}
                  >
                    Дуусгах
                  </button>
                )}
                <button disabled={!!busy || !urls.length || (kind === 'carousel' && urls.length < 2)} onClick={() => confirm('Instagram-д одоо нийтлэх үү?') && publish()} className={cn(btn, 'border-[#E1306C] bg-[#E1306C] text-white')}>
                  {busy === 'publish' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Нийтлэх
                </button>
              </div>
            </div>
          </div>

          {v.media && v.media.length > 0 && (
            <div className="mt-5 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
              {v.media.map(m => (
                <a key={m.id} href={m.permalink} target="_blank" rel="noopener noreferrer" className="group relative aspect-square overflow-hidden bg-paper" title={m.caption?.slice(0, 80)}>
                  {m.media_url || m.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.media_type === 'VIDEO' ? (m.thumbnail_url ?? '') : (m.media_url ?? '')} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                  ) : (
                    <ImageIcon className="m-auto h-5 w-5 text-ink/30" />
                  )}
                  {m.like_count !== undefined && <span className="absolute bottom-0 left-0 bg-black/55 px-1 text-[10px] text-white">♥ {m.like_count}</span>}
                </a>
              ))}
            </div>
          )}
        </>
      )}
      {msg && <p className={cn('mt-3 break-all text-[12.5px]', msg.ok ? 'text-emerald-700' : 'text-red-600')}>{msg.text}</p>}
      <p className="mt-3 flex items-center gap-1 text-[11px] text-ink/40">
        <Power className="h-3 w-3" /> Reel-ийн видеог AI зураглаж чадахгүй; AI компани скрипт, caption бэлдэнэ, та бичлэгээ оруулна.
      </p>
    </div>
  );
}
