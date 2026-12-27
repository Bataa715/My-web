import type { Metadata } from 'next';
import ContactPage from '@/features/site/ContactPage';

export const metadata: Metadata = {
  title: 'Холбоо барих',
  description: 'Захидал бичих, хамтран ажиллах санал илгээх.',
};

export default function Page() {
  return <ContactPage />;
}
