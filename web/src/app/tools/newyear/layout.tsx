import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Шинэ жилийн гацуур',
  description: 'Усалж амьд байлгадаг гацуур: чимэглэл, хүслийн цаас, гэрэл, 2027 хүртэлх тоолуур ба салют.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
