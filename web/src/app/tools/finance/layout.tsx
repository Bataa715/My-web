import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Санхүү',
  description: 'Орлого, зарлагаа бүртгэж, хянах.',
};

export default function FinanceLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
