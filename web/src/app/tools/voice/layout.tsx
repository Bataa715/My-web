import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Дуулдаг синтезатор',
  description: 'Үг бичээд эсвэл шинэ жилийн дуу сонгоод хөтөч дээр дуулуулах — найрал хоолой, хөгжим, WAV татах.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
