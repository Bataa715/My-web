import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Өдрийн тэмдэглэл',
  description: 'Өдөр бүрийн сэтгэл санаа, бодол, амжилт, сургамж.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
