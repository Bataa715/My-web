import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Full-Stack сургалт',
  description: 'HTML, CSS, JavaScript, React, Python зэргийг алхам алхмаар сурах.',
};

// Nunito is self-hosted via @font-face in features/fullstack/styles.css
export default function FullStackLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
