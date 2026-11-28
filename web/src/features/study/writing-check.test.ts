import { describe, expect, it } from 'vitest';
import { localWritingReport } from './writing-check';
import { WRITING_PROMPTS } from './writing';

const en = WRITING_PROMPTS.english.find(p => p.level === 'B2')!;
const ja = WRITING_PROMPTS.japanese.find(p => p.level === 'N3')!;

describe('writing check without AI', () => {
  it('finds common English mistakes and formal-register slips', () => {
    const r = localWritingReport('english', en, "i think remote work is more better. We discuss about it every day and it don't help. I am agree with my boss");
    const wrong = r.issues.map(i => i.wrong.toLowerCase()).join(' | ');
    expect(wrong).toContain('more better');
    expect(wrong).toContain('discuss about');
    expect(wrong).toContain('i am agree');
    expect(r.issues.some(i => i.why.includes('товчилсон'))).toBe(true);
    expect(r.scores.find(s => s.label === 'Даалгавар биелэлт')!.score).toBeLessThan(3); // far too short
    expect(r.markdown).toContain('## Оноо');
    expect(r.max).toBe(20);
  });

  it('rewards a well-structured English text', () => {
    const para = 'Working from home gives people more freedom. However, it can also make teamwork harder, because quick questions take longer. Therefore, many companies choose a hybrid model, whereas others return to the office.';
    const text = [para, para.replace('freedom', 'flexibility'), 'In conclusion, the answer depends on the team and the type of work. Although remote work is not perfect, it is valuable when it is organised well.'].join('\n\n');
    const r = localWritingReport('english', { ...en, min: 60, max: 150 }, text);
    expect(r.issues).toHaveLength(0);
    expect(r.total).toBeGreaterThanOrEqual(14);
  });

  it('checks Japanese style mixing and verb + です', () => {
    const r = localWritingReport('japanese', ja, 'わたしはスマホが好きです。勉強に役立つと思う。毎日行くです。');
    expect(r.issues.some(i => i.why.includes('хэв маяг'))).toBe(true);
    expect(r.issues.some(i => i.wrong === '行くです')).toBe(true);
    expect(r.scores.find(s => s.label.startsWith('文体'))!.score).toBeLessThan(5);
    expect(r.max).toBe(25);
  });

  it('accepts consistent polite Japanese', () => {
    const r = localWritingReport('japanese', ja, 'わたしは毎日スマホで勉強しています。辞書アプリがとても便利です。しかし、時々ゲームをしてしまいます。');
    expect(r.issues).toHaveLength(0);
  });
});
