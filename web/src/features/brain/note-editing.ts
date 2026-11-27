/** Pure text-editing helpers for the Markdown note editor (toolbar, shortcuts, checkboxes). */

export type Format = 'bold' | 'italic' | 'strike' | 'code' | 'h1' | 'h2' | 'h3' | 'bullet' | 'number' | 'task' | 'quote' | 'codeblock' | 'link' | 'wiki' | 'hr' | 'table';

export interface Edit {
  text: string;
  selStart: number;
  selEnd: number;
}

const WRAP: Partial<Record<Format, [string, string, string]>> = {
  bold: ['**', '**', 'тод'],
  italic: ['*', '*', 'налуу'],
  strike: ['~~', '~~', 'зураастай'],
  code: ['`', '`', 'код'],
  wiki: ['[[', ']]', 'Гарчиг'],
};

const LINE_PREFIX: Partial<Record<Format, string>> = {
  h1: '# ',
  h2: '## ',
  h3: '### ',
  bullet: '- ',
  task: '- [ ] ',
  quote: '> ',
};

/** Apply a toolbar action to `text` with the selection [start, end). */
export function applyFormat(text: string, start: number, end: number, f: Format): Edit {
  const sel = text.slice(start, end);
  const wrap = WRAP[f];
  if (wrap) {
    const [open, close, placeholder] = wrap;
    // Toggle off when the selection is already wrapped
    if (text.slice(start - open.length, start) === open && text.slice(end, end + close.length) === close) {
      return { text: text.slice(0, start - open.length) + sel + text.slice(end + close.length), selStart: start - open.length, selEnd: end - open.length };
    }
    const inner = sel || placeholder;
    return { text: text.slice(0, start) + open + inner + close + text.slice(end), selStart: start + open.length, selEnd: start + open.length + inner.length };
  }

  if (f === 'link') {
    const label = sel || 'холбоос';
    const insert = `[${label}](https://)`;
    const urlAt = start + label.length + 3;
    return { text: text.slice(0, start) + insert + text.slice(end), selStart: urlAt, selEnd: urlAt + 8 };
  }

  if (f === 'codeblock') {
    const inner = sel || 'код';
    const before = start > 0 && text[start - 1] !== '\n' ? '\n' : '';
    const insert = `${before}\`\`\`\n${inner}\n\`\`\`\n`;
    const at = start + before.length + 4;
    return { text: text.slice(0, start) + insert + text.slice(end), selStart: at, selEnd: at + inner.length };
  }

  if (f === 'hr' || f === 'table') {
    const block = f === 'hr' ? '---' : '| Багана 1 | Багана 2 |\n| --- | --- |\n| | |';
    const before = start > 0 && text[start - 1] !== '\n' ? '\n\n' : '';
    const insert = `${before}${block}\n`;
    const at = start + insert.length;
    return { text: text.slice(0, start) + insert + text.slice(end), selStart: at, selEnd: at };
  }

  // Line-based: apply to every line touched by the selection
  const lineStart = text.lastIndexOf('\n', start - 1) + 1;
  const nl = text.indexOf('\n', end > start && text[end - 1] === '\n' ? end - 1 : end);
  const lineEnd = nl === -1 ? text.length : nl;
  const lines = text.slice(lineStart, lineEnd).split('\n');
  const strip = (l: string) => l.replace(/^(#{1,6} |- \[[ xX]\] |- |\d+\. |> )/, '');
  const prefix = LINE_PREFIX[f];
  const allHave = lines.every((l, i) => (f === 'number' ? new RegExp(`^${i + 1}\\. `).test(l) : prefix !== undefined && l.startsWith(prefix)));
  const next = lines.map((l, i) => {
    if (allHave) return strip(l);
    const p = f === 'number' ? `${i + 1}. ` : prefix!;
    return p + strip(l);
  });
  const replaced = next.join('\n');
  const out = text.slice(0, lineStart) + replaced + text.slice(lineEnd);
  if (start === end) {
    const caret = lineStart + replaced.length;
    return { text: out, selStart: caret, selEnd: caret };
  }
  return { text: out, selStart: lineStart, selEnd: lineStart + replaced.length };
}

/**
 * Enter inside a list continues it ("- ", "- [ ] ", "1. "); Enter on an empty
 * list item ends the list. Returns null when Enter should behave normally.
 */
export function continueList(text: string, caret: number): Edit | null {
  const lineStart = text.lastIndexOf('\n', caret - 1) + 1;
  const line = text.slice(lineStart, caret);
  const m = line.match(/^(\s*)(- \[[ xX]\] |- |\* |(\d+)\. )(.*)$/);
  if (!m) return null;
  const [, indent, marker, num, rest] = m;
  if (!rest.trim()) {
    // empty item → remove the marker
    const out = text.slice(0, lineStart) + text.slice(caret);
    return { text: out, selStart: lineStart, selEnd: lineStart };
  }
  const nextMarker = num ? `${Number(num) + 1}. ` : marker.startsWith('- [') ? '- [ ] ' : marker;
  const insert = `\n${indent}${nextMarker}`;
  const out = text.slice(0, caret) + insert + text.slice(caret);
  return { text: out, selStart: caret + insert.length, selEnd: caret + insert.length };
}

/** Flip the n-th task checkbox ("- [ ]" ↔ "- [x]") in document order, ignoring code blocks. */
export function toggleTask(body: string, n: number): string {
  let i = -1;
  let inFence = false;
  return body
    .split('\n')
    .map(line => {
      if (/^\s*```/.test(line)) inFence = !inFence;
      if (inFence) return line;
      const m = line.match(/^(\s*[-*+] \[)([ xX])(\].*)$/);
      if (!m) return line;
      i++;
      return i === n ? `${m[1]}${m[2] === ' ' ? 'x' : ' '}${m[3]}` : line;
    })
    .join('\n');
}

/** Markdown for an uploaded file: images inline, everything else as a link. */
export function attachmentMarkdown(name: string, url: string, type: string) {
  const safe = name.replace(/[[\]]/g, '').slice(0, 80) || 'файл';
  return type.startsWith('image/') ? `![${safe}](${url})` : `[📎 ${safe}](${url})`;
}

/** Word and character counts plus reading time (~200 words/min). */
export function textStats(body: string) {
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  return { words, chars: body.length, minutes: Math.max(1, Math.round(words / 200)) };
}
