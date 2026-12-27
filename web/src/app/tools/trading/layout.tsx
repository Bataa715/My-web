import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Трейдинг',
  description: 'Трейдингийн хичээл, MT5 demo дадлага, позицын тооцоолуур, журнал.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
