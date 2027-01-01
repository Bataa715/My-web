import { describe, expect, it } from 'vitest';
import { isUrgent, merge, parseRss, rank, rssImage, type Vuln } from './sources';

const v = (x: Partial<Vuln>): Vuln => ({ id: 'CVE-1', title: 't', summary: '', score: null, source: 'nvd', url: 'https://x', published: '2026-12-27T00:00:00Z', exploited: false, ...x });

describe('secnews sources', () => {
  it('parses RSS items with CDATA and entities', () => {
    const xml = `<rss><channel><title>Feed</title><item><title><![CDATA[PHP RCE &amp; more]]></title><link>https://ex.com/a</link><pubDate>Sat, 26 Dec 2026 10:00:00 GMT</pubDate><description><![CDATA[<p>Patch now</p>]]></description></item><item><title>No link</title></item></channel></rss>`;
    const out = parseRss(xml, 'Ex');
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ title: 'PHP RCE & more', url: 'https://ex.com/a', source: 'Ex', summary: 'Patch now', published: '2026-12-26T10:00:00.000Z' });
  });

  it('finds a story picture in enclosure, media tags or the body, https only', () => {
    expect(rssImage('<enclosure length="1" type="image/jpeg" url="https://img.ex/a.jpg?x=1&amp;y=2"/>')).toBe('https://img.ex/a.jpg?x=1&y=2');
    expect(rssImage('<media:content url="https://img.ex/b.png" medium="image"/>')).toBe('https://img.ex/b.png');
    expect(rssImage('<description>&lt;img src=&quot;https://img.ex/c.webp&quot;&gt;</description>')).toBe('https://img.ex/c.webp');
    expect(rssImage('<enclosure type="audio/mpeg" url="https://x/a.mp3"/>')).toBeUndefined();
    expect(rssImage('<media:thumbnail url="http://insecure/x.jpg"/>')).toBeUndefined();
  });

  it('flags exploited, 9.8+, and critical bugs in popular software as urgent', () => {
    expect(isUrgent(v({ exploited: true }))).toBe(true);
    expect(isUrgent(v({ score: 9.8 }))).toBe(true);
    expect(isUrgent(v({ score: 9.1, title: 'PHP-CGI argument injection' }))).toBe(true);
    expect(isUrgent(v({ score: 9.1, title: 'Obscure plugin XSS' }))).toBe(false);
    expect(isUrgent(v({ score: 7.5, title: 'WordPress bug' }))).toBe(false);
  });

  it('merges duplicates keeping exploitation and score, ranks exploited first', () => {
    const m = merge([v({ id: 'CVE-9', score: 9.8 })], [v({ id: 'CVE-9', source: 'kev', exploited: true, vendor: 'Acme' }), v({ id: 'CVE-2', score: 10 })]);
    expect(m).toHaveLength(2);
    const nine = m.find(x => x.id === 'CVE-9')!;
    expect(nine).toMatchObject({ exploited: true, score: 9.8, vendor: 'Acme', source: 'kev' });
    expect(rank(m)[0].id).toBe('CVE-9');
  });
});
