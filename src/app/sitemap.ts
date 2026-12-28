import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const STATIC_PATHS = [
  '',
  '/practice',
  '/professionals',
  '/insights',
  '/about',
  '/about/location',
  '/careers',
  '/contact',
  '/terms/legal',
  '/terms/disclaimer',
  '/terms/privacy',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

  const localized = (path: string, lastModified?: Date): MetadataRoute.Sitemap => {
    const ko = `${base}/ko${path}`;
    const en = `${base}/en${path}`;
    const alternates = { languages: { ko, en } };
    return [
      { url: ko, lastModified, alternates },
      { url: en, lastModified, alternates },
    ];
  };

  const entries: MetadataRoute.Sitemap = STATIC_PATHS.flatMap((path) => localized(path));

  try {
    const [practices, members, posts] = await Promise.all([
      prisma.practiceArea.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } }),
      prisma.member.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } }),
      prisma.post.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } }),
    ]);

    for (const p of practices) entries.push(...localized(`/practice/${p.slug}`, p.updatedAt));
    for (const m of members) entries.push(...localized(`/professionals/${m.slug}`, m.updatedAt));
    for (const post of posts) entries.push(...localized(`/insights/${post.slug}`, post.updatedAt));
  } catch (err) {
    console.error('[sitemap] DB query failed, returning static routes only:', err);
  }

  return entries;
}
