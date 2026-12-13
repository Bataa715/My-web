'use client';

/**
 * Formant singing synth on the Web Audio API.
 *
 * Each voice is: glottal-pulse oscillator (+vibrato) → voicing gain → four
 * parallel band-pass "formant" filters, plus a noise source for consonants
 * (bursts, hiss, breath). A sung score is turned into a list of target states
 * (vowel formants, voicing, noise) and scheduled as AudioParam automation,
 * so the same code renders live (AudioContext) and to a file
 * (OfflineAudioContext).
 */

import { CONSONANTS, parseSyllable, VOWELS, type Consonant, type VowelId } from './phonetics';
import { bassNote, chordAt, harmonyBelow, midiToHz, type ChordEvent, type ParsedSong } from './songs';

// ---------------------------------------------------------------- presets

export interface VoicePreset {
  id: string;
  label: string;
  /** formant scale: 1 = adult male, higher = shorter vocal tract */
  scale: number;
  /** semitones added to the written melody */
  transpose: number;
  buzz: boolean;
  vibrato: number;
  breath: number;
}

export const PRESETS: VoicePreset[] = [
  { id: 'female', label: 'Эмэгтэй', scale: 1.17, transpose: 0, buzz: false, vibrato: 1, breath: 0.6 },
  { id: 'male', label: 'Эрэгтэй', scale: 1, transpose: -12, buzz: false, vibrato: 0.9, breath: 0.4 },
  { id: 'child', label: 'Хүүхэд', scale: 1.32, transpose: 0, buzz: false, vibrato: 0.5, breath: 0.7 },
  { id: 'robot', label: 'Робот', scale: 1.08, transpose: 0, buzz: true, vibrato: 0, breath: 0 },
];

export interface PerformOptions {
  preset: VoicePreset;
  /** tempo multiplier, 0.5–1.5 */
  tempo: number;
  transpose: number;
  /** 0–1.5 */
  vibrato: number;
  choir: boolean;
  accompaniment: boolean;
  bells: boolean;
  reverb: boolean;
}

// ---------------------------------------------------------------- shared sources

function glottalWave(ctx: BaseAudioContext, buzz: boolean): PeriodicWave {
  const n = 64;
  const real = new Float32Array(n);
  const imag = new Float32Array(n);
  for (let k = 1; k < n; k++) imag[k] = buzz ? (k % 2 ? 1 : 0.6) / k : 1 / Math.pow(k, 1.35);
  return ctx.createPeriodicWave(real, imag);
}

function noiseBuffer(ctx: BaseAudioContext, seconds = 2): AudioBuffer {
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function impulse(ctx: BaseAudioContext, seconds = 2.4, decay = 2.6): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

// ---------------------------------------------------------------- automation helper

type Ev = { p: AudioParam; t: number; v: number; tc?: number; set?: boolean };

/** Collects automation and applies it per param in time order (Web Audio requires it). */
class Automation {
  private evs: Ev[] = [];
  target(p: AudioParam, t: number, v: number, tc: number) {
    this.evs.push({ p, t: Math.max(0, t), v, tc });
  }
  set(p: AudioParam, t: number, v: number) {
    this.evs.push({ p, t: Math.max(0, t), v, set: true });
  }
  flush() {
    const by = new Map<AudioParam, Ev[]>();
    for (const e of this.evs) (by.get(e.p) ?? by.set(e.p, []).get(e.p)!).push(e);
    for (const list of by.values()) {
      list.sort((a, b) => a.t - b.t);
      for (const e of list) {
        if (e.set) e.p.setValueAtTime(e.v, e.t);
        else e.p.setTargetAtTime(e.v, e.t, e.tc!);
      }
    }
    this.evs = [];
  }
}

// ---------------------------------------------------------------- one voice

interface Chain {
  osc: OscillatorNode;
  vib: OscillatorNode;
  vibDepth: GainNode;
  voiced: GainNode;
  formants: BiquadFilterNode[];
  fGains: GainNode[];
  noise: AudioBufferSourceNode;
  nFilter: BiquadFilterNode;
  nGain: GainNode;
  asp: GainNode;
  out: GainNode;
  scale: number;
  nodes: AudioScheduledSourceNode[];
}

const F_GAIN = [1, 0.62, 0.36, 0.16];
const F_BW = [80, 100, 140, 200];

function makeChain(ctx: BaseAudioContext, dest: AudioNode, preset: VoicePreset, noise: AudioBuffer, gain: number, pan: number): Chain {
  const osc = ctx.createOscillator();
  osc.setPeriodicWave(glottalWave(ctx, preset.buzz));
  osc.frequency.value = 220;
  const vib = ctx.createOscillator();
  vib.frequency.value = 5.3 + Math.random() * 0.6;
  const vibDepth = ctx.createGain();
  vibDepth.gain.value = 0;
  vib.connect(vibDepth).connect(osc.frequency);
  // slow, tiny pitch drift (a few cents) so held notes and choir lines sound human, not locked
  const drift = ctx.createOscillator();
  drift.frequency.value = 0.3 + Math.random() * 0.5;
  const driftDepth = ctx.createGain();
  driftDepth.gain.value = preset.buzz ? 0 : 6;
  drift.connect(driftDepth).connect(osc.detune);
  const voiced = ctx.createGain();
  voiced.gain.value = 0;
  osc.connect(voiced);

  const sum = ctx.createGain();
  const formants: BiquadFilterNode[] = [];
  const fGains: GainNode[] = [];
  const asp = ctx.createGain();
  asp.gain.value = 0;
  for (let i = 0; i < 4; i++) {
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    const freq = i === 3 ? 3500 * preset.scale : VOWELS.a.f[i] * preset.scale;
    f.frequency.value = freq;
    f.Q.value = freq / F_BW[i];
    const g = ctx.createGain();
    g.gain.value = F_GAIN[i];
    voiced.connect(f);
    asp.connect(f);
    f.connect(g).connect(sum);
    formants.push(f);
    fGains.push(g);
  }

  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const nFilter = ctx.createBiquadFilter();
  nFilter.type = 'bandpass';
  nFilter.frequency.value = 5000;
  const nGain = ctx.createGain();
  nGain.gain.value = 0;
  src.connect(nFilter).connect(nGain).connect(sum);
  src.connect(asp);

  const out = ctx.createGain();
  out.gain.value = gain;
  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;
  sum.connect(out).connect(panner).connect(dest);

  return { osc, vib, vibDepth, voiced, formants, fGains, noise: src, nFilter, nGain, asp, out, scale: preset.scale, nodes: [osc, vib, drift, src] };
}

/** Moves the formant filters toward a shape (scaled to the voice). */
function shape(a: Automation, c: Chain, t: number, f: [number, number, number], tc: number) {
  for (let i = 0; i < 3; i++) {
    const hz = f[i] * c.scale;
    a.target(c.formants[i].frequency, t, hz, tc);
    a.target(c.formants[i].Q, t, hz / F_BW[i], tc);
  }
}

const CONS_DUR: Record<Consonant['kind'], number> = {
  stop: 0.07,
  fric: 0.09,
  affr: 0.1,
  nasal: 0.07,
  liquid: 0.06,
  trill: 0.08,
  glide: 0.05,
  aspir: 0.07,
};

/** Schedules one consonant between t and t + d. `next` is the vowel that follows (for h). */
function consonant(a: Automation, c: Chain, k: Consonant, t: number, d: number, next: VowelId, level: number) {
  const nTc = 0.008;
  switch (k.kind) {
    case 'stop': {
      const closure = d * 0.6;
      a.target(c.voiced.gain, t, k.voiced ? 0.18 * level : 0, 0.006);
      if (k.voiced) shape(a, c, t, [220, 900, 2300], 0.01);
      const tb = t + closure;
      a.set(c.nFilter.frequency, tb, k.noise!);
      a.set(c.nFilter.Q, tb, k.q!);
      a.set(c.nGain.gain, tb, k.level! * level);
      a.target(c.nGain.gain, tb + 0.004, 0, 0.012);
      break;
    }
    case 'affr': {
      a.target(c.voiced.gain, t, k.voiced ? 0.15 * level : 0, 0.006);
      const tf = t + d * 0.35;
      a.set(c.nFilter.frequency, tf, k.noise!);
      a.set(c.nFilter.Q, tf, k.q!);
      a.target(c.nGain.gain, tf, k.level! * level, nTc);
      a.target(c.nGain.gain, t + d - 0.01, 0, 0.012);
      break;
    }
    case 'fric': {
      a.target(c.voiced.gain, t, k.voiced ? 0.3 * level : 0, 0.01);
      a.set(c.nFilter.frequency, t, k.noise!);
      a.set(c.nFilter.Q, t, k.q!);
      a.target(c.nGain.gain, t, k.level! * level, 0.012);
      a.target(c.nGain.gain, t + d - 0.012, 0, 0.012);
      break;
    }
    case 'aspir': {
      a.target(c.voiced.gain, t, 0, 0.01);
      shape(a, c, t, VOWELS[next].f, 0.01);
      a.target(c.asp.gain, t, k.level! * level, 0.01);
      a.target(c.asp.gain, t + d - 0.01, 0, 0.012);
      break;
    }
    case 'nasal':
      a.target(c.voiced.gain, t, 0.45 * level, 0.012);
      shape(a, c, t, k.f!, 0.012);
      break;
    case 'liquid':
    case 'glide':
      a.target(c.voiced.gain, t, 0.75 * level, 0.012);
      shape(a, c, t, k.f!, 0.015);
      break;
    case 'trill': {
      shape(a, c, t, k.f!, 0.012);
      // 2–3 quick taps
      for (let x = t; x < t + d - 0.01; x += 0.032) {
        a.target(c.voiced.gain, x, 0.75 * level, 0.004);
        a.target(c.voiced.gain, x + 0.016, 0.3 * level, 0.004);
      }
      break;
    }
  }
}

// ---------------------------------------------------------------- performance

export interface SungNote {
  t0: number;
  t1: number;
  midi: number;
  sylIndex: number;
  vowel: VowelId;
}

export interface Line {
  notes: { t0: number; t1: number; midi: number; syl: string; hold: boolean; sylIndex: number }[];
  gain: number;
  pan: number;
  scaleMul: number;
  transpose: number;
}

/** The melody (and choir harmony lines) in seconds. */
export function buildLines(song: ParsedSong, bpm: number, opts: PerformOptions): { lines: Line[]; spb: number; duration: number } {
  const spb = 60 / (bpm * opts.tempo);
  const lead = 0.25; // a little silence before the first note
  const melody = song.notes
    .filter(n => n.midi !== null)
    .map(n => ({ t0: lead + n.start * spb, t1: lead + (n.start + n.beats) * spb, midi: n.midi!, syl: n.syl!, hold: n.hold, sylIndex: n.sylIndex, beat: n.start }));
  const lines: Line[] = [{ notes: melody, gain: opts.choir ? 0.55 : 0.8, pan: 0, scaleMul: 1, transpose: 0 }];
  if (opts.choir && song.chords.length) {
    const alto = melody.map(n => ({ ...n, midi: harmonyBelow(n.midi, chordAt(song.chords, n.beat)?.tones ?? [0, 4, 7], 3) }));
    const third = melody.map((n, i) => ({ ...n, midi: harmonyBelow(alto[i].midi, chordAt(song.chords, n.beat)?.tones ?? [0, 4, 7], 3) }));
    lines.push({ notes: alto, gain: 0.38, pan: -0.35, scaleMul: 0.96, transpose: 0 });
    lines.push({ notes: third, gain: 0.32, pan: 0.35, scaleMul: 0.9, transpose: 0 });
    lines.push({ notes: melody, gain: 0.25, pan: 0.15, scaleMul: 1.04, transpose: 0 }); // unison double
  }
  return { lines, spb, duration: lead + song.totalBeats * spb };
}

function singLine(ctx: BaseAudioContext, a: Automation, c: Chain, line: Line, opts: PerformOptions, detune: number): void {
  const vibAmt = opts.preset.vibrato * opts.vibrato;
  const shift = opts.preset.transpose + opts.transpose + line.transpose;
  const breath = opts.preset.breath;
  let prevEnd = -1;
  let prevVowel: VowelId = 'a';

  line.notes.forEach((n, i) => {
    const hz = midiToHz(n.midi + shift) * Math.pow(2, detune / 1200);
    const legato = Math.abs(prevEnd - n.t0) < 0.02;
    const nextStart = line.notes[i + 1]?.t0 ?? Infinity;
    const gapAfter = nextStart - n.t1 > 0.02;
    const level = 0.92 + 0.08 * Math.random();

    if (n.hold) {
      // melisma: keep the vowel, just move the pitch
      a.target(c.osc.frequency, n.t0 - 0.01, hz, opts.preset.buzz ? 0.004 : 0.02);
      prevEnd = n.t1;
      if (gapAfter) a.target(c.voiced.gain, n.t1 - 0.03, 0, 0.02);
      return;
    }

    const syl = parseSyllable(n.syl);
    const len = n.t1 - n.t0;
    const onsetRaw = syl.onset.reduce((s, k) => s + CONS_DUR[k.kind], 0);
    const codaRaw = syl.coda.reduce((s, k) => s + CONS_DUR[k.kind], 0);
    const squeeze = Math.min(1, (len * 0.45) / Math.max(0.001, onsetRaw + codaRaw));
    const onsetDur = onsetRaw * squeeze;
    const codaDur = codaRaw * squeeze;
    // consonants lead into the beat so the vowel lands on it
    const onsetStart = Math.max(prevEnd > 0 ? prevEnd - 0.03 : 0, n.t0 - onsetDur * 0.6);
    const vowelStart = onsetStart + onsetDur;
    const vowelEnd = n.t1 - codaDur - (gapAfter ? 0.03 : 0);

    // pitch
    if (legato && !opts.preset.buzz) a.target(c.osc.frequency, n.t0 - 0.03, hz, 0.025);
    else a.set(c.osc.frequency, onsetStart, hz);

    // onset consonants
    let t = onsetStart;
    for (const k of syl.onset) {
      const d = CONS_DUR[k.kind] * squeeze;
      consonant(a, c, k, t, d, syl.vowels[0], level);
      t += d;
    }

    // vowel(s)
    const v1 = syl.vowels[0];
    a.target(c.voiced.gain, vowelStart, level, 0.015);
    a.target(c.nGain.gain, vowelStart, 0, 0.01);
    a.target(c.asp.gain, vowelStart, breath * 0.04, 0.03);
    shape(a, c, vowelStart, VOWELS[v1].f, syl.onset.length ? 0.02 : 0.035);
    if (syl.vowels[1]) shape(a, c, vowelStart + (vowelEnd - vowelStart) * 0.55, VOWELS[syl.vowels[1]].f, 0.05);

    // vibrato blooms on long notes
    a.target(c.vibDepth.gain, vowelStart, 0, 0.02);
    if (vibAmt > 0 && vowelEnd - vowelStart > 0.35) a.target(c.vibDepth.gain, vowelStart + 0.2, hz * 0.012 * vibAmt, 0.18);

    // coda consonants
    t = vowelEnd;
    for (const k of syl.coda) {
      const d = CONS_DUR[k.kind] * squeeze;
      consonant(a, c, k, t, d, syl.vowels[syl.vowels.length - 1], level);
      t += d;
    }
    if (gapAfter) {
      a.target(c.voiced.gain, n.t1 - 0.02, 0, 0.025);
      a.target(c.asp.gain, n.t1 - 0.02, 0, 0.02);
      a.target(c.vibDepth.gain, n.t1, 0, 0.02);
    }
    prevEnd = n.t1;
    prevVowel = syl.vowels[syl.vowels.length - 1];
  });
  void prevVowel;
}

// ---------------------------------------------------------------- accompaniment

function accompany(ctx: BaseAudioContext, dest: AudioNode, chords: ChordEvent[], spb: number, lead: number, end: number, meter: number, bells: boolean, opts: PerformOptions): AudioScheduledSourceNode[] {
  const nodes: AudioScheduledSourceNode[] = [];
  const shift = opts.transpose;
  const pad = ctx.createGain();
  pad.gain.value = opts.accompaniment ? 0.11 : 0;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1700;
  pad.connect(lp).connect(dest);

  if (opts.accompaniment) {
    for (const ch of chords) {
      const t0 = lead + ch.start * spb;
      const t1 = lead + (ch.start + ch.beats) * spb;
      // close voicing around C4–C5
      const voicing = ch.tones.slice(0, 3).map(pc => 60 + ((pc - 0 + 12) % 12) + (pc < 5 ? 12 : 0) - 12);
      for (const m of voicing) {
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.value = midiToHz(m + shift);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(0.5, t0 + 0.04);
        g.gain.setTargetAtTime(0.28, t0 + 0.05, 0.4);
        g.gain.setTargetAtTime(0, t1 - 0.03, 0.04);
        o.connect(g).connect(pad);
        o.start(t0);
        o.stop(t1 + 0.3);
        nodes.push(o);
      }
      // bass: root on the downbeat, fifth half-way through longer chords
      const hits = ch.beats >= meter ? [0, Math.floor(meter / 2) + (meter === 3 ? 0 : 0)] : [0];
      hits.forEach((b, i) => {
        const bt = t0 + b * spb;
        if (bt >= t1) return;
        const o = ctx.createOscillator();
        o.type = 'sine';
        const root = bassNote(ch.tones) + shift;
        o.frequency.value = midiToHz(i === 0 ? root : root + 7);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, bt);
        g.gain.linearRampToValueAtTime(0.32, bt + 0.015);
        g.gain.setTargetAtTime(0, bt + 0.05, spb * 0.9);
        o.connect(g).connect(dest);
        o.start(bt);
        o.stop(Math.min(t1, bt + spb * 4) + 0.2);
        nodes.push(o);
      });
    }
  }

  if (bells) {
    const buf = noiseBuffer(ctx, 0.3);
    for (let t = lead; t < end - 0.05; t += spb / 2) {
      const beat = Math.round((t - lead) / spb * 2) / 2;
      const strong = Number.isInteger(beat);
      const s = ctx.createBufferSource();
      s.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7000;
      const g = ctx.createGain();
      g.gain.setValueAtTime(strong ? 0.2 : 0.09, t);
      g.gain.setTargetAtTime(0, t + 0.01, 0.05);
      s.connect(hp).connect(g).connect(dest);
      s.start(t);
      s.stop(t + 0.3);
      nodes.push(s);
    }
  }
  return nodes;
}

// ---------------------------------------------------------------- render a song

export interface Performance {
  duration: number;
  /** melody notes in seconds (for lyrics highlighting and the mouth) */
  timeline: SungNote[];
  stop: () => void;
}

/**
 * Schedules a whole song on `ctx` starting at `at` (context time) and returns
 * its timeline. Works for AudioContext and OfflineAudioContext.
 */
export function perform(
  ctx: BaseAudioContext,
  dest: AudioNode,
  song: ParsedSong,
  meta: { bpm: number; meter: number },
  opts: PerformOptions,
  at = 0
): Performance {
  const { lines, spb, duration } = buildLines(song, meta.bpm, opts);
  const shiftT = (x: number) => x + at;
  const noise = noiseBuffer(ctx);

  // master: voices + accompaniment → (reverb) → compressor
  const master = ctx.createGain();
  master.gain.value = 0.9;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 3;
  comp.attack.value = 0.008;
  comp.release.value = 0.18;
  master.connect(comp).connect(dest);
  // tone: a little "singer's formant" presence, softer fizz on top
  const presence = ctx.createBiquadFilter();
  presence.type = 'peaking';
  presence.frequency.value = 2900;
  presence.Q.value = 1.1;
  presence.gain.value = 3;
  const air = ctx.createBiquadFilter();
  air.type = 'highshelf';
  air.frequency.value = 7500;
  air.gain.value = -4;
  const bus = ctx.createGain();
  bus.connect(presence).connect(air).connect(master);
  if (opts.reverb) {
    const conv = ctx.createConvolver();
    conv.buffer = impulse(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.32;
    bus.connect(conv).connect(wet).connect(master);
  }

  const all: AudioScheduledSourceNode[] = [];
  const a = new Automation();
  lines.forEach((line, i) => {
    const shifted = { ...line, notes: line.notes.map(n => ({ ...n, t0: shiftT(n.t0), t1: shiftT(n.t1) })) };
    const preset = { ...opts.preset, scale: opts.preset.scale * line.scaleMul };
    const c = makeChain(ctx, bus, preset, noise, line.gain, line.pan);
    singLine(ctx, a, c, shifted, opts, i === 0 ? 0 : (i % 2 ? -7 : 6));
    const end = shiftT(duration) + 0.6;
    for (const n of c.nodes) {
      n.start(shiftT(0));
      n.stop(end + 2);
    }
    all.push(...c.nodes);
  });
  a.flush();

  all.push(...accompany(ctx, bus, song.chords, spb, shiftT(0.25), shiftT(duration), meta.meter, opts.bells, opts));

  const timeline: SungNote[] = lines[0].notes.map(n => ({
    t0: n.t0,
    t1: n.t1,
    midi: n.midi,
    sylIndex: n.sylIndex,
    vowel: parseSyllable(n.syl).vowels[0],
  }));

  return {
    duration: duration + 0.6,
    timeline,
    stop: () => {
      const now = (ctx as AudioContext).currentTime ?? 0;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(0, now, 0.03);
      setTimeout(() => {
        for (const n of all) {
          try {
            n.stop();
          } catch {
            /* already stopped */
          }
        }
        master.disconnect();
      }, 150);
    },
  };
}

/** Renders a song to stereo PCM (for the WAV download). */
export async function renderOffline(song: ParsedSong, meta: { bpm: number; meter: number }, opts: PerformOptions): Promise<AudioBuffer> {
  const rate = 44100;
  const probe = buildLines(song, meta.bpm, opts);
  const len = Math.ceil((probe.duration + (opts.reverb ? 3 : 1.2)) * rate);
  const ctx = new OfflineAudioContext(2, len, rate);
  perform(ctx, ctx.destination, song, meta, opts, 0);
  return ctx.startRendering();
}

// ---------------------------------------------------------------- live keyboard voice

/** One always-on voice for playing with the keyboard and the vowel pad. */
export class LiveVoice {
  private c: Chain;
  private a = new Automation();
  private held: number[] = [];
  constructor(
    private ctx: AudioContext,
    dest: AudioNode,
    private preset: VoicePreset
  ) {
    this.c = makeChain(ctx, dest, preset, noiseBuffer(ctx), 0.8, 0);
    for (const n of this.c.nodes) n.start();
    this.setVowel(VOWELS.a.f);
  }

  /** f = [F1, F2, F3] for an adult male; scaled by the preset. */
  setVowel(f: [number, number, number]) {
    const t = this.ctx.currentTime;
    shape(this.a, this.c, t, f, 0.03);
    this.a.flush();
  }

  noteOn(midi: number) {
    const t = this.ctx.currentTime;
    const hz = midiToHz(midi + (this.preset.transpose < 0 ? -12 : 0));
    this.held = [...this.held.filter(m => m !== midi), midi];
    if (this.held.length > 1 && !this.preset.buzz) this.a.target(this.c.osc.frequency, t, hz, 0.03);
    else this.a.set(this.c.osc.frequency, t, hz);
    this.a.target(this.c.voiced.gain, t, 1, 0.02);
    this.a.target(this.c.asp.gain, t, this.preset.breath * 0.04, 0.03);
    this.a.target(this.c.vibDepth.gain, t + 0.25, hz * 0.012 * this.preset.vibrato, 0.2);
    this.a.flush();
  }

  noteOff(midi: number) {
    this.held = this.held.filter(m => m !== midi);
    const t = this.ctx.currentTime;
    if (this.held.length) {
      const top = this.held[this.held.length - 1];
      this.a.target(this.c.osc.frequency, t, midiToHz(top + (this.preset.transpose < 0 ? -12 : 0)), 0.03);
    } else {
      this.c.vibDepth.gain.cancelScheduledValues(t);
      this.a.target(this.c.voiced.gain, t, 0, 0.05);
      this.a.target(this.c.asp.gain, t, 0, 0.05);
      this.a.target(this.c.vibDepth.gain, t, 0, 0.05);
    }
    this.a.flush();
  }

  /** Speaks a consonant burst (for the "beatbox" pads). */
  say(id: keyof typeof CONSONANTS) {
    const k = CONSONANTS[id];
    const t = this.ctx.currentTime + 0.01;
    consonant(this.a, this.c, k, t, CONS_DUR[k.kind], 'a', 1);
    if (!this.held.length) this.a.target(this.c.voiced.gain, t + CONS_DUR[k.kind], 0, 0.02);
    this.a.flush();
  }

  dispose() {
    for (const n of this.c.nodes) {
      try {
        n.stop();
      } catch {
        /* ignore */
      }
    }
    this.c.out.disconnect();
  }
}

/** Blends the four corner vowels of the pad: x = front↔back, y = closed↔open. */
export function padFormants(x: number, y: number): [number, number, number] {
  const lerp = (p: number, q: number, k: number) => p + (q - p) * k;
  const top = VOWELS.i.f.map((v, i) => lerp(v, VOWELS.u.f[i], x)); // closed: i → u
  const bottom = VOWELS.e.f.map((v, i) => lerp(VOWELS.a.f[i] * 0.95 + v * 0.05, VOWELS.o.f[i], x)); // open: a → o
  return top.map((v, i) => lerp(v, bottom[i], y)) as [number, number, number];
}
