'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'pw_intro_seen_v2';
const ROWS = 6;

/**
 * First visit of a session: the screen is covered in the accent colour, which
 * then slides away row by row (a stepped edge), revealing the page.
 */
const IntroOverlay = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* ignore (private mode) */
    }
    setShow(true);
    const t = setTimeout(() => setShow(false), 1900);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div key="intro" className="pointer-events-none fixed inset-0 z-[101]" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          <motion.div className="absolute inset-0 bg-paper" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.6, delay: 1.15 }} />
          {Array.from({ length: ROWS }, (_, i) => (
            <motion.div
              key={i}
              className="absolute left-0 w-full bg-brand"
              style={{ top: `${(i * 100) / ROWS}%`, height: `${100 / ROWS + 0.2}%` }}
              initial={{ x: '0%' }}
              animate={{ x: '-101%' }}
              transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1], delay: 0.3 + (ROWS - 1 - i) * 0.09 }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntroOverlay;
