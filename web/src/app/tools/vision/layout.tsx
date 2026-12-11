import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Хосын Vision Board 2026',
  description: 'Хоёулаа 2026 оны vision board-оо 6 алхмаар хамтдаа бүтээж, өдөр тутмын үйлдэлтэй холбох.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
