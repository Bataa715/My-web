import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Жишиг шалгалт · Япон хэл', description: 'Хугацаатай, хэсэгчилсэн жишиг шалгалт ба хариултын тайлбар.' };

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
