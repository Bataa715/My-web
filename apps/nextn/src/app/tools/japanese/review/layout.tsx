import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Япон хэл — давталт',
  description: 'Өдөр тутмын үгийн давталт (spaced repetition).',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
