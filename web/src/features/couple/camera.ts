'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { applyFilter, coverCrop, type BoothFilter } from './booth-model';

export type Facing = 'user' | 'environment';

function cameraError(e: unknown): string {
  const name = (e as Error)?.name;
  if (!window.isSecureContext) return 'Камер зөвхөн HTTPS хаяг дээр ажиллана.';
  if (name === 'NotAllowedError' || name === 'SecurityError')
    return 'Камерын зөвшөөрөл олгоогүй байна. Хаягийн мөрөн дэх 🔒 / ⓘ дээр дарж камерыг зөвшөөрнө үү. Instagram, Messenger доторх хөтөч камер хаадаг тул Safari эсвэл Chrome-оор нээнэ үү.';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'Камер олдсонгүй.';
  if (name === 'NotReadableError') return 'Камерыг өөр апп ашиглаж байна. Тэр аппыг хаагаад дахин оролдоно уу.';
  return 'Камер нээгдсэнгүй. Хуудсаа дахин ачаалаад оролдоно уу.';
}

/** Front/back camera stream bound to a <video>. */
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facing, setFacing] = useState<Facing>('user');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setReady(false);
  }, []);

  const start = useCallback(
    async (want: Facing = facing) => {
      stop();
      setError(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(cameraError(new Error('unsupported')));
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: want, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        streamRef.current = stream;
        setFacing(want);
        const v = videoRef.current;
        if (v) {
          v.srcObject = stream;
          await v.play().catch(() => undefined);
        }
        setReady(true);
      } catch (e) {
        setError(cameraError(e));
      }
    },
    [facing, stop]
  );

  useEffect(() => stop, [stop]);

  const flip = useCallback(() => void start(facing === 'user' ? 'environment' : 'user'), [facing, start]);

  return { videoRef, facing, ready, error, start, stop, flip };
}

/** Draws a (w × h) photo from any image source, cropped to fill, filtered, as JPEG. */
export function renderShot(
  source: CanvasImageSource,
  sw: number,
  sh: number,
  w: number,
  h: number,
  filter: BoothFilter,
  mirror: boolean
): string {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  const crop = coverCrop(sw, sh, w, h);
  if (mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, crop.x, crop.y, crop.w, crop.h, 0, 0, w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (filter !== 'none') {
    const data = ctx.getImageData(0, 0, w, h);
    applyFilter(data.data, filter);
    ctx.putImageData(data, 0, 0);
  }
  return c.toDataURL('image/jpeg', 0.86);
}

/** A short, quiet shutter click (no file needed). */
export function shutterSound() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ac = new Ctx();
    const len = Math.floor(ac.sampleRate * 0.06);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    gain.gain.value = 0.25;
    src.buffer = buf;
    src.connect(gain).connect(ac.destination);
    src.start();
    src.onended = () => void ac.close();
  } catch {
    /* audio is optional */
  }
}
