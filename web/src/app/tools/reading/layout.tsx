import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ном унших',
  description: 'Номын сан, уншсан хуудас, тэмдэглэл, ишлэл.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
