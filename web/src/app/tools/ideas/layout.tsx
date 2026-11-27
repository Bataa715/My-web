import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Санааны сан',
  description: 'Санаагаа хурдан бичиж, даалгавар эсвэл тэмдэглэл болгох.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
