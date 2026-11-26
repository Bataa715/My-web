import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Япон үгсийн сан',
  description: 'Япон үгсийг флаш карт, тестээр цээжлэх.',
};

export default function VocabularyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
