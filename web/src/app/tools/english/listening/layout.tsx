import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Англи хэл — сонсгол',
  description: 'Сонсоод ойлгох, сонсоод бичих дасгал.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
