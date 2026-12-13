import { describe, expect, it } from 'vitest';
import { appearanceVars, isFestive, prePaintScript, resolveDark, sanitizeAppearance } from './appearance';
import { validateBackup } from '@/features/settings/backup';

describe('appearance', () => {
  it('falls back to safe defaults for unknown values', () => {
    expect(sanitizeAppearance({ mode: 'neon', accent: 'pink', density: 'x', landing: '/evil' })).toEqual({
      mode: 'light',
      accent: 'crimson',
      backdrop: 'snow',
      density: 'comfortable',
      landing: '/',
      season: 'auto',
    });
    expect(sanitizeAppearance(null).mode).toBe('light');
  });

  it('follows the system only in system mode', () => {
    expect(resolveDark('system', true)).toBe(true);
    expect(resolveDark('system', false)).toBe(false);
    expect(resolveDark('light', true)).toBe(false);
    expect(resolveDark('dark', false)).toBe(true);
  });

  it('exposes accent colours as CSS variables and in the pre-paint script', () => {
    const vars = appearanceVars(sanitizeAppearance({ accent: 'blue' }));
    expect(vars['--accent-l']).toBe('#1d4ed8');
    expect(vars['--accent-hsl']).toMatch(/^\d+ \d+% \d+%$/);
    const mint = appearanceVars(sanitizeAppearance({ backdrop: 'mint' }));
    expect(mint['--paper-l']).toBe('#eef6f1');
    expect(mint['--bg-hsl-l']).toMatch(/^\d+ \d+% \d+%$/);
    expect(sanitizeAppearance({ backdrop: 'neon' }).backdrop).toBe('snow');
    // the inline script must be valid JavaScript
    expect(() => new Function(prePaintScript())).not.toThrow();
  });
  it('shows the New Year look in season, or when forced', () => {
    expect(isFestive('auto', new Date(2026, 11, 1))).toBe(true);
    expect(isFestive('auto', new Date(2027, 0, 15))).toBe(true);
    expect(isFestive('auto', new Date(2027, 0, 16))).toBe(false);
    expect(isFestive('auto', new Date(2026, 10, 30))).toBe(false);
    expect(isFestive('on', new Date(2026, 6, 1))).toBe(true);
    expect(isFestive('off', new Date(2026, 11, 31))).toBe(false);
    expect(sanitizeAppearance({ season: 'xmas' }).season).toBe('auto');
  });
});

describe('backup files', () => {
  const ok = { app: 'MyWord', version: 1, exportedAt: '', uid: 'x', profile: null, collections: { todos: [{ id: 'a1', data: { task: 'x' } }] } };
  it('accepts a valid backup', () => expect(validateBackup(ok)).toBeNull());
  it('rejects foreign files, unknown sections and bad ids', () => {
    expect(validateBackup({ app: 'Other' })).not.toBeNull();
    expect(validateBackup({ ...ok, collections: { secrets: [] } })).toMatch(/secrets/);
    expect(validateBackup({ ...ok, collections: { todos: [{ id: '../users/other', data: {} }] } })).not.toBeNull();
  });
});
