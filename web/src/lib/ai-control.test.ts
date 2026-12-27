import { describe, expect, it } from 'vitest';
import { cleanControl, costUsd } from './ai-control';

describe('ai-control', () => {
  it('prices tokens per model, cache reads at 10%', () => {
    expect(costUsd('claude-haiku-5-5', { input_tokens: 1_000_000, output_tokens: 1_000_000 })).toBeCloseTo(0.6);
    expect(costUsd('claude-sonnet-5-5', { input_tokens: 0, cache_read_input_tokens: 1_000_000 })).toBeCloseTo(0.2);
    expect(costUsd('unknown-model', { output_tokens: 1_000_000 })).toBeCloseTo(10);
  });
  it('cleans the switchboard', () => {
    expect(cleanControl({ paused: 'yes', off: ['learn', 'nope', 'learn'], budgetUsd: -5 })).toEqual({ paused: false, off: ['learn'], budgetUsd: 0 });
    expect(cleanControl({ paused: true, budgetUsd: '12.5' })).toEqual({ paused: true, off: [], budgetUsd: 12.5 });
  });
});
