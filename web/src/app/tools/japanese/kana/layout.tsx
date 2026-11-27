import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Хирагана · Катакана',
  description: 'Хирагана, катакана үсгийг сурах, тест өгөх.',
};

export default function KanaLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
