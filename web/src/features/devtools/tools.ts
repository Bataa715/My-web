/** Developer utilities. Pure and browser-safe; everything runs locally. */

export type Result = { ok: true; value: string } | { ok: false; error: string };
const ok = (value: string): Result => ({ ok: true, value });
const err = (error: string): Result => ({ ok: false, error });

export function formatJson(input: string, indent = 2): Result {
  if (!input.trim()) return err('JSON оруулна уу.');
  try {
    return ok(JSON.stringify(JSON.parse(input), null, indent));
  } catch (e) {
    return err(`JSON буруу: ${(e as Error).message}`);
  }
}

export function minifyJson(input: string): Result {
  return formatJson(input, 0);
}

/** UTF-8 safe Base64 (Mongolian and Japanese text survive the round trip). */
export function base64Encode(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach(b => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

export function base64Decode(b64: string): Result {
  try {
    const clean = b64.trim().replace(/-/g, '+').replace(/_/g, '/');
    const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    return ok(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return err('Base64 буруу эсвэл текст биш өгөгдөл байна.');
  }
}

export function urlEncode(text: string) {
  return encodeURIComponent(text);
}

export function urlDecode(text: string): Result {
  try {
    return ok(decodeURIComponent(text.replace(/\+/g, ' ')));
  } catch {
    return err('URL кодчлол буруу байна.');
  }
}

export interface RegexMatch {
  index: number;
  match: string;
  groups: string[];
}

export function runRegex(pattern: string, flags: string, text: string): { ok: true; matches: RegexMatch[] } | { ok: false; error: string } {
  if (!pattern) return { ok: true, matches: [] };
  let re: RegExp;
  try {
    re = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`);
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
  const matches: RegexMatch[] = [];
  for (const m of text.matchAll(re)) {
    matches.push({ index: m.index ?? 0, match: m[0], groups: m.slice(1).map(g => g ?? '') });
    if (matches.length >= 500 || m[0] === '') break; // guard against empty-match loops
  }
  return { ok: true, matches };
}

/** Accepts seconds, milliseconds or any date string; returns the instant or null. */
export function parseInstant(input: string): Date | null {
  const t = input.trim();
  if (!t) return null;
  if (/^-?\d+(\.\d+)?$/.test(t)) {
    const n = Number(t);
    // 10 digits ≈ seconds until year 2286; longer = milliseconds
    return new Date(Math.abs(n) < 1e11 ? n * 1000 : n);
  }
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? null : d;
}

export interface JwtParts {
  header: unknown;
  payload: Record<string, unknown>;
  /** seconds since epoch, if present */
  exp?: number;
  expired?: boolean;
}

/**
 * Reads a JWT's header and payload. This does NOT verify the signature —
 * anyone can create a token with any payload. Never trust it for auth.
 */
export function decodeJwt(token: string, now = Date.now()): { ok: true; jwt: JwtParts } | { ok: false; error: string } {
  const parts = token.trim().split('.');
  if (parts.length !== 3) return { ok: false, error: 'JWT 3 хэсэгтэй (header.payload.signature) байх ёстой.' };
  const h = base64Decode(parts[0]);
  const p = base64Decode(parts[1]);
  if (!h.ok || !p.ok) return { ok: false, error: 'JWT-ийн хэсгүүдийг уншиж чадсангүй.' };
  try {
    const payload = JSON.parse(p.value) as Record<string, unknown>;
    const exp = typeof payload.exp === 'number' ? payload.exp : undefined;
    return { ok: true, jwt: { header: JSON.parse(h.value), payload, exp, expired: exp !== undefined ? exp * 1000 < now : undefined } };
  } catch {
    return { ok: false, error: 'JWT-ийн агуулга JSON биш байна.' };
  }
}

export const HASHES = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;

export async function hashText(text: string, algo: (typeof HASHES)[number]): Promise<string> {
  const digest = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function newUuids(n: number): string[] {
  return Array.from({ length: Math.max(1, Math.min(50, n)) }, () => crypto.randomUUID());
}
