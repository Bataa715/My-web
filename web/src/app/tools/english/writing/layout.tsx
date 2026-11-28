import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Бичих дасгал · Англи хэл', description: 'Түвшний даалгавраар бичиж, AI-аар шалгуураар үнэлүүлэх.' };

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
