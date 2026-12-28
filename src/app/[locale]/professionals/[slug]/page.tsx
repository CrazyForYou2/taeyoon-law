import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { SlugParams } from '@/lib/metadata';
import { getMember, getRelatedPosts } from '@/lib/queries';
import { ProfessionalDetail } from '@/views/Professionals';

export async function generateMetadata({ params }: SlugParams): Promise<Metadata> {
  const { locale, slug } = await params;
  const member = await getMember(slug);
  if (!member) return {};
  const en = locale === 'en';
  return { title: (en && member.nameEn) || member.nameKo, description: (en && member.bioEn) || member.bioKo };
}

export default async function Page({ params }: SlugParams) {
  const { slug } = await params;
  const person = await getMember(slug);
  if (!person) notFound();
  const posts = await getRelatedPosts({ memberId: person.id });
  return <ProfessionalDetail key={person.id} person={person} posts={posts} />;
}
