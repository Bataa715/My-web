import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Дэлхийн цаг',
  description: 'Цагийн бүсүүд, цаг хөрвүүлэх.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
