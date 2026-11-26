import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Япон хэлний дүрэм',
  description: 'Япон хэлний дүрмийн хичээлүүд.',
};

export default function GrammarLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
