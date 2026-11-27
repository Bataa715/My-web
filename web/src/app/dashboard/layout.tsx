import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Хянах самбар',
  description: 'Өнөөдрийн даалгавар, зуршил, суралцалт, санхүү, фитнесс — нэг дор.',
  robots: { index: false },
};

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
