import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Япон хэл — түвшин тогтоох тест',
  description: 'Үгсийн сан, дүрэм, уншлагаар одоогийн түвшнээ тогтоож, хаанаас эхлэхээ мэд.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
