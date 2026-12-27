import { describe, expect, it } from 'vitest';
import {
  addDirective,
  applyManager,
  applyWorker,
  ceoVerdict,
  initialState,
  isState,
  normalize,
  MAX_REVISIONS,
  nextStep,
  spendStep,
  stepsLeft,
  workerTask,
  type CompanyState,
  type ManagerOutput,
} from './model';

const plan = (titles: string[]): ManagerOutput => ({
  say: 'Төлөвлөлөө',
  new_tasks: titles.map((title, i) => ({ title, brief: `${title} brief`, type: 'setup', priority: i === 0 ? 1 : 2 })),
  reviews: [],
  report_to_ceo: '',
});

const deliver = (s: CompanyState) => {
  const t = workerTask(s)!;
  return applyWorker(s, { say: 'Бэлэн', task_id: t.id, deliverable_title: t.title, deliverable_markdown: `# ${t.title}`, note_to_manager: '' }, t.id);
};

describe('AI company', () => {
  it('starts with a manager and a worker and asks the manager to plan', () => {
    const s = initialState({ preset: 'instagram', ceoName: 'Бат', profile: { niche: ' Фитнес ', bogus: 'x' } });
    expect(isState(s)).toBe(true);
    expect(s.company.name).toBe('Инста Контент Студи');
    expect(s.company.ceoName).toBe('Бат');
    expect(s.agents.manager.title).toBe('Контент стратегич');
    // known fields only, trimmed, defaults for the rest
    expect(s.company.profile.niche).toBe('Фитнес');
    expect(s.company.profile.bogus).toBeUndefined();
    expect(s.company.profile.tone).toBeTruthy();
    expect(nextStep(s)).toEqual({ agent: 'manager', reason: 'plan' });
  });

  it('defaults to the trading desk and keeps tasks within its deliverable types', () => {
    let s = initialState({});
    expect(s.company.preset).toBe('trading');
    expect(s.company.profile.watchlist).toBe('BTC, ETH, SOL');
    s = applyManager(s, { say: '', new_tasks: [{ title: 'Reel', brief: '', type: 'reel', priority: 1 }], reviews: [], report_to_ceo: '' });
    expect(s.tasks[0].type).toBe('analysis');
  });

  it('rejects unknown company types from storage and fills missing fields', () => {
    const s = initialState({ preset: 'trading' });
    expect(isState({ ...s, company: { ...s.company, preset: 'studio' } })).toBe(false);
    const legacy = { ...s, company: { ...s.company, profile: undefined as unknown as Record<string, string> } };
    expect(normalize(legacy).company.profile.risk).toBe('1%');
  });

  it('runs the plan → work → review → done loop', () => {
    let s = initialState({});
    s = applyManager(s, plan(['Хичээл A', 'Хичээл B']));
    expect(s.tasks.map(t => t.status)).toEqual(['todo', 'todo']);
    const n = nextStep(s);
    expect(n.agent).toBe('worker');
    // the highest-priority task goes first
    expect(n.agent === 'worker' && s.tasks.find(t => t.id === n.taskId)?.title).toBe('Хичээл A');

    s = deliver(s);
    expect(s.tasks[0].status).toBe('review');
    expect(s.agents.worker.activity).toBe('meeting');
    expect(nextStep(s)).toEqual({ agent: 'manager', reason: 'review' });

    s = applyManager(s, { say: 'OK', new_tasks: [], reviews: [{ task_id: s.tasks[0].id, verdict: 'approve', feedback: 'Сайн' }], report_to_ceo: 'A дууслаа.' });
    expect(s.tasks[0].status).toBe('done');
    expect(s.reports).toHaveLength(1);
    expect(s.log.some(l => l.text.includes('батлагдлаа'))).toBe(true);
  });

  it('sends work back for revision, then stops after too many rounds', () => {
    let s = applyManager(initialState({}), plan(['Нийтлэл']));
    for (let round = 0; round <= MAX_REVISIONS; round++) {
      s = deliver(s);
      const id = s.tasks[0].id;
      s = applyManager(s, { say: '', new_tasks: [], reviews: [{ task_id: id, verdict: 'revise', feedback: `засвар ${round}` }], report_to_ceo: '' });
    }
    expect(s.tasks[0].status).toBe('dropped');
    expect(s.tasks[0].revisions).toBe(MAX_REVISIONS);
    expect(s.tasks[0].feedback).toEqual(['засвар 0', 'засвар 1']);
  });

  it('puts revisions ahead of new work', () => {
    let s = applyManager(initialState({}), plan(['Нэг', 'Хоёр']));
    s = deliver(s);
    s = applyManager(s, { say: '', new_tasks: [], reviews: [{ task_id: s.tasks[0].id, verdict: 'revise', feedback: 'жишээ нэм' }], report_to_ceo: '' });
    expect(workerTask(s)?.title).toBe('Нэг');
  });

  it('keeps the board small', () => {
    const s = applyManager(initialState({}), plan(['1', '2', '3', '4', '5', '6', '7']));
    expect(s.tasks).toHaveLength(5);
    const more = applyManager(s, plan(['8']));
    expect(more.tasks).toHaveLength(5);
  });

  it('lets the CEO steer: directives go to the manager first, rejections become directives', () => {
    let s = applyManager(initialState({}), plan(['Нэг']));
    s = addDirective(s, 'Япон хэлний хичээл нэм');
    expect(nextStep(s)).toEqual({ agent: 'manager', reason: 'directive' });
    s = applyManager(s, plan(['Япон хичээл']));
    expect(s.directives.every(d => d.handled)).toBe(true);

    s = deliver(s);
    s = applyManager(s, { say: '', new_tasks: [], reviews: [{ task_id: s.tasks[0].id, verdict: 'approve', feedback: 'ok' }], report_to_ceo: '' });
    const done = s.tasks[0].id;
    s = ceoVerdict(s, done, 'rejected', 'Илүү энгийн хэлээр');
    expect(s.tasks[0].ceo).toBe('rejected');
    expect(s.directives.some(d => !d.handled && d.text.includes('Илүү энгийн хэлээр'))).toBe(true);
    expect(ceoVerdict(s, 'missing', 'approved')).toBe(s);
  });

  it('ignores reviews for tasks that are not waiting for review', () => {
    const s = applyManager(initialState({}), plan(['Нэг']));
    const after = applyManager(s, { say: '', new_tasks: [], reviews: [{ task_id: s.tasks[0].id, verdict: 'approve', feedback: '' }], report_to_ceo: '' });
    expect(after.tasks[0].status).toBe('todo');
  });

  it('caps the steps per day and resets the next day', () => {
    let s = initialState({});
    const day1 = new Date('2026-12-13T03:00:00Z');
    for (let i = 0; i < 3; i++) s = spendStep(s, 3, day1)!;
    expect(spendStep(s, 3, day1)).toBeNull();
    expect(stepsLeft(s, 3, day1)).toBe(0);
    const day2 = new Date('2026-12-14T03:00:00Z');
    expect(stepsLeft(s, 3, day2)).toBe(3);
    expect(spendStep(s, 3, day2)?.company.day).toEqual({ date: '2026-12-14', steps: 1 });
  });
});
