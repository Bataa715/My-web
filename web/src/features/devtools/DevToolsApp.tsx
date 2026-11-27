'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { Chip, fieldClass, ghostButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import { HASHES, base64Decode, base64Encode, decodeJwt, formatJson, hashText, minifyJson, newUuids, parseInstant, runRegex, urlDecode, urlEncode, type Result } from './tools';

const TABS = [
  { id: 'json', label: 'JSON' },
  { id: 'base64', label: 'Base64' },
  { id: 'url', label: 'URL' },
  { id: 'regex', label: 'Regex' },
  { id: 'time', label: 'Timestamp' },
  { id: 'jwt', label: 'JWT' },
  { id: 'hash', label: 'Hash' },
  { id: 'uuid', label: 'UUID' },
] as const;
type Tab = (typeof TABS)[number]['id'];

const mono = cn(fieldClass, 'min-h-[180px] resize-y font-mono text-xs leading-relaxed');

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      disabled={!text}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1200);
        } catch {
          /* clipboard blocked */
        }
      }}
      className={ghostButton}
    >
      {done ? <Check className="h-3.5 w-3.5 text-[#15803d]" /> : <Copy className="h-3.5 w-3.5" />} Хуулах
    </button>
  );
}

function Output({ result, label = 'Үр дүн' }: { result: Result | null; label?: string }) {
  if (!result) return null;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/55">{label}</span>
        {result.ok && <CopyButton text={result.value} />}
      </div>
      {result.ok ? (
        <pre className="max-h-[50vh] overflow-auto whitespace-pre-wrap break-all border border-ink/15 bg-surface p-3 font-mono text-xs">{result.value}</pre>
      ) : (
        <p className="border border-brand/40 bg-brand/5 px-3 py-2 text-sm text-brand" role="alert">{result.error}</p>
      )}
    </div>
  );
}

/** Two-way converter: text in, result out, with a direction switch. */
function Converter({ encode, decode, encodeLabel, decodeLabel }: { encode: (s: string) => Result; decode: (s: string) => Result; encodeLabel: string; decodeLabel: string }) {
  const [input, setInput] = useState('');
  const [dir, setDir] = useState<'enc' | 'dec'>('enc');
  const result = input ? (dir === 'enc' ? encode(input) : decode(input)) : null;
  return (
    <div className="space-y-3">
      <div className="flex gap-1.5">
        <Chip active={dir === 'enc'} onClick={() => setDir('enc')}>{encodeLabel}</Chip>
        <Chip active={dir === 'dec'} onClick={() => setDir('dec')}>{decodeLabel}</Chip>
      </div>
      <textarea value={input} onChange={e => setInput(e.target.value)} className={mono} placeholder="Текст оруулна уу…" aria-label="Оролт" spellCheck={false} />
      <Output result={result} />
    </div>
  );
}

export default function DevToolsApp() {
  const [tab, setTab] = useState<Tab>('json');
  return (
    <ToolPageShell
      title="Developer Toolkit"
      description="Хөгжүүлэгчийн өдөр тутмын хэрэгслүүд. Бүх тооцоо таны browser дотор хийгдэнэ — юу ч сервер рүү илгээгдэхгүй."
      breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Developer Toolkit' }]}
    >
      <div className="mb-5 flex flex-wrap gap-1.5" role="tablist">
        {TABS.map(t => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn('border px-3 py-1.5 text-xs', tab === t.id ? 'border-brand bg-brand text-white' : 'border-ink/20 hover:border-ink/50')}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="border border-ink bg-surface/70 p-4 sm:p-6" role="tabpanel">
        {tab === 'json' && <JsonTool />}
        {tab === 'base64' && <Converter encode={s => ({ ok: true, value: base64Encode(s) })} decode={base64Decode} encodeLabel="Кодлох" decodeLabel="Тайлах" />}
        {tab === 'url' && <Converter encode={s => ({ ok: true, value: urlEncode(s) })} decode={urlDecode} encodeLabel="Кодлох" decodeLabel="Тайлах" />}
        {tab === 'regex' && <RegexTool />}
        {tab === 'time' && <TimeTool />}
        {tab === 'jwt' && <JwtTool />}
        {tab === 'hash' && <HashTool />}
        {tab === 'uuid' && <UuidTool />}
      </div>
    </ToolPageShell>
  );
}

function JsonTool() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'pretty' | 'min'>('pretty');
  const result = input ? (mode === 'pretty' ? formatJson(input) : minifyJson(input)) : null;
  return (
    <div className="space-y-3">
      <div className="flex gap-1.5">
        <Chip active={mode === 'pretty'} onClick={() => setMode('pretty')}>Гоё хэлбэрт</Chip>
        <Chip active={mode === 'min'} onClick={() => setMode('min')}>Шахах</Chip>
        {result?.ok && <span className="ml-2 inline-flex items-center gap-1 text-xs text-[#15803d]"><Check className="h-3.5 w-3.5" /> Зөв JSON</span>}
      </div>
      <textarea value={input} onChange={e => setInput(e.target.value)} className={mono} placeholder='{"name": "MyWord"}' aria-label="JSON" spellCheck={false} />
      <Output result={result} />
    </div>
  );
}

function RegexTool() {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('');
  const r = useMemo(() => runRegex(pattern, flags, text), [pattern, flags, text]);
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <span className="self-center font-mono text-ink/50">/</span>
        <input value={pattern} onChange={e => setPattern(e.target.value)} className={cn(fieldClass, 'font-mono')} placeholder="(\d+)-(\d+)" aria-label="Pattern" spellCheck={false} />
        <span className="self-center font-mono text-ink/50">/</span>
        <input value={flags} onChange={e => setFlags(e.target.value.replace(/[^dgimsuy]/g, ''))} className={cn(fieldClass, 'w-20 font-mono')} aria-label="Flags" />
      </div>
      <textarea value={text} onChange={e => setText(e.target.value)} className={mono} placeholder="Шалгах текст…" aria-label="Текст" spellCheck={false} />
      {!r.ok ? (
        <p className="border border-brand/40 bg-brand/5 px-3 py-2 text-sm text-brand" role="alert">{r.error}</p>
      ) : pattern ? (
        <div>
          <p className="mb-2 text-xs text-ink/60">{r.matches.length} тохирол</p>
          <ol className="max-h-[40vh] space-y-1 overflow-auto font-mono text-xs">
            {r.matches.map((m, i) => (
              <li key={i} className="border border-ink/10 bg-surface px-2 py-1">
                <span className="text-ink/45">@{m.index}</span> <span className="text-brand">{m.match || '∅'}</span>
                {m.groups.length > 0 && <span className="text-ink/60"> · {m.groups.map((g, j) => `$${j + 1}=${g}`).join(' ')}</span>}
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
}

function TimeTool() {
  const [input, setInput] = useState('');
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const d = parseInstant(input);
  const rows = d
    ? [
        ['Unix (секунд)', String(Math.floor(d.getTime() / 1000))],
        ['Unix (мс)', String(d.getTime())],
        ['ISO 8601 (UTC)', d.toISOString()],
        ['Танай цагаар', d.toLocaleString('mn-MN')],
      ]
    : [];
  return (
    <div className="space-y-3">
      <p className="text-xs text-ink/60">Одоо: <span className="font-mono">{Math.floor(now / 1000)}</span> · {new Date(now).toLocaleString('mn-MN')}</p>
      <input value={input} onChange={e => setInput(e.target.value)} className={cn(fieldClass, 'font-mono')} placeholder="1700000000, 1700000000000 эсвэл 2026-11-27T09:00" aria-label="Цаг" />
      {input && !d && <p className="text-sm text-brand" role="alert">Танигдсангүй.</p>}
      {rows.length > 0 && (
        <table className="w-full text-sm">
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k} className="border-b border-ink/10">
                <td className="py-2 pr-4 text-xs text-ink/55">{k}</td>
                <td className="py-2 font-mono text-xs">{v}</td>
                <td className="py-2 text-right"><CopyButton text={v} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function JwtTool() {
  const [token, setToken] = useState('');
  const r = token ? decodeJwt(token) : null;
  return (
    <div className="space-y-3">
      <p className="flex items-start gap-2 border border-[#b45309]/40 bg-[#b45309]/5 px-3 py-2 text-xs text-[#b45309]">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Зөвхөн агуулгыг уншина — гарын үсгийг ШАЛГАХГҮЙ. Хэн ч дурын агуулгатай токен үүсгэж чадна, тиймээс үүгээр хэрэглэгчийг баталгаажуулж болохгүй.
      </p>
      <textarea value={token} onChange={e => setToken(e.target.value)} className={mono} placeholder="eyJhbGciOi…" aria-label="JWT" spellCheck={false} />
      {r && !r.ok && <p className="text-sm text-brand" role="alert">{r.error}</p>}
      {r?.ok && (
        <div className="grid gap-3 md:grid-cols-2">
          <Output result={{ ok: true, value: JSON.stringify(r.jwt.header, null, 2) }} label="Header" />
          <Output result={{ ok: true, value: JSON.stringify(r.jwt.payload, null, 2) }} label="Payload" />
          {r.jwt.exp !== undefined && (
            <p className={cn('text-sm md:col-span-2', r.jwt.expired ? 'text-brand' : 'text-[#15803d]')}>
              Дуусах: {new Date(r.jwt.exp * 1000).toLocaleString('mn-MN')} ({r.jwt.expired ? 'хугацаа дууссан' : 'хүчинтэй хугацаанд'})
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function HashTool() {
  const [text, setText] = useState('');
  const [algo, setAlgo] = useState<(typeof HASHES)[number]>('SHA-256');
  const [out, setOut] = useState('');
  useEffect(() => {
    let cancelled = false;
    hashText(text, algo).then(h => !cancelled && setOut(h));
    return () => {
      cancelled = true;
    };
  }, [text, algo]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">{HASHES.map(h => <Chip key={h} active={algo === h} onClick={() => setAlgo(h)}>{h}</Chip>)}</div>
      <textarea value={text} onChange={e => setText(e.target.value)} className={mono} placeholder="Текст…" aria-label="Текст" />
      <Output result={{ ok: true, value: out }} label={`${algo}${text ? '' : ' (хоосон текст)'}`} />
      <p className="text-xs text-ink/50">Нууц үг хадгалахад SHA бус bcrypt/argon2 зэрэг удаан hash ашигладаг.</p>
    </div>
  );
}

function UuidTool() {
  const [n, setN] = useState(5);
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => setIds(newUuids(5)), []);
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <input type="number" min={1} max={50} value={n} onChange={e => setN(Number(e.target.value) || 1)} className={cn(fieldClass, 'w-24')} aria-label="Тоо" />
        <button type="button" onClick={() => setIds(newUuids(n))} className={ghostButton}>Үүсгэх (v4)</button>
        <CopyButton text={ids.join('\n')} />
      </div>
      <pre className="border border-ink/15 bg-surface p-3 font-mono text-xs">{ids.join('\n')}</pre>
    </div>
  );
}
