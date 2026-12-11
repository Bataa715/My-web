import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { PROBLEMS, SQL_PROBLEMS, TOPICS } from './data/problems.js';
import { deepEqual } from './lib/sandbox.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
const python = ['python3', 'python'].find(cmd => spawnSync(cmd, ['--version']).status === 0);

function runJs(source: string, fn: string, args: unknown[]) {
  const ctx: any = {};
  vm.runInNewContext(`${source}\n;this.__f = ${fn}`, ctx);
  return ctx.__f(...structuredClone(args));
}

function runPy(source: string, fn: string, cases: { args: unknown[] }[]) {
  const script = `${source}\nimport json, sys\ncases = json.loads(sys.stdin.read())\nprint(json.dumps([${fn}(*c["args"]) for c in cases]))`;
  const r = spawnSync(python!, ['-c', script], { input: JSON.stringify(cases), encoding: 'utf-8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout) as unknown[];
}

describe('practice problems', () => {
  it('have unique ids, known topics and visible + hidden tests', () => {
    const ids = [...PROBLEMS, ...SQL_PROBLEMS].map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PROBLEMS) {
      expect(TOPICS).toContain(p.topic);
      expect(p.cases.some(c => !c.hidden), `${p.id} visible case`).toBe(true);
      expect(p.hints.length, `${p.id} hints`).toBeGreaterThan(0);
      expect(p.js.starter).toContain(p.js.fn);
      expect(p.py.starter).toContain(`def ${p.py.fn}(`);
    }
  });

  it.each(PROBLEMS.map(p => [p.id, p] as const))('%s: JS solution passes every test', (_id, p) => {
    for (const c of p.cases) expect(deepEqual(runJs(p.js.solution, p.js.fn, c.args), c.expect), `${p.id} ${JSON.stringify(c.args)}`).toBe(true);
  });

  it.runIf(python).each(PROBLEMS.map(p => [p.id, p] as const))('%s: Python solution passes every test', (_id, p) => {
    const got = runPy(p.py.solution, p.py.fn, p.cases);
    // JSON turns Python int dict keys into strings, like the browser runner does
    p.cases.forEach((c, i) => expect(deepEqual(got[i] ?? null, c.expect), `${p.id} ${JSON.stringify(c.args)} → ${JSON.stringify(got[i])}`).toBe(true));
  });

  it('starter code does not already pass', () => {
    for (const p of PROBLEMS) {
      const passes = p.cases.every(c => {
        try {
          return deepEqual(runJs(p.js.starter, p.js.fn, c.args), c.expect);
        } catch {
          return false;
        }
      });
      expect(passes, p.id).toBe(false);
    }
  });
});
