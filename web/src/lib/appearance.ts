/**
 * Appearance preferences: light / dark / system, accent colour, density and
 * the page to open after signing in. Pure helpers, shared by the provider,
 * the settings page and the pre-paint script (which avoids a theme flash).
 */

export type ThemeMode = 'light' | 'dark' | 'system';
export type Density = 'comfortable' | 'compact';
export type Landing = '/' | '/dashboard';
/** Festive New Year look: 'auto' turns it on from 1 December to 15 January. */
export type Season = 'auto' | 'on' | 'off';

export interface Accent {
  id: string;
  label: string;
  /** brand colour on light / dark backgrounds */
  light: string;
  lightStrong: string;
  dark: string;
  darkStrong: string;
  /** "H S% L%" for shadcn components (bg-primary, focus rings) */
  hsl: string;
}

export const ACCENTS: Accent[] = [
  { id: 'crimson', label: 'Улаан', light: '#c41212', lightStrong: '#a50f0f', dark: '#ef4444', darkStrong: '#dc2626', hsl: '0 78% 42%' },
  { id: 'blue', label: 'Цэнхэр', light: '#1d4ed8', lightStrong: '#1e40af', dark: '#60a5fa', darkStrong: '#3b82f6', hsl: '224 76% 48%' },
  { id: 'green', label: 'Ногоон', light: '#15803d', lightStrong: '#166534', dark: '#4ade80', darkStrong: '#22c55e', hsl: '142 72% 29%' },
  { id: 'violet', label: 'Нил ягаан', light: '#6d28d9', lightStrong: '#5b21b6', dark: '#a78bfa', darkStrong: '#8b5cf6', hsl: '263 70% 50%' },
  { id: 'amber', label: 'Шар', light: '#b45309', lightStrong: '#92400e', dark: '#fbbf24', darkStrong: '#f59e0b', hsl: '26 90% 37%' },
  { id: 'teal', label: 'Оюу', light: '#0f766e', lightStrong: '#115e59', dark: '#2dd4bf', darkStrong: '#14b8a6', hsl: '175 77% 26%' },
];

/** Page background theme: the paper and card colours on light / dark. */
export interface Backdrop {
  id: string;
  label: string;
  light: { paper: string; surface: string };
  dark: { paper: string; surface: string };
}

export const BACKDROPS: Backdrop[] = [
  { id: 'snow', label: 'Цасан цагаан', light: { paper: '#f6f7f9', surface: '#ffffff' }, dark: { paper: '#111214', surface: '#1a1b1f' } },
  { id: 'mist', label: 'Манан цэнхэр', light: { paper: '#eef3f9', surface: '#ffffff' }, dark: { paper: '#0d1320', surface: '#151d2e' } },
  { id: 'mint', label: 'Гаа ногоон', light: { paper: '#eef6f1', surface: '#ffffff' }, dark: { paper: '#0d1612', surface: '#14211b' } },
  { id: 'blush', label: 'Ягаан', light: { paper: '#fbf0f2', surface: '#ffffff' }, dark: { paper: '#181013', surface: '#22171b' } },
  { id: 'lavender', label: 'Лаванда', light: { paper: '#f2f0fb', surface: '#ffffff' }, dark: { paper: '#12101d', surface: '#1b1829' } },
  { id: 'sand', label: 'Элс', light: { paper: '#f7f3ec', surface: '#fffdf9' }, dark: { paper: '#15130f', surface: '#1f1c16' } },
  { id: 'slate', label: 'Саарал', light: { paper: '#e9ecef', surface: '#f8f9fa' }, dark: { paper: '#0b0c0e', surface: '#16181b' } },
];

/** "#rrggbb" → "H S% L%" for the shadcn tokens. */
export function hexToHsl(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let h = 0;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = Math.round(h * 60 < 0 ? h * 60 + 360 : h * 60);
  return `${h} ${Math.round(sat * 100)}% ${Math.round(l * 100)}%`;
}

export interface Appearance {
  mode: ThemeMode;
  accent: string;
  backdrop: string;
  density: Density;
  landing: Landing;
  season: Season;
}

export const DEFAULT_APPEARANCE: Appearance = { mode: 'light', accent: 'crimson', backdrop: 'snow', density: 'comfortable', landing: '/', season: 'auto' };
export const APPEARANCE_KEY = 'appearance';

export function sanitizeAppearance(v: unknown): Appearance {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<Appearance>;
  return {
    mode: o.mode === 'dark' || o.mode === 'system' ? o.mode : 'light',
    accent: ACCENTS.some(a => a.id === o.accent) ? (o.accent as string) : 'crimson',
    backdrop: BACKDROPS.some(b => b.id === o.backdrop) ? (o.backdrop as string) : 'snow',
    density: o.density === 'compact' ? 'compact' : 'comfortable',
    landing: o.landing === '/dashboard' ? '/dashboard' : '/',
    season: o.season === 'on' || o.season === 'off' ? o.season : 'auto',
  };
}

/** Whether the New Year decorations show for this setting on this date. */
export function isFestive(season: Season, now = new Date()): boolean {
  if (season !== 'auto') return season === 'on';
  const m = now.getMonth();
  const d = now.getDate();
  return m === 11 || (m === 0 && d <= 15);
}

export const resolveDark = (mode: ThemeMode, systemDark: boolean) => mode === 'dark' || (mode === 'system' && systemDark);

/** CSS variables and classes to put on <html>. */
export function appearanceVars(a: Appearance) {
  const acc = ACCENTS.find(x => x.id === a.accent) ?? ACCENTS[0];
  return {
    '--accent-l': acc.light,
    '--accent-ls': acc.lightStrong,
    '--accent-d': acc.dark,
    '--accent-ds': acc.darkStrong,
    '--accent-hsl': acc.hsl,
    ...backdropVars(a.backdrop),
  } as Record<string, string>;
}

function backdropVars(id: string): Record<string, string> {
  const b = BACKDROPS.find(x => x.id === id) ?? BACKDROPS[0];
  return {
    '--paper-l': b.light.paper,
    '--surface-l': b.light.surface,
    '--paper-d': b.dark.paper,
    '--surface-d': b.dark.surface,
    '--bg-hsl-l': hexToHsl(b.light.paper),
    '--card-hsl-l': hexToHsl(b.light.surface),
    '--bg-hsl-d': hexToHsl(b.dark.paper),
    '--card-hsl-d': hexToHsl(b.dark.surface),
  };
}

export function applyAppearance(root: HTMLElement, a: Appearance, systemDark: boolean) {
  const dark = resolveDark(a.mode, systemDark);
  root.classList.toggle('dark', dark);
  root.classList.toggle('light', !dark);
  root.classList.toggle('density-compact', a.density === 'compact');
  root.classList.toggle('season-newyear', isFestive(a.season));
  for (const [k, v] of Object.entries(appearanceVars(a))) root.style.setProperty(k, v);
}

/**
 * Inline script for <head>: applies the saved appearance before the first
 * paint. Kept tiny and dependency-free; mirrors applyAppearance.
 */
export function prePaintScript() {
  const accents = Object.fromEntries(ACCENTS.map(a => [a.id, [a.light, a.lightStrong, a.dark, a.darkStrong, a.hsl]]));
  const backdrops = Object.fromEntries(BACKDROPS.map(b => [b.id, backdropVars(b.id)]));
  return `(function(){try{var r=document.documentElement;r.setAttribute('data-theme','aot');var a=JSON.parse(localStorage.getItem('${APPEARANCE_KEY}')||'{}');var m=a.mode||'light';var d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);r.classList.add(d?'dark':'light');if(a.density==='compact')r.classList.add('density-compact');var s=a.season||'auto',n=new Date(),f=s==='on'||(s==='auto'&&(n.getMonth()===11||(n.getMonth()===0&&n.getDate()<=15)));if(f)r.classList.add('season-newyear');var c=${JSON.stringify(accents)}[a.accent];if(c){r.style.setProperty('--accent-l',c[0]);r.style.setProperty('--accent-ls',c[1]);r.style.setProperty('--accent-d',c[2]);r.style.setProperty('--accent-ds',c[3]);r.style.setProperty('--accent-hsl',c[4]);}var b=${JSON.stringify(backdrops)}[a.backdrop||'snow'];if(b){for(var k in b)r.style.setProperty(k,b[k]);}}catch(e){}})();`;
}
