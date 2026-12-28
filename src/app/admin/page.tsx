import { requireAdmin } from '@/lib/admin';
import { getAdminData } from '@/lib/queries';
import { Admin } from '@/views/Admin';

export default async function AdminPage() {
  const admin = await requireAdmin('SUPER_ADMIN');
  const data = await getAdminData();
  return <Admin admin={admin} {...data} />;
}
