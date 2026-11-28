import { describe, expect, it } from 'vitest';
import { kanjiVgUrl, parseKanjiVg } from './stroke-order';

const SAMPLE = `<svg><g id="kvg:StrokePaths_065e5">
<path id="kvg:065e5-s1" kvg:type="㇑" d="M31.5,24.5c1.12,1.12,1.74,2.75,1.74,4.75"/>
<path id="kvg:065e5-s2" kvg:type="㇕a" d="M34,26.75c6.12-0.75,32.25-4,37.48-4.25"/>
<path id="kvg:065e5-s3" d="M0,0 L5,5&quot;/><script>alert(1)</script>"/>
</g><g id="kvg:StrokeNumbers_065e5">
<text transform="matrix(1 0 0 1 34.50 22.50)">2</text>
<text transform="matrix(1 0 0 1 25.25 32.63)">1</text>
</g></svg>`;

describe('KanjiVG stroke order', () => {
  it('reads strokes in order and numbers sorted by stroke', () => {
    const d = parseKanjiVg(SAMPLE);
    expect(d.strokes).toEqual(['M31.5,24.5c1.12,1.12,1.74,2.75,1.74,4.75', 'M34,26.75c6.12-0.75,32.25-4,37.48-4.25']);
    expect(d.numbers).toEqual([{ x: 25.25, y: 32.63 }, { x: 34.5, y: 22.5 }]);
  });

  it('builds the file URL from the code point', () => {
    expect(kanjiVgUrl('日')).toMatch(/kanjivg@r\d+\/kanji\/065e5\.svg$/);
    expect(kanjiVgUrl('一')).toMatch(/\/04e00\.svg$/);
  });
});
