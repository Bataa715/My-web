'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const TARGET_RATE = 16_000;
const MAX_SECONDS = 25;

/** Average-downsample mono float samples to 16 kHz. */
function downsample(input: Float32Array, rate: number): Float32Array {
  if (rate === TARGET_RATE) return input;
  const ratio = rate / TARGET_RATE;
  const out = new Float32Array(Math.floor(input.length / ratio));
  let pos = 0;
  for (let i = 0; i < out.length; i++) {
    const next = Math.floor((i + 1) * ratio);
    let sum = 0;
    let n = 0;
    for (; pos < next && pos < input.length; pos++) {
      sum += input[pos];
      n++;
    }
    out[i] = n ? sum / n : 0;
  }
  return out;
}

/** 16-bit PCM mono WAV. */
function encodeWav(samples: Float32Array): Blob {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + samples.length * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, TARGET_RATE, true);
  v.setUint32(28, TARGET_RATE * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, samples.length * 2, true);
  let o = 44;
  for (let i = 0; i < samples.length; i++, o += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buf], { type: 'audio/wav' });
}

/**
 * Records microphone audio as a 16 kHz WAV (the format pronunciation
 * assessment needs). Stops automatically after 25 s.
 */
export function useWavRecorder() {
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState(0);
  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const procRef = useRef<ScriptProcessorNode | null>(null);
  const chunks = useRef<Float32Array[]>([]);
  const resolveRef = useRef<((b: Blob | null) => void) | null>(null);
  const timer = useRef<number | null>(null);

  const supported =
    typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && 'AudioContext' in window;

  const cleanup = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    procRef.current?.disconnect();
    streamRef.current?.getTracks().forEach(t => t.stop());
    ctxRef.current?.close().catch(() => {});
    procRef.current = null;
    streamRef.current = null;
    ctxRef.current = null;
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const stop = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const rate = ctx.sampleRate;
    cleanup();
    setRecording(false);
    setLevel(0);
    const total = chunks.current.reduce((n, c) => n + c.length, 0);
    const merged = new Float32Array(total);
    let o = 0;
    for (const c of chunks.current) {
      merged.set(c, o);
      o += c.length;
    }
    chunks.current = [];
    resolveRef.current?.(total > rate * 0.3 ? encodeWav(downsample(merged, rate)) : null);
    resolveRef.current = null;
  }, [cleanup]);

  /** Starts recording; the promise resolves with the WAV when `stop()` is called. */
  const start = useCallback(async (): Promise<Blob | null> => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
      });
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const proc = ctx.createScriptProcessor(4096, 1, 1);
      proc.onaudioprocess = e => {
        const data = e.inputBuffer.getChannelData(0);
        chunks.current.push(new Float32Array(data));
        let peak = 0;
        for (let i = 0; i < data.length; i += 64) peak = Math.max(peak, Math.abs(data[i]));
        setLevel(peak);
      };
      src.connect(proc);
      proc.connect(ctx.destination);
      ctxRef.current = ctx;
      streamRef.current = stream;
      procRef.current = proc;
      chunks.current = [];
      setRecording(true);
      timer.current = window.setTimeout(stop, MAX_SECONDS * 1000);
      return await new Promise<Blob | null>(resolve => {
        resolveRef.current = resolve;
      });
    } catch (e) {
      cleanup();
      setRecording(false);
      setError(
        (e as DOMException)?.name === 'NotAllowedError'
          ? 'Микрофоны зөвшөөрөл олгогдоогүй байна. Браузерын хаягийн мөрний дүрснээс зөвшөөрнө үү.'
          : 'Микрофон олдсонгүй эсвэл ашиглах боломжгүй байна.'
      );
      return null;
    }
  }, [cleanup, stop]);

  return { supported, recording, error, level, start, stop };
}
