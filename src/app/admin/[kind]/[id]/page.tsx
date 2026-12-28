import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { isCmsKind } from '@/lib/cms';
import { getCmsRecord } from '@/lib/cms-queries';
import { CmsForm } from '@/views/AdminCms';

export default async function Page({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const admin = await requireAdmin();
  const { kind, id } = await params;
  if (!isCmsKind(kind)) notFound();
  const record = await getCmsRecord(kind, id);
  if (!record) notFound();
  return <CmsForm key={`${kind}/${id}`} admin={admin} kind={kind} record={record} />;
}
