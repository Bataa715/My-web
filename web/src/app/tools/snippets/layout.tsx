import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Snippet',
  description: 'Дахин ашиглах кодын хэсгүүд.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
