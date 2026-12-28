import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { isCmsKind } from '@/lib/cms';
import { getCmsList } from '@/lib/cms-queries';
import { CmsList } from '@/views/AdminCms';

export default async function Page({ params }: { params: Promise<{ kind: string }> }) {
  const admin = await requireAdmin();
  const { kind } = await params;
  if (!isCmsKind(kind)) notFound();
  return <CmsList key={kind} admin={admin} kind={kind} rows={await getCmsList(kind)} />;
}
