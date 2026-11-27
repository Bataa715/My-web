import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Зорилго',
  description: 'Амьдралын чиглэл, зорилго, алхмууд ба явц.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
