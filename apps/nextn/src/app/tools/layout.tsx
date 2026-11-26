import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Хэрэгслүүд',
  description: 'Англи, япон хэл, программчлал, санхүү, фитнесс болон бүтээмжийн хэрэгслүүд.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
