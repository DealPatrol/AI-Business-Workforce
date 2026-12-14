import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import EnrollmentForm from './form';

export const dynamic = 'force-dynamic';
export default async function Page() {
  const db = await createClient();
  const { data } = await db.auth.getUser();
  if (!data.user) redirect('/login?next=%2Fdashboard%2Faerial-leads%2Fenrollment');
  return <main style={{ maxWidth: 580, margin: '3rem auto', padding: '0 1rem' }}>
    <h1>Submit your US service address</h1>
    <p>This saves a pending enrollment. It does not start a scan, activate service, or charge you. Service depends on verified payment and approved coverage.</p>
    <EnrollmentForm />
  </main>;
}
