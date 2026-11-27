import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Шийдвэр гаргагч',
  description: 'Жинтэй сонголтын хүрд.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
