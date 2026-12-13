import { redirect } from 'next/navigation';

/** Analytics now lives on the dashboard. */
export default function Page() {
  redirect('/dashboard#report');
}
