import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Зуршил',
  description: 'Өдөр тутмын зуршил, streak, жилийн heatmap.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
