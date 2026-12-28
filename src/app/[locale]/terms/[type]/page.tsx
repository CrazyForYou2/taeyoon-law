import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Terms, type TermsType } from '@/views/Terms';

type Props = { params: Promise<{ locale: string; type: string }> };
const TYPES: TermsType[] = ['legal', 'disclaimer', 'privacy'];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, type } = await params;
  const key = TYPES.find((item) => item === type);
  if (!key) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  return { title: t(key) };
}

export default async function Page({ params }: Props) {
  const { type } = await params;
  const key = TYPES.find((item) => item === type);
  if (!key) notFound();
  return <Terms type={key} />;
}
