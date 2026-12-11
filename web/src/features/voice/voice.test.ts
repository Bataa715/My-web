import { describe, expect, it } from 'vitest';
import { autoSong, chordAt, harmonyBelow, noteToMidi, parseChord, parseSong, SONGS, withName } from './songs';
import { parseSyllable, syllabify, textToSyllables } from './phonetics';
import { encodeWav } from './wav';

describe('songbook', () => {
  it.each(SONGS.map(s => [s.id, s] as const))('%s parses with matching notes, lyrics and chords', (_id, song) => {
    const lyrics = song.lyrics.includes('{name}') ? withName(song.lyrics, 'Бо-лд') : song.lyrics;
    const p = parseSong({ ...song, lyrics });
    expect(p.errors).toEqual([]);
    expect(p.notes.length).toBeGreaterThan(20);
    expect(p.wordEnds).toHaveLength(p.syllables.length);
    // every bar after the pickup holds a whole bar of beats
    const bars = song.notes.split('|').map(b => b.trim().split(/\s+/).filter(Boolean).reduce((s, t) => s + Number(t.split(':')[1]), 0));
    bars.slice(1, -1).forEach(b => expect(b).toBe(song.meter));
    // chords cover the whole song
    const last = p.chords[p.chords.length - 1];
    expect(last.start + last.beats).toBeCloseTo(p.totalBeats);
  });

  it('reads pitches and chords', () => {
    expect(noteToMidi('C4')).toBe(60);
    expect(noteToMidi('F#4')).toBe(66);
    expect(noteToMidi('Bb3')).toBe(58);
    expect(noteToMidi('H4')).toBeNull();
    expect(parseChord('Am')).toEqual([9, 0, 4]);
    expect(parseChord('G7')).toEqual([7, 11, 2, 5]);
    expect(parseChord('Bb')).toEqual([10, 2, 5]);
    expect(parseChord('X')).toBeNull();
  });

  it('reports mismatches instead of failing silently', () => {
    const p = parseSong({ notes: 'C4:1 D4:1 | E4:2', lyrics: 'one two three four', chords: 'C' });
    expect(p.errors.join(' ')).toMatch(/Үг илүү/);
    expect(p.errors.join(' ')).toMatch(/Аккорд 1, хэмжүүр 2/);
  });

  it('holds a syllable over several notes with _', () => {
    const p = parseSong({ notes: 'C4:1 D4:1 E4:2', lyrics: 'glo _ ry', chords: '' });
    expect(p.notes.map(n => [n.syl, n.hold, n.sylIndex])).toEqual([
      ['glo', false, 0],
      ['glo', true, 0],
      ['ry', false, 1],
    ]);
    expect(p.syllables).toEqual(['glo', 'ry']);
  });

  it('builds harmony from chord tones', () => {
    expect(harmonyBelow(64, [0, 4, 7])).toBe(60); // E over C → C below
    expect(harmonyBelow(67, [0, 4, 7])).toBe(64); // G → E
    const p = parseSong(SONGS[0]);
    expect(chordAt(p.chords, 0)?.name).toBe('C');
  });

  it('puts a name into the birthday song', () => {
    expect(withName('dear {name} hap', 'Сараа')).toBe('dear Са-раа hap');
    expect(withName('dear {name} hap', 'Bat')).toBe('dear Bat _ hap');
    expect(withName('dear {name} hap', 'Anna Lee')).toBe('dear Anna-Lee hap');
  });

  it('sets free lyrics to a deterministic, well-formed tune', () => {
    const lines = [textToSyllables('Шинэ жилийн баяр хүргэе'), textToSyllables('Аз жаргал хүсье')];
    const a = autoSong(lines, 'festive');
    const b = autoSong(lines, 'festive');
    expect(a).toEqual(b);
    const p = parseSong(a);
    expect(p.errors).toEqual([]);
    expect(p.notes[p.notes.length - 1].midi).toBe(60); // ends on the tonic
    expect(p.totalBeats % 4).toBe(0);
    for (const mood of ['bright', 'tender'] as const) expect(parseSong(autoSong([textToSyllables('one two three four five six seven eight nine ten')], mood)).errors).toEqual([]);
  });
});

describe('phonetics', () => {
  it('splits words into syllables', () => {
    expect(syllabify('баяр')).toEqual(['ба', 'яр']);
    expect(syllabify('жаргал')).toEqual(['жар', 'гал']);
    expect(syllabify('шинэ')).toEqual(['ши', 'нэ']);
    expect(syllabify('happy')).toEqual(['hap', 'py']);
    expect(syllabify('snow')).toEqual(['snow']);
    expect(textToSyllables('Шинэ жил-ийн')).toEqual(['ши', 'нэ', 'жил', 'ийн'].map((s, i) => (i === 0 ? 'Ши' : s)));
  });

  it('reads Mongolian syllables', () => {
    const s = parseSyllable('жил');
    expect(s.onset.map(c => c.id)).toEqual(['j']);
    expect(s.vowels).toEqual(['i']);
    expect(s.coda.map(c => c.id)).toEqual(['l']);
    expect(parseSyllable('лээ').vowels).toEqual(['e']);
    expect(parseSyllable('тэй').vowels).toEqual(['e', 'i']);
    expect(parseSyllable('яр').onset.map(c => c.id)).toEqual(['y']);
    expect(parseSyllable('өв').vowels).toEqual(['ø']);
    expect(parseSyllable('хүү').vowels).toEqual(['y']);
  });

  it('reads English syllables with common spellings', () => {
    expect(parseSyllable('bells')).toMatchObject({ vowels: ['e'] });
    expect(parseSyllable('night').vowels).toEqual(['a', 'i']);
    expect(parseSyllable('ride').vowels).toEqual(['a', 'i']);
    expect(parseSyllable('sleigh').vowels).toEqual(['e', 'i']);
    expect(parseSyllable('the').onset.map(c => c.id)).toEqual(['th']);
    expect(parseSyllable('ship').onset.map(c => c.id)).toEqual(['sh']);
    expect(parseSyllable('Dash').coda.map(c => c.id)).toEqual(['sh']);
    expect(parseSyllable('song').coda.map(c => c.id)).toEqual(['ng']);
    expect(parseSyllable('year').onset.map(c => c.id)).toEqual(['y']);
  });

  it('never produces an empty vowel', () => {
    for (const song of SONGS) for (const s of parseSong({ ...song, lyrics: withName(song.lyrics, 'Bat') }).syllables) expect(parseSyllable(s).vowels.length).toBeGreaterThan(0);
  });
});

describe('wav', () => {
  it('encodes 16-bit PCM with a valid header', () => {
    const left = new Float32Array([0, 1, -1, 0.5]);
    const buf = encodeWav([left, left], 44100);
    const v = new DataView(buf);
    const str = (o: number) => String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3));
    expect(str(0)).toBe('RIFF');
    expect(str(8)).toBe('WAVE');
    expect(v.getUint16(22, true)).toBe(2);
    expect(v.getUint32(24, true)).toBe(44100);
    expect(buf.byteLength).toBe(44 + 4 * 2 * 2);
    expect(v.getInt16(44 + 4, true)).toBe(32767); // sample 1, left
    expect(v.getInt16(44 + 8, true)).toBe(-32768);
  });
});
