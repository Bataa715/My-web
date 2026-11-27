import { describe, expect, it } from 'vitest';
import { isNetworkError, resolveReplay, type QueuedOp } from './offline';

type Op = Extract<QueuedOp, { kind: 'set' | 'update' }>;
const apply = (cur: Record<string, unknown>, op: Op) => (op.kind === 'update' ? { ...cur, ...op.updates } : op.merge ? { ...cur, ...op.data } : { ...op.data });

describe('offline replay', () => {
  it('applies normally when the server did not change', () => {
    const op: Op = { kind: 'update', path: 'p', updates: { body: 'new' }, base: { title: 'a', body: 'old' }, at: 1 };
    expect(resolveReplay(op, { title: 'a', body: 'old' }, apply)).toEqual({ data: { title: 'a', body: 'new' }, conflict: false });
  });

  it('merges changes to different fields without a conflict', () => {
    const op: Op = { kind: 'update', path: 'p', updates: { body: 'mine' }, base: { title: 'a', body: 'old' }, at: 1 };
    expect(resolveReplay(op, { title: 'theirs', body: 'old' }, apply)).toEqual({ data: { title: 'theirs', body: 'mine' }, conflict: false });
  });

  it('flags a conflict when both changed the same field (this device wins)', () => {
    const op: Op = { kind: 'update', path: 'p', updates: { body: 'mine', updatedAt: 2 }, base: { body: 'old', updatedAt: 1 }, at: 1 };
    const r = resolveReplay(op, { body: 'theirs', updatedAt: 3 }, apply);
    expect(r.conflict).toBe(true);
    expect(r.data.body).toBe('mine');
  });

  it('ignores updatedAt-only differences', () => {
    const op: Op = { kind: 'update', path: 'p', updates: { updatedAt: 5 }, base: { updatedAt: 1 }, at: 1 };
    expect(resolveReplay(op, { updatedAt: 3 }, apply).conflict).toBe(false);
  });

  it('keeps server-only fields on a full replace', () => {
    const op: Op = { kind: 'set', path: 'p', data: { a: 1 }, merge: false, base: { a: 0 }, at: 1 };
    expect(resolveReplay(op, { a: 0, b: 2 }, apply)).toEqual({ data: { b: 2, a: 1 }, conflict: false });
  });

  it('recognises network failures', () => {
    expect(isNetworkError(new Error('TypeError: Failed to fetch'))).toBe(true);
    expect(isNetworkError({ message: 'Load failed' })).toBe(true);
    expect(isNetworkError(new Error('permission denied'))).toBe(false);
  });
});
