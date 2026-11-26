import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Япон хэл — ханз (漢字)',
  description: 'JLPT N5, N4 ханзны утга, уншлага, жишээ, давталт.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
