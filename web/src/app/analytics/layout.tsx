import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Analytics',
  description: 'Өдөр, 7 хоног, сар, жилийн хувийн хөгжлийн тайлан.',
  robots: { index: false },
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
