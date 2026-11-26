import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pomodoro таймер',
  description: 'Анхаарлаа төвлөрүүлэх Pomodoro таймер.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
