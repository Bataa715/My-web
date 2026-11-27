import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Bookmark',
  description: 'Хэрэгтэй холбоосоо тайлбар, шошготой нь хадгалах.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
