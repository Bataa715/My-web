'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CurriculumLang } from '@/features/language/curriculum';

export const SPEECH_LANG: Record<CurriculumLang, string> = { english: 'en-US', japanese: 'ja-JP' };

/** For Japanese entries like "わたし (私)" read only the kana part. */
export function speakableText(text: string): string {
  return text.split('→')[0].replace(/[（(][^)）]*[)）]/g, '').replace(/["“”]/g, '').trim();
}

/** Text-to-speech through the browser's built-in voices (real audio, no server). */
export function speak(text: string, lang: CurriculumLang, rate = 0.9) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const clean = speakableText(text);
  if (!clean) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = SPEECH_LANG[lang];
  u.rate = rate;
  const voice = window.speechSynthesis
    .getVoices()
    .find(v => v.lang.replace('_', '-').toLowerCase().startsWith(SPEECH_LANG[lang].slice(0, 2)));
  try {
    if (voice) u.voice = voice;
  } catch {
    /* some browsers reject the voice object — the lang setting still applies */
  }
  window.speechSynthesis.speak(u);
  return true;
}

/**
 * Whether this device has a voice for the language. Voices load
 * asynchronously, so this re-checks when the browser reports them.
 * `null` = not known yet.
 */
export function useHasVoice(lang: CurriculumLang): boolean | null {
  const [has, setHas] = useState<boolean | null>(null);
  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setHas(false);
      return;
    }
    const check = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) return;
      setHas(voices.some(v => v.lang.toLowerCase().startsWith(SPEECH_LANG[lang].slice(0, 2))));
    };
    check();
    window.speechSynthesis.addEventListener('voiceschanged', check);
    const t = window.setTimeout(() => setHas(h => (h === null ? false : h)), 2500);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', check);
      window.clearTimeout(t);
    };
  }, [lang]);
  return has;
}

/* ───────────── Speech-to-text (Web Speech API) ───────────── */

type RecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

function getRecognition(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return (w.SpeechRecognition || w.webkitSpeechRecognition || null) as RecognitionCtor | null;
}

/**
 * Microphone dictation. Only turns speech into text — it does NOT grade
 * pronunciation. Supported in Chrome / Edge / Safari; `supported` is false elsewhere.
 */
export function useDictation(lang: CurriculumLang, onFinal: (text: string) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<InstanceType<RecognitionCtor> | null>(null);
  const finalRef = useRef(onFinal);
  finalRef.current = onFinal;

  useEffect(() => {
    setSupported(!!getRecognition());
    return () => recRef.current?.abort();
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognition();
    if (!Ctor) return;
    recRef.current?.abort();
    const rec = new Ctor();
    rec.lang = SPEECH_LANG[lang];
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    let finalText = '';
    rec.onresult = (e: any) => {
      let interimText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interimText += r[0].transcript;
      }
      setInterim(interimText);
    };
    rec.onerror = (e: any) => {
      const code = e?.error as string;
      setError(
        code === 'not-allowed' || code === 'service-not-allowed'
          ? 'Микрофоны зөвшөөрөл олгогдоогүй байна.'
          : code === 'no-speech'
            ? 'Дуу сонсогдсонгүй. Дахин оролдоно уу.'
            : code === 'network'
              ? 'Яриа таних үйлчилгээнд холбогдож чадсангүй (интернэт шаардлагатай).'
              : 'Яриа танихад алдаа гарлаа.'
      );
    };
    rec.onend = () => {
      setListening(false);
      setInterim('');
      if (finalText.trim()) finalRef.current(finalText.trim());
    };
    setError(null);
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [lang]);

  const stop = useCallback(() => recRef.current?.stop(), []);

  return { supported, listening, interim, error, start, stop };
}
