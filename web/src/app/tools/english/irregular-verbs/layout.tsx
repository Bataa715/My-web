import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Дүрмийн бус үйл үг',
  description: 'Англи хэлний дүрмийн бус үйл үгсийг цээжлэх.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
