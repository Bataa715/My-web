import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkLimits } from './rate-limit';

afterEach(() => vi.unstubAllEnvs());

describe('rate limits (memory fallback)', () => {
  it('blocks a user after the burst limit', async () => {
    vi.stubEnv('TUTOR_PER_10MIN', '2');
    expect((await checkLimits('TUTOR', 'u-burst')).ok).toBe(true);
    expect((await checkLimits('TUTOR', 'u-burst')).ok).toBe(true);
    expect(await checkLimits('TUTOR', 'u-burst')).toEqual({ ok: false, reason: 'burst' });
    expect((await checkLimits('TUTOR', 'someone-else')).ok).toBe(true);
  });

  it('applies the site-wide monthly cap', async () => {
    vi.stubEnv('PRONUNCIATION_PER_MONTH', '1');
    expect((await checkLimits('PRONUNCIATION', 'a')).ok).toBe(true);
    expect(await checkLimits('PRONUNCIATION', 'b')).toEqual({ ok: false, reason: 'month' });
  });
});
