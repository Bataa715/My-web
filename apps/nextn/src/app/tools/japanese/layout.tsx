import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Япон хэл',
  description: 'Япон хэлний кана, дүрэм, үгсийн сан.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
