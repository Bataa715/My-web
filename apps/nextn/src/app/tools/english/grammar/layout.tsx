import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Англи хэлний дүрэм',
  description: 'Англи хэлний дүрмийн хичээлүүд — анхан ба дунд шат.',
};

export default function GrammarLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
