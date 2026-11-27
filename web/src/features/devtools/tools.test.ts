import { describe, expect, it } from 'vitest';
import { base64Decode, base64Encode, decodeJwt, formatJson, hashText, minifyJson, newUuids, parseInstant, runRegex, urlDecode, urlEncode } from './tools';

describe('developer tools', () => {
  it('formats and validates JSON', () => {
    expect(formatJson('{"a":1}')).toEqual({ ok: true, value: '{\n  "a": 1\n}' });
    expect(minifyJson('{ "a" : [1, 2] }')).toEqual({ ok: true, value: '{"a":[1,2]}' });
    expect(formatJson('{a:1}').ok).toBe(false);
  });

  it('round-trips Unicode through Base64 and URL encoding', () => {
    const text = 'Сайн уу こんにちは 👋';
    expect(base64Decode(base64Encode(text))).toEqual({ ok: true, value: text });
    expect(base64Decode('%%%').ok).toBe(false);
    expect(urlDecode(urlEncode(text))).toEqual({ ok: true, value: text });
    expect(urlDecode('%E0%A4%A').ok).toBe(false);
  });

  it('runs regular expressions with groups and reports bad patterns', () => {
    const r = runRegex('(\\d+)-(\\d+)', '', 'a 10-20 b 3-4');
    expect(r.ok && r.matches.map(m => m.groups)).toEqual([['10', '20'], ['3', '4']]);
    expect(runRegex('(', '', 'x').ok).toBe(false);
    const empty = runRegex('x*', '', 'abc');
    expect(empty.ok && empty.matches.length).toBeLessThan(5);
  });

  it('reads seconds, milliseconds and dates', () => {
    expect(parseInstant('1700000000')?.toISOString()).toBe('2023-11-14T22:13:20.000Z');
    expect(parseInstant('1700000000000')?.toISOString()).toBe('2023-11-14T22:13:20.000Z');
    expect(parseInstant('2026-11-27T00:00:00Z')?.getTime()).toBe(Date.UTC(2026, 10, 27));
    expect(parseInstant('not a date')).toBeNull();
  });

  it('decodes (but does not verify) JWTs', () => {
    const enc = (o: object) => base64Encode(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    const token = `${enc({ alg: 'HS256' })}.${enc({ sub: 'u1', exp: 1000 })}.sig`;
    const r = decodeJwt(token, 2_000_000);
    expect(r.ok && r.jwt.payload.sub).toBe('u1');
    expect(r.ok && r.jwt.expired).toBe(true);
    expect(decodeJwt('a.b').ok).toBe(false);
  });

  it('hashes with SHA-256 and makes unique UUIDs', async () => {
    expect(await hashText('abc', 'SHA-256')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    const ids = newUuids(5);
    expect(new Set(ids).size).toBe(5);
    expect(ids[0]).toMatch(/^[0-9a-f-]{36}$/);
  });
});
