import vm from 'node:vm';
import util from 'node:util';
import { spawnSync } from 'node:child_process';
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
