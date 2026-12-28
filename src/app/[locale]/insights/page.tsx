import { first, pageTitle, type SearchParams } from '@/lib/metadata';
import { getPostPage } from '@/lib/queries';
import type { PostCategoryKey } from '@/types/site';
import { InsightList } from '@/views/Insights';

const CATEGORIES: PostCategoryKey[] = ['CASE', 'NEWS', 'PRESS', 'NEWSLETTER'];

export const generateMetadata = pageTitle('insights');

export default async function Page({ searchParams }: SearchParams) {
  const query = await searchParams;
  const data = await getPostPage({
    category: CATEGORIES.find((c) => c === first(query.category)),
    q: first(query.q).slice(0, 60),
    sort: first(query.sort) === 'asc' ? 'asc' : 'desc',
    page: Math.trunc(Number(first(query.page))) || 1,
    pageSize: 9,
  });
  return <InsightList data={data} />;
}
