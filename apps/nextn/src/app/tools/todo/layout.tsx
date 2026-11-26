import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Хийх ажлууд',
  description: 'Өдөр тутмын хийх ажлын жагсаалт.',
};

export default function TodoLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
