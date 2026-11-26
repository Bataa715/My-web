import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'MyLingo',
  description: 'Англи хэлний үг, дүрмийг тоглоомоор сурах.',
};

export default function MyLingoLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
