import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Англи хэл',
  description: 'Англи хэлний дүрэм, үгсийн сан, дасгал.',
};

export default function EnglishLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
