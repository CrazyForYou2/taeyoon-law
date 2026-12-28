import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { SlugParams } from '@/lib/metadata';
import { getNeighbors, getPost } from '@/lib/queries';
import { InsightDetail } from '@/views/Insights';

export async function generateMetadata({ params }: SlugParams): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const en = locale === 'en';
  return { title: (en && post.titleEn) || post.titleKo, description: (en && post.excerptEn) || post.excerptKo };
}

export default async function Page({ params }: SlugParams) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const { prev, next } = await getNeighbors(post.publishedAt);
  return <InsightDetail key={post.id} post={post} prev={prev} next={next} />;
}
