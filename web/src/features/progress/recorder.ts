'use client';

import { buildEvent, type ActivityEvent, type ActivityType, type Area } from './rules';

/**
 * App-wide activity recorder. Any module — React or not (the Full Stack and
 * Cyber stores are plain JS) — calls `recordActivity(...)`; the
 * <ActivityBridge/> mounted for signed-in users does the actual write.
 *
 * Each event id is deterministic, and the writer skips ids that already
 * exist, so refreshing, double clicks or replays never pay XP twice.
 */

type Writer = (ev: ActivityEvent) => Promise<void>;

let writer: Writer | null = null;
const queue: ActivityEvent[] = [];
const seen = new Set<string>();

export function setActivityWriter(w: Writer | null) {
  writer = w;
  if (w) while (queue.length) void w(queue.shift()!).catch(() => {});
}

export function recordActivity(
  type: ActivityType,
  ref: string,
  opts: { label?: string; area?: Area; xp?: number; amount?: number } = {}
) {
  const ev = buildEvent(type, ref, opts);
  if (seen.has(ev.id)) return;
  seen.add(ev.id);
  if (writer) void writer(ev).catch(() => seen.delete(ev.id));
  else queue.push(ev);
}

/** Tests only */
export function _resetRecorder() {
  writer = null;
  queue.length = 0;
  seen.clear();
}
