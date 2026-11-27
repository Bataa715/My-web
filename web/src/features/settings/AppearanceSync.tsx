'use client';

import { useCloudMirror } from '@/hooks/use-cloud-mirror';
import { useTheme } from '@/providers/ThemeProvider';
import { useLanguage } from '@/providers/I18nContext';
import { sanitizeAppearance } from '@/lib/appearance';

/** Keeps appearance and language choices in the account, so every device opens the same way. */
export default function AppearanceSync() {
  const { appearance, setAppearance } = useTheme();
  const { language, setLanguage } = useLanguage();

  useCloudMirror({
    key: 'appearance',
    value: appearance,
    apply: v => setAppearance(sanitizeAppearance(v)),
    score: () => 0,
  });
  useCloudMirror({
    key: 'language',
    value: language,
    apply: v => typeof v === 'string' && setLanguage(v),
    score: () => 0,
  });
  return null;
}
