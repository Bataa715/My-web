import { describe, expect, it } from 'vitest';
import { buildAgenda, buildAgendaMessage, sanitizeAgenda, type AgendaSource } from './agenda';

const today = '2026-03-10';
const src: AgendaSource = {
  today,
  todos: [
    { task: 'Тайлан', completed: false, dueDate: '2026-03-10' },
    { task: 'Хуучин', completed: false, dueDate: '2026-03-01' },
    { task: 'Хол', completed: false, dueDate: '2026-03-30' },
    { task: 'Дууссан', completed: true, dueDate: '2026-03-10' },
  ],
  goals: [
    { title: 'N5', deadline: '2026-03-11', status: 'active' },
    { title: 'Зогссон', deadline: '2026-03-11', status: 'paused' },
  ],
  events: [{ title: 'Хичээл', date: '2026-03-10', start: '19:00' }],
  subscriptions: [
    { name: 'Netflix', next: '2026-03-12', active: true },
    { name: 'Хол', next: '2026-04-01', active: true },
    { name: 'Унтраасан', next: '2026-03-11', active: false },
  ],
  habits: [
    { name: 'Гүйх', emoji: '🏃', scheduledToday: true, doneToday: false },
    { name: 'Унших', emoji: '📖', scheduledToday: true, doneToday: true },
    { name: 'Амралт', emoji: '😴', scheduledToday: false, doneToday: false },
  ],
};

describe('agenda', () => {
  it('keeps only items worth reminding about', () => {
    const a = buildAgenda(src);
    expect(a.day).toBe(today);
    expect(a.items.map(i => i.title).sort()).toEqual(['N5', 'Netflix', 'Тайлан', 'Хичээл', 'Хуучин', '🏃 Гүйх'].sort());
  });

  it('sanitizes what the browser sends', () => {
    const a = sanitizeAgenda({
      day: today,
      items: [{ kind: 'task', title: '  a   b ', date: today }, { kind: 'hack', title: 'x', date: today }, { kind: 'event', title: 'e', date: 'bad' }, { kind: 'event', title: 'ok', date: today, time: '7pm' }],
    });
    expect(a?.items).toEqual([{ kind: 'task', title: 'a b', date: today }, { kind: 'event', title: 'ok', date: today }]);
    expect(sanitizeAgenda({ day: 'x', items: [] })).toBeNull();
    expect(sanitizeAgenda(null)).toBeNull();
  });

  it('builds the morning message from deadlines, events and payments', () => {
    const m = buildAgendaMessage('morning', buildAgenda(src), today, ['deadlines', 'subscriptions', 'habits']);
    expect(m?.body).toContain('🗓 19:00 Хичээл');
    expect(m?.body).toContain('Тайлан — өнөөдөр');
    expect(m?.body).toContain('Хуучин — хугацаа хэтэрсэн');
    expect(m?.body).toContain('… +');
    const subsOnly = buildAgendaMessage('morning', buildAgenda(src), today, ['subscriptions']);
    expect(subsOnly?.body).toBe('💳 Netflix — 2 хоногийн дараа төлнө');
  });

  it('builds the evening message only from today’s state', () => {
    const agenda = buildAgenda(src);
    const m = buildAgendaMessage('evening', agenda, today, ['habits', 'deadlines']);
    expect(m?.body).toContain('Хийгээгүй зуршил: 🏃 Гүйх');
    expect(m?.body).toContain('Тайлан — өнөөдөр дуусна');
    expect(m?.url).toBe('/tools/habits');
    expect(buildAgendaMessage('evening', agenda, '2026-03-11', ['habits'])).toBeNull();
    expect(buildAgendaMessage('evening', agenda, today, [])).toBeNull();
  });
});
