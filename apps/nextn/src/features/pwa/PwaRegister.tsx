'use client';

import { useEffect } from 'react';
import { initPwa } from './usePwa';

/** Mount once in the root layout. Renders nothing. */
export default function PwaRegister() {
  useEffect(() => {
    initPwa();
  }, []);
  return null;
}
