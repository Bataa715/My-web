import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Кибер аюулгүй байдал',
  description: 'Кибер аюулгүй байдлын хичээл, тест, дасгалууд.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
