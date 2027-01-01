/**
 * Public vulnerability and security-news feeds (no keys needed):
 *  - CISA KEV: vulnerabilities confirmed exploited in the wild,
 *  - NVD: newly published CRITICAL CVEs (CVSS v3.1 and v4.0),
 *  - GitHub Advisory Database: reviewed critical advisories for packages
 *    (composer/PHP, npm, pip, maven, go, …),
 *  - The Hacker News and BleepingComputer RSS for the news side.
 */

export type VulnSource = 'kev' | 'nvd' | 'ghsa';

export interface Vuln {
  id: string;
  title: string;
  summary: string;
  score: number | null;
  source: VulnSource;
  vendor?: string;
  product?: string;
  ecosystem?: string;
  url: string;
  /** ISO time */
  published: string;
  exploited: boolean;
  ransomware?: boolean;
  action?: string;
}

export interface NewsItem {
  title: string;
  url: string;
  source: string;
  published: string;
  summary: string;
  /** cover picture from the feed or the article's og:image */
  image?: string;
}

const UA = 'Mozilla/5.0 (compatible; secnews-digest/1.0)';
const get = async (url: string, accept = 'application/json') => {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept }, cache: 'no-store', signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${new URL(url).host} ${res.status}`);
  return res;
};
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

// ---------------------------------------------------------------- CISA KEV

interface KevRow {
  cveID: string;
  vendorProject: string;
  product: string;
  vulnerabilityName: string;
  dateAdded: string;
  shortDescription: string;
  requiredAction: string;
  knownRansomwareCampaignUse?: string;
}

export async function fetchKev(sinceDay: string): Promise<Vuln[]> {
  const j = (await (await get('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json')).json()) as { vulnerabilities: KevRow[] };
  return j.vulnerabilities
    .filter(v => v.dateAdded >= sinceDay)
    .map(v => ({
      id: v.cveID,
      title: v.vulnerabilityName,
      summary: clip(v.shortDescription, 400),
      score: null,
      source: 'kev' as const,
      vendor: v.vendorProject,
      product: v.product,
      url: `https://nvd.nist.gov/vuln/detail/${v.cveID}`,
      published: `${v.dateAdded}T00:00:00Z`,
      exploited: true,
      ransomware: v.knownRansomwareCampaignUse === 'Known',
      action: clip(v.requiredAction, 200),
    }));
}

// ---------------------------------------------------------------- NVD

interface NvdCve {
  id: string;
  published: string;
  descriptions: { lang: string; value: string }[];
  metrics?: Record<string, { cvssData: { baseScore: number } }[]>;
  references?: { url: string }[];
}

const nvdTime = (d: Date) => d.toISOString().replace('Z', '');

export async function fetchNvd(since: Date, until = new Date()): Promise<Vuln[]> {
  const base = `https://services.nvd.nist.gov/rest/json/cves/2.0?pubStartDate=${nvdTime(since)}&pubEndDate=${nvdTime(until)}&resultsPerPage=200`;
  const out = new Map<string, Vuln>();
  for (const f of ['cvssV3Severity=CRITICAL', 'cvssV4Severity=CRITICAL']) {
    try {
      const j = (await (await get(`${base}&${f}`)).json()) as { vulnerabilities: { cve: NvdCve }[] };
      for (const { cve } of j.vulnerabilities ?? []) {
        if (out.has(cve.id)) continue;
        const scores = Object.values(cve.metrics ?? {}).flatMap(list => list.map(m => m.cvssData?.baseScore).filter((x): x is number => typeof x === 'number'));
        const desc = cve.descriptions.find(d => d.lang === 'en')?.value ?? '';
        out.set(cve.id, {
          id: cve.id,
          title: clip(desc.split(/(?<=\.)\s/)[0] ?? desc, 160),
          summary: clip(desc, 400),
          score: scores.length ? Math.max(...scores) : null,
          source: 'nvd',
          url: `https://nvd.nist.gov/vuln/detail/${cve.id}`,
          published: `${cve.published}Z`,
          exploited: false,
        });
      }
    } catch (e) {
      console.error('[secnews] nvd', f, (e as Error).message);
    }
  }
  return [...out.values()];
}

// ---------------------------------------------------------------- GitHub advisories

interface Ghsa {
  ghsa_id: string;
  cve_id: string | null;
  summary: string;
  description: string | null;
  html_url: string;
  published_at: string;
  cvss?: { score: number | null } | null;
  vulnerabilities?: { package?: { ecosystem: string; name: string } }[];
}

export async function fetchGhsa(since: Date): Promise<Vuln[]> {
  const headers: Record<string, string> = { 'User-Agent': UA, Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/advisories?type=reviewed&severity=critical&per_page=50&sort=published&published=>=${since.toISOString().slice(0, 10)}`, {
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`github ${res.status}`);
  const list = (await res.json()) as Ghsa[];
  return list
    .filter(a => Date.parse(a.published_at) >= since.getTime())
    .map(a => {
      const pkg = a.vulnerabilities?.[0]?.package;
      return {
        id: a.cve_id || a.ghsa_id,
        title: clip(a.summary, 160),
        summary: clip((a.description ?? a.summary).replace(/\s+/g, ' '), 400),
        score: a.cvss?.score ?? null,
        source: 'ghsa' as const,
        ecosystem: pkg?.ecosystem,
        product: pkg?.name,
        url: a.html_url,
        published: a.published_at,
        exploited: false,
      };
    });
}

// ---------------------------------------------------------------- news (RSS)

const FEEDS = [
  { source: 'The Hacker News', url: 'https://feeds.feedburner.com/TheHackersNews' },
  { source: 'BleepingComputer', url: 'https://www.bleepingcomputer.com/feed/' },
];

const decodeXml = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();

const amp = (u: string) => u.replace(/&amp;/g, '&');
const httpsOnly = (u?: string) => (u && /^https:\/\//.test(u) ? u : undefined);

/** Picture of one RSS item: enclosure / media:content / media:thumbnail / first <img> in the body. */
export function rssImage(raw: string): string | undefined {
  const enc = raw.match(/<enclosure\b[^>]*>/)?.[0];
  if (enc && /type=["']image\//.test(enc)) return httpsOnly(amp(enc.match(/url=["']([^"']+)/)?.[1] ?? ''));
  const media = raw.match(/<media:(?:content|thumbnail)\b[^>]*url=["']([^"']+)/)?.[1];
  if (media) return httpsOnly(amp(media));
  const img = raw.match(/<img\b[^>]*src=["']([^"']+)/)?.[1] ?? raw.match(/&lt;img\b[\s\S]*?src=(?:&quot;|["'])([^"&]+)/)?.[1];
  return httpsOnly(img && amp(img));
}

/** og:image / twitter:image of an article page (only the head is read). */
export async function ogImage(url: string): Promise<string | undefined> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'text/html' }, cache: 'no-store', signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return undefined;
    const html = (await res.text()).slice(0, 200_000);
    const m =
      html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)(?::src)?["'][^>]*content=["']([^"']+)/i) ??
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["'](?:og:image|twitter:image)["']/i);
    return httpsOnly(m?.[1] && amp(m[1]));
  } catch {
    return undefined;
  }
}

export function parseRss(xml: string, source: string): NewsItem[] {
  const items: NewsItem[] = [];
  for (const m of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)) {
    const tag = (t: string) => decodeXml(m[1].match(new RegExp(`<${t}\\b[^>]*>([\\s\\S]*?)</${t}>`))?.[1] ?? '');
    const title = tag('title');
    const url = tag('link') || tag('guid');
    const date = Date.parse(tag('pubDate'));
    if (!title || !/^https?:\/\//.test(url)) continue;
    items.push({ title: clip(title, 200), url, source, published: Number.isFinite(date) ? new Date(date).toISOString() : new Date().toISOString(), summary: clip(tag('description'), 300), image: rssImage(m[1]) });
  }
  return items;
}

export async function fetchNews(since: Date): Promise<NewsItem[]> {
  const all = await Promise.all(
    FEEDS.map(f =>
      get(f.url, 'application/rss+xml, application/xml, text/xml')
        .then(r => r.text())
        .then(x => parseRss(x, f.source))
        .catch(e => {
          console.error('[secnews] rss', f.source, (e as Error).message);
          return [] as NewsItem[];
        })
    )
  );
  return all
    .flat()
    .filter(n => Date.parse(n.published) >= since.getTime())
    .sort((a, b) => b.published.localeCompare(a.published));
}

// ---------------------------------------------------------------- what is urgent

/** Widely deployed software: a critical bug here matters to almost everyone. */
const POPULAR =
  /\b(php|wordpress|drupal|joomla|laravel|symfony|apache|nginx|openssl|openssh|linux kernel|windows|exchange|sharepoint|outlook|office|chrome|chromium|firefox|safari|ios|android|fortinet|fortios|fortigate|cisco|ivanti|citrix|netscaler|palo alto|pan-os|vmware|esxi|vcenter|node\.?js|npm|next\.?js|react|java|spring|log4j|tomcat|jenkins|gitlab|github|docker|kubernetes|mysql|postgres|redis|mongodb|elasticsearch|confluence|jira|sonicwall|f5|big-ip|juniper|zyxel|veeam|moveit|sap|oracle|microsoft|apple|google)\b/i;

export function isUrgent(v: Vuln): boolean {
  if (v.exploited) return true;
  const text = `${v.title} ${v.summary} ${v.vendor ?? ''} ${v.product ?? ''} ${v.ecosystem ?? ''}`;
  if ((v.score ?? 0) >= 9.8) return true;
  return (v.score ?? 0) >= 9 && POPULAR.test(text);
}

/** Highest risk first: exploited, then score, then popular software. */
export function rank(list: Vuln[]): Vuln[] {
  const w = (v: Vuln) => (v.exploited ? 100 : 0) + (v.ransomware ? 5 : 0) + (v.score ?? 8) * 5 + (POPULAR.test(`${v.title} ${v.summary} ${v.vendor ?? ''} ${v.product ?? ''}`) ? 10 : 0);
  return [...list].sort((a, b) => w(b) - w(a));
}

/** One merged list, the same CVE seen in several feeds kept once (KEV wins). */
export function merge(...lists: Vuln[][]): Vuln[] {
  const out = new Map<string, Vuln>();
  for (const v of lists.flat()) {
    const prev = out.get(v.id);
    if (!prev) out.set(v.id, v);
    else out.set(v.id, { ...prev, ...v, exploited: prev.exploited || v.exploited, score: prev.score ?? v.score, vendor: prev.vendor ?? v.vendor, product: prev.product ?? v.product, action: prev.action ?? v.action });
  }
  return [...out.values()];
}
