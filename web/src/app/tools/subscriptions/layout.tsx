import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Subscription',
  description: 'Сар, жилийн төлбөрт үйлчилгээ, сунгалтын өдөр.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
