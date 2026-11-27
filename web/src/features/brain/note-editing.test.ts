import { describe, expect, it } from 'vitest';
import { applyFormat, attachmentMarkdown, continueList, textStats, toggleTask } from './note-editing';

describe('note editing', () => {
  it('wraps and unwraps a selection', () => {
    const a = applyFormat('say hello', 4, 9, 'bold');
    expect(a.text).toBe('say **hello**');
    expect(a.text.slice(a.selStart, a.selEnd)).toBe('hello');
    expect(applyFormat(a.text, a.selStart, a.selEnd, 'bold').text).toBe('say hello');
  });

  it('inserts a placeholder when nothing is selected', () => {
    const a = applyFormat('x ', 2, 2, 'wiki');
    expect(a.text).toBe('x [[Гарчиг]]');
    expect(a.text.slice(a.selStart, a.selEnd)).toBe('Гарчиг');
  });

  it('prefixes and toggles every selected line', () => {
    const t = 'one\ntwo\nthree';
    const a = applyFormat(t, 0, 7, 'bullet');
    expect(a.text).toBe('- one\n- two\nthree');
    expect(applyFormat(a.text, 0, 11, 'bullet').text).toBe(t);
    expect(applyFormat('a\nb', 0, 3, 'number').text).toBe('1. a\n2. b');
    expect(applyFormat('# Title', 3, 3, 'h2').text).toBe('## Title');
  });

  it('continues and ends lists on Enter', () => {
    expect(continueList('- a', 3)?.text).toBe('- a\n- ');
    expect(continueList('3. a', 4)?.text).toBe('3. a\n4. ');
    expect(continueList('- [x] done', 10)?.text).toBe('- [x] done\n- [ ] ');
    expect(continueList('x\n- ', 4)?.text).toBe('x\n');
    expect(continueList('plain', 5)).toBeNull();
  });

  it('toggles the n-th checkbox outside code blocks', () => {
    const body = '- [ ] a\n```\n- [ ] code\n```\n- [x] b';
    expect(toggleTask(body, 0)).toBe('- [x] a\n```\n- [ ] code\n```\n- [x] b');
    expect(toggleTask(body, 1)).toBe('- [ ] a\n```\n- [ ] code\n```\n- [ ] b');
  });

  it('formats attachments and counts words', () => {
    expect(attachmentMarkdown('a.png', 'u', 'image/png')).toBe('![a.png](u)');
    expect(attachmentMarkdown('[x].pdf', 'u', 'application/pdf')).toBe('[📎 x.pdf](u)');
    expect(textStats('one two  three')).toEqual({ words: 3, chars: 14, minutes: 1 });
  });
});
