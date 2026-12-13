import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI компани',
  description: 'Өөрийн AI агентуудаар ажилладаг компани: менежер ба ажилтан 3D оффист бодитоор ажиллана.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
