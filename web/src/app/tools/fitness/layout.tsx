import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Фитнесс',
  description: 'Дасгал, ахицаа бүртгэх.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
