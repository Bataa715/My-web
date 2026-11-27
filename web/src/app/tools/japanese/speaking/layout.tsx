import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Япон хэл — дуудлага',
  description: 'Чангаар уншиж дуудлагаа үнэлүүлэх.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
