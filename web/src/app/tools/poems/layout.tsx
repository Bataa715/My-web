import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Шүлгийн дэвтэр',
  description: 'Өөрийн шүлгүүдээ бичиж, хадгалж, уншдаг дэвтэр.',
};

export default function PoemsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
