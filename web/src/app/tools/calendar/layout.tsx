import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Календарь',
  description: 'Үйл явдал, давтагдах хуваарь, даалгавар ба зорилгын хугацаа.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
