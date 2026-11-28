import { describe, expect, it } from 'vitest';
import { detectIntent, detectLang, localReply, type LocalInput } from './local';

const input: LocalInput = {
  today: '2026-11-28',
  data: {
    tasks: [
      { task: 'Тайлан', due: '2026-11-27', priority: 'medium' },
      { task: 'Имэйл', due: '2026-11-28', priority: 'low' },
      { task: 'Чухал', due: '', priority: 'high' },
      { task: 'Бусад', due: '', priority: 'low' },
    ],
    goals: [{ title: 'JLPT N4', progress: 0.2, deadline: '2026-12-20', area: 'Суралцах' }],
    habits: { today: ['Унших'], missing: ['Гүйх'], consistency: 0.4 },
    activity: [{ area: 'Даалгавар', count: 6 }, { area: 'Фитнесс', count: 1 }],
    notes: [{ title: 'Present perfect тэмдэглэл', tags: ['english'] }],
  },
  tools: [{ title: 'Pomodoro', description: 'Төвлөрлийн таймер', href: '/tools/pomodoro' }],
};

describe('local assistant', () => {
  it('detects intents and language', () => {
    expect(detectIntent('Өнөөдрийн төлөвлөгөөг гаргаж өгөөч')).toBe('plan');
    expect(detectIntent('Энэ 7 хоногийн тойм бичээд')).toBe('review');
    expect(detectIntent('Англи хэлний 5 асуулттай дасгал гаргаач (B1)')).toBe('exercise');
    expect(detectIntent('Present perfect гэж юу вэ?')).toBe('explain');
    expect(detectLang('N4 дүрмийн тест')).toBe('japanese');
    expect(detectLang('B1 дасгал')).toBe('english');
  });

  it('plans the day: overdue and due-today first', () => {
    const md = localReply('Өнөөдрийн төлөвлөгөө', input).markdown;
    expect(md.indexOf('Тайлан')).toBeLessThan(md.indexOf('Чухал'));
    expect(md).toContain('хоцорсон');
    expect(md).toContain('Гүйх');
    expect(md).toContain('JLPT N4');
  });

  it('reviews the week with advice', () => {
    const md = localReply('7 хоногийн тойм', input).markdown;
    expect(md).toContain('Нийт **7**');
    expect(md).toContain('40%');
    expect(md).toContain('Зуршлаа 1–2');
  });

  it('builds exercises with hidden answers', () => {
    let s = 3;
    const md = localReply('Англи хэлний B1 дасгал', input, () => ((s = (s * 9301 + 49297) % 233280) / 233280)).markdown;
    expect(md).toContain('**1.');
    expect(md).toContain('## Хариулт');
  });

  it('explains from lessons and notes', () => {
    const md = localReply('Present perfect гэж юу вэ?', input).markdown;
    expect(md.toLowerCase()).toContain('present perfect');
    expect(md).toContain('/grammar/lesson/');
    expect(md).toContain('Таны тэмдэглэлээс');
    expect(localReply('zzzz qqqq гэж юу вэ', input).markdown).toContain('олдсонгүй');
  });
});
