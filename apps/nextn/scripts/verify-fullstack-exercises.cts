// @ts-nocheck
const vm = require('vm');
const util = require('util');
const { spawnSync } = require('child_process');
const { EXTRA_EXERCISES } = require('../src/features/fullstack/data/extraExercises.js');
const { UNITS, PATH } = require('../src/features/fullstack/data/curriculum.js');
const { matchCommand, shuffleLines, isLineOrderCorrect } = require('../src/features/fullstack/lib/exercises.js');

let fail = 0;
let n = 0;
const bad = (id, msg) => { fail++; console.log('FAIL', id, '-', msg); };
const lessonIds = new Set(PATH.map((l) => l.id));
const norm = (s) => String(s).replace(/\s+/g, '');

const counts = {};
for (const [lid, list] of Object.entries(EXTRA_EXERCISES)) {
  if (!lessonIds.has(lid)) bad(lid, 'lesson id does not exist');
  list.forEach((ex, i) => {
    const id = `${lid}#${i}:${ex.t}`;
    n++;
    counts[ex.t] = (counts[ex.t] || 0) + 1;
    if (!ex.q || !ex.why) bad(id, 'missing q/why');
    switch (ex.t) {
      case 'bughunt':
        if (!(ex.bug >= 0 && ex.bug < ex.lines.length)) bad(id, 'bug index out of range');
        break;
      case 'codeorder': {
        if (ex.lines.length < 3) bad(id, 'too few lines');
        const order = shuffleLines(ex.lines, ex.lines.length * 13 + ex.q.length);
        if (isLineOrderCorrect(order, ex.lines)) bad(id, 'initial shuffle is already solved');
        if (!isLineOrderCorrect(ex.lines.map((_, k) => k), ex.lines)) bad(id, 'identity order not accepted');
        break;
      }
      case 'livehtml':
        if (!ex.checks?.length || !ex.starter || !ex.solution) bad(id, 'missing checks/starter/solution');
        break;
      case 'terminal':
        ex.steps.forEach((st, k) => {
          const spans = [...(st.hint || '').matchAll(/`([^`]+)`/g)].map((m) => m[1].replace(/\\\\/g, '\\'));
          if (!spans.length) return bad(id, `step ${k} hint has no sample command`);
          if (!spans.some((sp) => matchCommand(sp, st.accept, st))) bad(id, `step ${k}: no hint sample matches accept (${spans.join(' | ')})`);
          if (matchCommand('ls', st.accept, st)) bad(id, `step ${k}: accepts "ls"`);
        });
        break;
      case 'predict': {
        if (ex.options && !(ex.a >= 0 && ex.a < ex.options.length)) bad(id, 'answer index out of range');
        if (ex.norun) break;
        const isPy = /\bdef |print\(|f"/.test(ex.code) && !/console\.log|=>|const |let /.test(ex.code);
        let out;
        if (isPy) {
          const r = spawnSync('python', ['-c', ex.code], { encoding: 'utf-8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
          out = r.status === 0 ? r.stdout.trim() : (r.stderr.trim().split('\n').pop().split(':')[0]);
        } else {
          const lines = [];
          try {
            vm.runInNewContext(ex.code, { console: { log: (...a) => lines.push(a.map((x) => (typeof x === 'string' ? x : util.inspect(x))).join(' ')) } });
            out = lines.join('\n');
          } catch (e) { out = e.constructor.name; }
        }
        const want = ex.options ? ex.options[ex.a] : (ex.accept || [])[0];
        if (norm(out) !== norm(want)) bad(id, `real output "${out}" != declared "${want}"`);
        break;
      }
      case 'speed':
        if (ex.questions.length < ex.target + 2) bad(id, 'not enough questions for the target');
        ex.questions.forEach((qq, k) => { if (!(qq.a >= 0 && qq.a < qq.options.length)) bad(id, `question ${k} answer out of range`); if (new Set(qq.options).size !== qq.options.length) bad(id, `question ${k} duplicate options`); });
        break;
      default:
        bad(id, 'unknown type');
    }
  });
}
// merged into the units, existing exercises untouched (indexes preserved)
const u21 = UNITS.find((u) => u.id === 'u21');
const l = u21.lessons.find((x) => x.id === 'u21l1');
console.log('u21l1 exercises:', l.exercises.length, 'types tail:', l.exercises.slice(-2).map((e) => e.t).join(','));
console.log('counts', JSON.stringify(counts), 'total', n);
console.log(fail ? `${fail} PROBLEMS` : 'ALL OK');
process.exit(fail ? 1 : 0);
