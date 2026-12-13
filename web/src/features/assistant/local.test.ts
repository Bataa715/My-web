import { describe, expect, it } from 'vitest';
import { detectIntent, detectLang, localReply, type LocalInput } from './local';

const input: LocalInput = {
  today: '2026-11-28',
  data: {
    learning: [{ label: 'Англи хэл', line: 'өнөөдөр 5/20 мин, давтах үг 12' }],
    activity: [{ area: 'Хэл', count: 6 }, { area: 'Фитнесс', count: 1 }],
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

  it('plans the day from learning and the quiet areas', () => {
    const md = localReply('Өнөөдрийн төлөвлөгөө', input).markdown;
    expect(md).toContain('Англи хэл: өнөөдөр 5/20 мин');
    expect(md).toContain('Фитнесс');
  });

  it('reviews the week with advice', () => {
    const md = localReply('7 хоногийн тойм', input).markdown;
    expect(md).toContain('Нийт **7**');
    expect(md).toContain('«Фитнесс» чиглэлд');
    expect(md).toContain('Ихэнх цаг «Хэл»');
  });

  it('builds exercises with hidden answers', () => {
    let s = 3;
    const md = localReply('Англи хэлний B1 дасгал', input, () => ((s = (s * 9301 + 49297) % 233280) / 233280)).markdown;
    expect(md).toContain('**1.');
    expect(md).toContain('## Хариулт');
  });

  it('explains from lessons and tools', () => {
    const md = localReply('Present perfect гэж юу вэ?', input).markdown;
    expect(md.toLowerCase()).toContain('present perfect');
    expect(md).toContain('/grammar/lesson/');
    expect(localReply('pomodoro таймер гэж юу вэ', input).markdown).toContain('/tools/pomodoro');
    expect(localReply('zzzz qqqq гэж юу вэ', input).markdown).toContain('олдсонгүй');
  });
});
