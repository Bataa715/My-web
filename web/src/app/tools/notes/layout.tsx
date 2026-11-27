import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Тэмдэглэл',
  description: 'Markdown тэмдэглэл, шошго, холбоос, мэдлэгийн зураглал.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
