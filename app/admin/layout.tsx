import { redirect } from 'next/navigation';
import { deleteSession } from '@/lib/auth';
import { getUnreadVisitRequestCount } from '@/lib/db/queries';
import { AdminHeader } from './AdminHeader';

async function logoutAction() {
  'use server';
  await deleteSession();
  redirect('/admin/login');
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const unreadCount = await getUnreadVisitRequestCount();

  return (
    <div className="min-h-screen bg-blanc-casse dark:bg-nuit">
      <AdminHeader logoutAction={logoutAction} unreadCount={unreadCount} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
