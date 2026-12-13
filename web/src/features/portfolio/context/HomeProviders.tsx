'use client';

import { ReactNode } from 'react';
import { EducationProvider } from '@/features/portfolio/context/EducationContext';
import { ExperienceProvider } from '@/features/portfolio/context/ExperienceContext';
import { HobbyProvider } from '@/features/portfolio/context/HobbyContext';

/**
 * Data contexts for the «Миний тухай» page (education, experience, hobbies).
 * Mounted only there, so other routes don't pay for those subscriptions.
 */
export default function HomeProviders({ children }: { children: ReactNode }) {
  return (
    <EducationProvider>
      <ExperienceProvider>
        <HobbyProvider>{children}</HobbyProvider>
      </ExperienceProvider>
    </EducationProvider>
  );
}
