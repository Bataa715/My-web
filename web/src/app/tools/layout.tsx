import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Хэрэгслүүд',
  description: 'Англи, япон хэл, программчлал, кибер аюулгүй байдал, бүтээлч болон өдөр тутмын хэрэгслүүд.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
