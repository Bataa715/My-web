import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Япон хэл — AI багш',
  description: 'Алдаа засах, ярианы дадлага, хувийн дасгал — тайлбар Монголоор.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
