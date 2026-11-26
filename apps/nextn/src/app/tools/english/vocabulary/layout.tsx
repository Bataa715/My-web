import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Англи үгсийн сан',
  description: 'Англи үгсийг флаш карт, тест, тоглоомоор цээжлэх.',
};

export default function VocabularyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
