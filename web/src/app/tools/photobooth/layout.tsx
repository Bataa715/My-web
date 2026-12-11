import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Хосын Photobooth',
  description: 'Утасны камераар хоёулаа нэг туузанд — хол байсан ч хагасаа нэмээд бүтэн тууз болгоно.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
