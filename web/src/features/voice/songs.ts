/**
 * Songs for the singing synth, in a small text notation:
 *
 *   notes   "E4:1 E4:1 E4:2 | E4:1 ..."   pitch:beats, R:beats = rest, | = barline
 *   lyrics  "Jin-gle bells, jin-gle bells"  one syllable per sung note
 *                                          (hyphens split syllables, _ holds the
 *                                          previous syllable over a new note)
 *   chords  "C | C | F G | ..."             one chord per bar, or "F-G" for two halves
 *
 * Everything here is either traditional / public domain or written for this
 * site, so the tool can sing it in full.
 */

import { syllabify } from './phonetics';

export interface Song {
  id: string;
  title: string;
  subtitle: string;
  lang: 'mn' | 'en';
  bpm: number;
  /** beats per bar (for the metronome feel) */
  meter: 3 | 4;
  notes: string;
  lyrics: string;
  chords: string;
  /** bells on every beat (sleigh bells) */
  bells?: boolean;
}

export interface NoteEvent {
  /** MIDI note, or null for a rest */
  midi: number | null;
  start: number;
  beats: number;
  /** the sung syllable (null for rests) */
  syl: string | null;
  /** true when this note continues the previous syllable (melisma "_") */
  hold: boolean;
  /** index of the lyric syllable (for karaoke highlighting), -1 for rests */
  sylIndex: number;
}

export interface ChordEvent {
  start: number;
  beats: number;
  name: string;
  /** pitch classes, root first */
  tones: number[];
}

export interface ParsedSong {
  notes: NoteEvent[];
  chords: ChordEvent[];
  syllables: string[];
  /** wordEnds[i]: syllable i ends a word (for showing lyrics as words) */
  wordEnds: boolean[];
  totalBeats: number;
  errors: string[];
}

// ---------------------------------------------------------------- pitch

const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "F#4" → 66, "Bb3" → 58 */
export function noteToMidi(n: string): number | null {
  const m = n.match(/^([A-Ga-g])([#b]?)(-?\d)$/);
  if (!m) return null;
  const pc = PC[m[1].toUpperCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return (Number(m[3]) + 1) * 12 + pc;
}

export const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

const QUALITY: Record<string, number[]> = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  '7': [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  dim: [0, 3, 6],
  sus4: [0, 5, 7],
};

/** "F#m7" → { root: 6, tones: [6, 9, 1, 4] } */
export function parseChord(name: string): number[] | null {
  const m = name.match(/^([A-G])([#b]?)(m7|maj7|m|7|dim|sus4)?$/);
  if (!m) return null;
  const root = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12;
  return QUALITY[m[3] ?? ''].map(i => (root + i) % 12);
}

// ---------------------------------------------------------------- parsing

/** Lyrics → syllables; "_" stays as a hold marker. */
export function splitLyrics(lyrics: string): string[] {
  return lyrics
    .replace(/[,.!?;:«»"“”]/g, ' ')
    .split(/\s+/)
    .flatMap(w => w.split('-'))
    .map(s => s.trim())
    .filter(Boolean);
}

/** For each sung syllable (holds removed): does it end a word? */
export function wordEnds(lyrics: string): boolean[] {
  const out: boolean[] = [];
  for (const w of lyrics.replace(/[,.!?;:«»"“”]/g, ' ').split(/\s+/).filter(Boolean)) {
    const parts = w.split('-').filter(p => p && p !== '_');
    parts.forEach((_, i) => out.push(i === parts.length - 1));
  }
  return out;
}

export function parseSong(song: Pick<Song, 'notes' | 'lyrics' | 'chords'>): ParsedSong {
  const errors: string[] = [];
  const notes: NoteEvent[] = [];
  const barStarts: number[] = [0];
  const syllables = splitLyrics(song.lyrics);
  let t = 0;
  let si = 0;
  let sylIndex = -1;

  for (const tok of song.notes.split(/\s+/).filter(Boolean)) {
    if (tok === '|') {
      barStarts.push(t);
      continue;
    }
    const [p, d] = tok.split(':');
    const beats = Number(d ?? 1);
    if (!(beats > 0)) {
      errors.push(`Буруу хугацаа: ${tok}`);
      continue;
    }
    if (p === 'R') {
      notes.push({ midi: null, start: t, beats, syl: null, hold: false, sylIndex: -1 });
      t += beats;
      continue;
    }
    const midi = noteToMidi(p);
    if (midi === null) {
      errors.push(`Буруу нот: ${tok}`);
      t += beats;
      continue;
    }
    const s = syllables[si++];
    if (s === undefined) errors.push(`Үг дутуу: ${tok} нотод үе алга`);
    const hold = s === '_';
    if (!hold && s !== undefined) sylIndex++;
    const prev = [...notes].reverse().find(n => n.syl !== null);
    notes.push({ midi, start: t, beats, syl: hold ? prev?.syl ?? 'a' : s ?? 'a', hold, sylIndex: Math.max(0, sylIndex) });
    t += beats;
  }
  if (si < syllables.length) errors.push(`Үг илүү: ${syllables.length - si} үе нотгүй үлдлээ`);
  const totalBeats = t;
  if (barStarts[barStarts.length - 1] !== totalBeats) barStarts.push(totalBeats);

  // chords: one token per bar ("F-G" = two halves)
  const chords: ChordEvent[] = [];
  const chordToks = song.chords.split(/[\s|]+/).filter(Boolean);
  const bars = barStarts.length - 1;
  if (chordToks.length && chordToks.length !== bars) errors.push(`Аккорд ${chordToks.length}, хэмжүүр ${bars} — тэнцэхгүй байна`);
  chordToks.slice(0, bars).forEach((tok, b) => {
    const start = barStarts[b];
    const len = barStarts[b + 1] - start;
    const parts = tok.split('-');
    parts.forEach((name, k) => {
      const tones = parseChord(name);
      if (!tones) {
        errors.push(`Буруу аккорд: ${name}`);
        return;
      }
      chords.push({ start: start + (len / parts.length) * k, beats: len / parts.length, name, tones });
    });
  });

  return { notes, chords, syllables: syllables.filter(s => s !== '_'), wordEnds: wordEnds(song.lyrics), totalBeats, errors };
}

/** The chord sounding at beat `t`. */
export function chordAt(chords: ChordEvent[], t: number): ChordEvent | null {
  for (let i = chords.length - 1; i >= 0; i--) if (chords[i].start <= t + 1e-6) return chords[i];
  return null;
}

/**
 * A harmony note under the melody: the highest chord tone at least `minGap`
 * semitones below it (for a second / third choir voice).
 */
export function harmonyBelow(melody: number, tones: number[], minGap = 3): number {
  for (let m = melody - minGap; m > melody - 13; m--) if (tones.includes(((m % 12) + 12) % 12)) return m;
  return melody - 12;
}

/** The chord root in the bass register (MIDI 36–47). */
export function bassNote(tones: number[]): number {
  return 36 + tones[0];
}

// ---------------------------------------------------------------- free text → melody

export type Mood = 'bright' | 'tender' | 'festive';

function seeded(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 10000) / 10000;
  };
}

const SCALE = [60, 62, 64, 65, 67, 69, 71, 72, 74]; // C major, C4–D5
const PROGRESSIONS: Record<Mood, string[]> = {
  bright: ['C', 'F', 'G', 'C'],
  tender: ['C', 'Am', 'F', 'G'],
  festive: ['C', 'G', 'Am', 'F'],
};

const NAME = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const midiName = (m: number) => `${NAME[m % 12]}${Math.floor(m / 12) - 1}`;

/**
 * Sets free lyrics to a tune: each line (or every 7–8 syllables) becomes a
 * two-bar phrase ending on a long chord tone; the same text always gets the
 * same tune.
 */
export function autoSong(lines: string[][], mood: Mood): Pick<Song, 'notes' | 'lyrics' | 'chords' | 'bpm' | 'meter'> {
  const rnd = seeded(lines.flat().join(' ') + mood);
  const phrases: string[][] = [];
  const size = mood === 'festive' ? 8 : 7;
  for (const line of lines) for (let i = 0; i < line.length; i += size) phrases.push(line.slice(i, i + size));

  const noteToks: string[] = [];
  const lyricToks: string[] = [];
  const chordToks: string[] = [];
  const prog = PROGRESSIONS[mood];
  let idx = 2 + Math.floor(rnd() * 3);

  phrases.forEach((ph, p) => {
    const n = ph.length;
    // two bars (8 beats) per phrase, always with a barline after beat 4
    const durs =
      n === 8 ? [1, 1, 0.5, 0.5, 1, 1, 1, 2]
      : n >= 5 ? [...Array(n - 1).fill(1), 8 - (n - 1)]
      : n === 4 ? [1, 1, 2, 4]
      : n === 3 ? [2, 2, 4]
      : n === 2 ? [4, 4]
      : [4];
    const last = p === phrases.length - 1;
    let beat = 0;
    ph.forEach((syl, k) => {
      const end = k === n - 1;
      if (end) {
        // cadence: tonic on the final phrase, otherwise a chord tone (E or G)
        idx = last ? 0 : rnd() < 0.5 ? 2 : 4;
      } else {
        const step = [-2, -1, -1, 1, 1, 2, 0][Math.floor(rnd() * 7)] * (mood === 'tender' ? 1 : 1);
        idx = Math.min(SCALE.length - 1, Math.max(0, idx + step));
      }
      noteToks.push(`${midiName(SCALE[idx])}:${durs[k]}`);
      lyricToks.push(syl.replace(/[-_]/g, ''));
      beat += durs[k];
      if (beat === 4 && !end) noteToks.push('|');
    });
    if (n === 1) noteToks.push('|', 'R:4');
    noteToks.push('|');
    const a = prog[(p * 2) % prog.length];
    const b = last ? 'C' : prog[(p * 2 + 1) % prog.length];
    chordToks.push(a, b);
  });
  while (noteToks[noteToks.length - 1] === '|') noteToks.pop();

  return {
    notes: noteToks.join(' '),
    lyrics: lyricToks.join(' '),
    chords: chordToks.join(' '),
    bpm: mood === 'tender' ? 84 : mood === 'festive' ? 120 : 104,
    meter: 4,
  };
}

// ---------------------------------------------------------------- the songbook

export const SONGS: Song[] = [
  {
    id: 'shine-jil',
    title: 'Шинэ жилийн дуулал',
    subtitle: 'Монгол үг · Бетховены «Баярын дуулал» аялгуу',
    lang: 'mn',
    bpm: 108,
    meter: 4,
    notes: `E4:1 E4:1 F4:1 G4:1 | G4:1 F4:1 E4:1 D4:1 | C4:1 C4:1 D4:1 E4:1 | E4:1.5 D4:0.5 D4:2 |
            E4:1 E4:1 F4:1 G4:1 | G4:1 F4:1 E4:1 D4:1 | C4:1 C4:1 D4:1 E4:1 | D4:1.5 C4:0.5 C4:2 |
            D4:1 D4:1 E4:1 C4:1 | D4:1 E4:0.5 F4:0.5 E4:1 C4:1 | D4:1 E4:0.5 F4:0.5 E4:1 D4:1 | C4:1 D4:1 G3:2 |
            E4:1 E4:1 F4:1 G4:1 | G4:1 F4:1 E4:1 D4:1 | C4:1 C4:1 D4:1 E4:1 | D4:1.5 C4:0.5 C4:2`,
    lyrics: `Цас ну-ран цай-ран гэ-рэл-тэй, ши-нэ жил ба-яр ир-лээ.
             Гац-уур мод-ны гэ-рэл ас-лаа, гэр бүл-ээ-рээ цуг-лар-лаа.
             Ө-нөө шө-нө хүс-лээ хэ-лээд, о-дод ру-у бид ха-ран дуу-лъя.
             Ши-нэ жи-лийн мэнд хүр-гэ-е, аз жар-гал-тай бай-гаа-рай!`,
    chords: 'C G C G | C G C G-C | G G-C G-C C-G | C G C G-C',
  },
  {
    id: 'tsasan-uvgun',
    title: 'Цасан өвгөн ирлээ',
    subtitle: 'Монгол үг, аялгуу · энэ сайтад зориулж бичсэн',
    lang: 'mn',
    bpm: 112,
    meter: 4,
    bells: true,
    notes: `G4:1 G4:1 E4:1 G4:1 | A4:2 G4:2 | F4:1 F4:1 E4:1 D4:1 | E4:2 C4:2 |
            G4:1 G4:1 A4:1 B4:1 | C5:2 G4:2 | A4:1 G4:1 F4:1 D4:1 | C4:4 |
            E4:1 E4:1 G4:2 | E4:1 E4:1 G4:2 | C5:1 B4:1 A4:1 G4:1 | A4:4 |
            F4:1 F4:1 A4:2 | E4:1 E4:1 G4:2 | D4:1 E4:1 F4:1 D4:1 | C4:4`,
    lyrics: `Ца-сан өв-гөн ир-лээ, цүн-хэн-дээ бэ-лэг-тэй.
             Хүү-хэд бүг-дээ хөөр-нө, ши-нэ жил мэнд-тэй!
             Хонх-ны дуу, хонх-ны дуу, цас дээ-гүүр цуу-рай.
             Гал-тай гэр, гэ-рэл-тэй, ши-нэ жил ир-лээ!`,
    chords: 'C F Dm C | C C F-G C | C C F F | F C G C',
  },
  {
    id: 'jingle-bells',
    title: 'Jingle Bells',
    subtitle: 'J. Pierpont, 1857 · бүтэн дуу',
    lang: 'en',
    bpm: 116,
    meter: 4,
    bells: true,
    notes: `G3:1 E4:1 D4:1 C4:1 | G3:3 G3:0.5 G3:0.5 | G3:1 E4:1 D4:1 C4:1 | A3:4 |
            A3:1 F4:1 E4:1 D4:1 | B3:4 | G4:1 G4:1 F4:1 D4:1 | E4:4 |
            G3:1 E4:1 D4:1 C4:1 | G3:4 | G3:1 E4:1 D4:1 C4:1 | A3:4 |
            A3:1 F4:1 E4:1 D4:1 | G4:1 G4:1 G4:1 G4:0.5 G4:0.5 | A4:1 G4:1 F4:1 D4:1 | C4:2 G4:2 |
            E4:1 E4:1 E4:2 | E4:1 E4:1 E4:2 | E4:1 G4:1 C4:1.5 D4:0.5 | E4:4 |
            F4:1 F4:1 F4:1.5 F4:0.5 | F4:1 E4:1 E4:1 E4:0.5 E4:0.5 | E4:1 D4:1 D4:1 E4:1 | D4:2 G4:2 |
            E4:1 E4:1 E4:2 | E4:1 E4:1 E4:2 | E4:1 G4:1 C4:1.5 D4:0.5 | E4:4 |
            F4:1 F4:1 F4:1.5 F4:0.5 | F4:1 E4:1 E4:1 E4:0.5 E4:0.5 | G4:1 G4:1 F4:1 D4:1 | C4:4`,
    lyrics: `Dash-ing through the snow, in a one horse o-pen sleigh,
             o'er the fields we go, laugh-ing all the way.
             Bells on bob-tail ring, mak-ing spir-its bright,
             what fun it is to ride and sing a sleigh-ing song to-night, oh!
             Jin-gle bells, jin-gle bells, jin-gle all the way,
             oh what fun it is to ride in a one horse o-pen sleigh, hey!
             Jin-gle bells, jin-gle bells, jin-gle all the way,
             oh what fun it is to ride in a one horse o-pen sleigh!`,
    chords: `C C C F | Dm G G7 C | C C C F | Dm G F-G7 C-G |
             C C C C | F C D7 G7 | C C C C | F C G7 C`,
  },
  {
    id: 'we-wish',
    title: 'We Wish You a Merry Christmas',
    subtitle: 'Английн ардын дуу',
    lang: 'en',
    bpm: 132,
    meter: 3,
    notes: `D4:1 | G4:1 G4:0.5 A4:0.5 G4:0.5 F#4:0.5 | E4:1 E4:1 E4:1 | A4:1 A4:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4:1 D4:1 D4:1 |
            B4:1 B4:0.5 C5:0.5 B4:0.5 A4:0.5 | G4:1 E4:1 D4:0.5 D4:0.5 | E4:1 A4:1 F#4:1 | G4:2 D4:1 |
            G4:1 G4:1 G4:1 | F#4:2 F#4:1 | G4:1 F#4:1 E4:1 | D4:2 A4:1 |
            B4:1 A4:0.5 A4:0.5 G4:0.5 G4:0.5 | D5:1 D4:1 D4:0.5 D4:0.5 | E4:1 A4:1 F#4:1 | G4:3`,
    lyrics: `We wish you a mer-ry Christ-mas, we wish you a mer-ry Christ-mas,
             we wish you a mer-ry Christ-mas and a hap-py new year!
             Good ti-dings we bring to you and your kin,
             we wish you a mer-ry Christ-mas and a hap-py new year!`,
    chords: 'G G C A7 D B7 Em C-D7 G | G D A7 D G C C-D7 G',
  },
  {
    id: 'deck-the-halls',
    title: 'Deck the Halls',
    subtitle: 'Уэльсийн ардын аялгуу',
    lang: 'en',
    bpm: 120,
    meter: 4,
    notes: `G4:1.5 F4:0.5 E4:1 D4:1 | C4:1 D4:1 E4:1 C4:1 | D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 | C4:1 B3:1 C4:2 |
            G4:1.5 F4:0.5 E4:1 D4:1 | C4:1 D4:1 E4:1 C4:1 | D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 | C4:1 B3:1 C4:2 |
            D4:1.5 E4:0.5 F4:1 D4:1 | E4:1.5 F4:0.5 G4:1 D4:1 | E4:0.5 F#4:0.5 G4:1 A4:0.5 B4:0.5 C5:1 | B4:1 A4:1 G4:2 |
            G4:1.5 F4:0.5 E4:1 D4:1 | C4:1 D4:1 E4:1 C4:1 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 G4:1.5 F4:0.5 | E4:1 D4:1 C4:2`,
    lyrics: `Deck the halls with boughs of hol-ly, fa la la la la, la la la la.
             'Tis the sea-son to be jol-ly, fa la la la la, la la la la.
             Don we now our gay ap-par-el, fa la la, la la la, la la la.
             Troll the an-cient Yule-tide car-ol, fa la la la la, la la la la.`,
    chords: 'C C G7 C | C C G7 C | G C D G | C C F G7-C',
  },
  {
    id: 'auld-lang-syne',
    title: 'Auld Lang Syne',
    subtitle: 'Р. Бернс, 1788 · шинэ оны уламжлалт дуу',
    lang: 'en',
    bpm: 84,
    meter: 4,
    notes: `C4:1 | F4:1.5 F4:0.5 F4:1 A4:1 | G4:1.5 F4:0.5 G4:1 A4:1 | F4:1.5 F4:0.5 A4:1 C5:1 | D5:3 D5:1 |
            C5:1.5 A4:0.5 A4:1 F4:1 | G4:1.5 F4:0.5 G4:1 A4:1 | F4:1.5 D4:0.5 D4:1 C4:1 | F4:4`,
    lyrics: `Should auld ac-quaint-ance be for-got, and nev-er brought to mind?
             Should auld ac-quaint-ance be for-got, and days of auld lang syne?`,
    chords: 'C7 | F C7 F Bb | F C7 Bb-C7 F',
  },
  {
    id: 'happy-birthday',
    title: 'Happy Birthday',
    subtitle: 'Нэрийг нь өөрчилж болно',
    lang: 'en',
    bpm: 100,
    meter: 3,
    notes: `G4:0.75 G4:0.25 | A4:1 G4:1 C5:1 | B4:2 G4:0.75 G4:0.25 | A4:1 G4:1 D5:1 | C5:2 G4:0.75 G4:0.25 |
            G5:1 E5:1 C5:1 | B4:1 A4:1 F5:0.75 F5:0.25 | E5:1 C5:1 D5:1 | C5:3`,
    lyrics: `Hap-py birth-day to you, hap-py birth-day to you,
             hap-py birth-day dear {name}, hap-py birth-day to you!`,
    chords: 'C | C G G C | C F C-G C',
  },
];

export const SONG_BY_ID = new Map(SONGS.map(s => [s.id, s]));

/** Puts a name into a song's "{name}" slot as exactly two sung syllables. */
export function withName(lyrics: string, name: string): string {
  const clean = name.trim().replace(/[^\p{L}\s-]/gu, '') || 'friend';
  const parts = clean.split(/[\s-]+/).filter(Boolean);
  let syl: string[];
  if (parts.length >= 2) syl = [parts[0], parts.slice(1).join('')];
  else {
    const s = syllabify(parts[0]);
    syl = s.length >= 2 ? [s[0], s.slice(1).join('')] : [parts[0], '_'];
  }
  return lyrics.replace('{name}', syl[1] === '_' ? `${syl[0]} _` : syl.join('-'));
}
