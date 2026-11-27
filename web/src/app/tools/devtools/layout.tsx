import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Developer Toolkit',
  description: 'JSON, Base64, URL, Regex, Timestamp, JWT, Hash, UUID хэрэгслүүд.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
