import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Шивэлт',
  description: 'Англи өгүүлбэрээр хурдан, зөв шивж сурах дасгал.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
