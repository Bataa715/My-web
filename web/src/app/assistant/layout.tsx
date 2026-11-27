import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'MyWord AI',
  robots: { index: false },
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
