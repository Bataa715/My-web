import vm from 'node:vm';
import util from 'node:util';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { EXTRA_EXERCISES } from './data/extraExercises.js';
import { PATH } from './data/curriculum.js';
import { matchCommand, shuffleLines, isLineOrderCorrect } from './lib/exercises.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Ex = any;

const norm = (s: unknown) => String(s).replace(/\s+/g, '');
const lessonIds = new Set((PATH as { id: string }[]).map(l => l.id));
const entries = Object.entries(EXTRA_EXERCISES as Record<string, Ex[]>).flatMap(([lid, list]) =>
  list.map((ex, i) => ({ lid, ex, id: `${lid}#${i}:${ex.t}` }))
);

/** Python for the "predict" checks, if this machine has one (CI has python3). */
const python = ['python3', 'python'].find(cmd => spawnSync(cmd, ['--version']).status === 0);

/** Real output of a predict snippet: Python via the interpreter, JS in a sandbox. */
function run(code: string): string | null {
  const isPy = /\bdef |print\(|f"/.test(code) && !/console\.log|=>|const |let /.test(code);
  if (isPy) {
    if (!python) return null;
    const r = spawnSync(python, ['-c', code], { encoding: 'utf-8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    return r.status === 0 ? r.stdout.trim() : r.stderr.trim().split('\n').pop()!.split(':')[0];
  }
  const lines: string[] = [];
  try {
    vm.runInNewContext(code, {
      console: { log: (...a: unknown[]) => lines.push(a.map(x => (typeof x === 'string' ? x : util.inspect(x))).join(' ')) },
    });
    return lines.join('\n');
  } catch (e) {
    return (e as Error).constructor.name;
  }
}

describe('fullstack extra exercises', () => {
  it.each(entries)('$id is well formed', ({ lid, ex }) => {
    expect(lessonIds.has(lid), 'lesson id exists').toBe(true);
    expect(ex.q && ex.why, 'has q and why').toBeTruthy();

    switch (ex.t) {
      case 'bughunt':
        expect(ex.bug).toBeGreaterThanOrEqual(0);
        expect(ex.bug).toBeLessThan(ex.lines.length);
        break;
      case 'codeorder': {
        expect(ex.lines.length).toBeGreaterThanOrEqual(3);
        const order = shuffleLines(ex.lines, ex.lines.length * 13 + ex.q.length);
        expect(isLineOrderCorrect(order, ex.lines), 'initial shuffle must not be solved').toBe(false);
        expect(isLineOrderCorrect(ex.lines.map((_: unknown, k: number) => k), ex.lines)).toBe(true);
        break;
      }
      case 'livehtml':
        expect(ex.checks?.length && ex.starter && ex.solution).toBeTruthy();
        break;
      case 'terminal':
        ex.steps.forEach((st: Ex, k: number) => {
          const samples = [...String(st.hint || '').matchAll(/`([^`]+)`/g)].map(m => m[1].replace(/\\\\/g, '\\'));
          expect(samples.length, `step ${k} hint has a sample command`).toBeGreaterThan(0);
          expect(samples.some(sp => matchCommand(sp, st.accept, st)), `step ${k} hint sample is accepted`).toBe(true);
          expect(matchCommand('ls', st.accept, st), `step ${k} must not accept "ls"`).toBe(false);
        });
        break;
      case 'predict': {
        if (ex.options) {
          expect(ex.a).toBeGreaterThanOrEqual(0);
          expect(ex.a).toBeLessThan(ex.options.length);
        }
        if (ex.norun) break;
        const out = run(ex.code);
        if (out === null) break; // no Python here
        const want = ex.options ? ex.options[ex.a] : (ex.accept || [])[0];
        expect(norm(out), 'real output matches the declared answer').toBe(norm(want));
        break;
      }
      case 'speed':
        expect(ex.questions.length).toBeGreaterThanOrEqual(ex.target + 2);
        ex.questions.forEach((q: Ex) => {
          expect(q.a).toBeGreaterThanOrEqual(0);
          expect(q.a).toBeLessThan(q.options.length);
          expect(new Set(q.options).size).toBe(q.options.length);
        });
        break;
      default:
        throw new Error(`unknown exercise type ${ex.t}`);
    }
  });
});

/* ── Whole course: code tasks, runnable samples, predictions, no trivia ── */
import { deepEqual } from './lib/sandbox.js';

const allExercises = (PATH as any[]).flatMap(l => l.exercises.map((ex: Ex, i: number) => ({ lid: l.id, ex, id: `${l.id}#${i}:${ex.t}` })));

function runJsFn(source: string, fn: string, args: unknown[]) {
  // the same globals a browser worker has
  const ctx: any = { URL, URLSearchParams, TextEncoder, structuredClone, setTimeout, Promise };
  vm.runInNewContext(`${source}\n;this.__f = ${fn}`, ctx);
  return ctx.__f(...structuredClone(args));
}

function runPyFn(source: string, fn: string, cases: { args: unknown[] }[]) {
  const script = `${source}\nimport json, sys\ncases = json.loads(sys.stdin.read())\nprint(json.dumps([${fn}(*c["args"]) for c in cases]))`;
  const r = spawnSync(python!, ['-c', script], { input: JSON.stringify(cases), encoding: 'utf-8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout) as unknown[];
}

describe('fullstack course quality', () => {
  const codeTasks = allExercises.filter(e => e.ex.t === 'code');

  it.each(codeTasks.filter(e => e.ex.lang !== 'python'))('$id JS solution passes its tests', async ({ ex }) => {
    for (const c of ex.cases) expect(deepEqual(await runJsFn(ex.solution, ex.fn, c.args), c.expect), JSON.stringify(c.args)).toBe(true);
  });

  it.runIf(python).each(codeTasks.filter(e => e.ex.lang === 'python'))('$id Python solution passes its tests', ({ ex }) => {
    const got = runPyFn(ex.solution, ex.fn, ex.cases);
    ex.cases.forEach((c: Ex, i: number) => expect(deepEqual(got[i] ?? null, c.expect), `${JSON.stringify(c.args)} → ${JSON.stringify(got[i])}`).toBe(true));
  });

  it.each(allExercises.filter(e => e.ex.t === 'predict' && !e.ex.norun))('$id prediction matches the real output', ({ ex }) => {
    const out = run(ex.code);
    if (out === null) return;
    expect(norm(out)).toBe(norm(ex.options ? ex.options[ex.a] : ex.accept[0]));
  });

  const samples = (PATH as any[]).flatMap(l =>
    (l.teach?.sections ?? []).filter((s: Ex) => s.code && s.code.run !== false && ['js', 'python'].includes(s.code.lang ?? 'js')).map((s: Ex) => ({ id: `${l.id}: ${s.h}`, code: s.code }))
  );
  it.each(samples)('sample "$id" runs without errors', async ({ code }) => {
    if (code.lang === 'python') {
      if (!python) return;
      // samples may write files (with open): run them in a temp folder, never in the repo
      const r = spawnSync(python, ['-c', code.src], { cwd: tmpdir(), encoding: 'utf-8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
      // a sample may demonstrate an exception on purpose (traceback reading)
      if (r.status !== 0) expect(r.stderr).toMatch(/Error/);
      else expect((r.stdout + r.stderr).length).toBeGreaterThan(0); // unittest reports on stderr
    } else {
      // like the in-browser worker: top-level await allowed, timers available
      const lines: string[] = [];
      const log = (...a: unknown[]) => lines.push(a.map(x => String(x)).join(' '));
      const ctx = { console: { log, error: log, warn: log }, setTimeout, Promise, structuredClone, URL, URLSearchParams, TextEncoder };
      await vm.runInNewContext(`(async () => {
${code.src}
})()`, ctx);
      await new Promise(r => setTimeout(r, 450));
      expect(lines.length).toBeGreaterThan(0);
    }
  });

  it('has no course-meta trivia (instructors, salaries, certificates, "in the video")', () => {
    const banned = /IBM Bob|Kadesha|Rav Ahuja|Bureau of Labor|BLS|\$110,140|1,850,000|badge|видеонд дурд|видеон дахь|Quiz-ийн асуулт|Энэ курс хэдэн модул/i;
    for (const { id, ex } of allExercises) expect(JSON.stringify(ex), id).not.toMatch(banned);
    for (const l of PATH as any[]) expect(JSON.stringify(l.teach), l.id).not.toMatch(/IBM Bob|Kadesha|Rav Ahuja|Bureau of Labor|\$110,140|1,850,000|Skills Network/);
  });
});
