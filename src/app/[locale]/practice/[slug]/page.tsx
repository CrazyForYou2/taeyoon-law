import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { SlugParams } from '@/lib/metadata';
import { getMembers, getPractice, getPractices, getRelatedPosts } from '@/lib/queries';
import { PracticeDetail } from '@/views/Practice';

export async function generateMetadata({ params }: SlugParams): Promise<Metadata> {
  const { locale, slug } = await params;
  const practice = await getPractice(slug);
  if (!practice) return {};
  const en = locale === 'en';
  return { title: (en && practice.titleEn) || practice.titleKo, description: (en && practice.summaryEn) || practice.summaryKo };
}

export default async function Page({ params }: SlugParams) {
  const { slug } = await params;
  const practice = await getPractice(slug);
  if (!practice) notFound();
  const [all, cases, members] = await Promise.all([
    getPractices(),
    getRelatedPosts({ category: 'CASE', practiceId: practice.id }),
    getMembers(),
  ]);
  const people = members.filter((m) => m.practices.some((p) => p.id === practice.id));
  return <PracticeDetail key={practice.id} practice={practice} all={all} cases={cases} people={people} />;
}
