import { first, pageTitle, type SearchParams } from '@/lib/metadata';
import { searchAll } from '@/lib/queries';
import { SearchPage } from '@/views/SearchPage';

export const generateMetadata = pageTitle('search');

export default async function Page({ searchParams }: SearchParams) {
  const q = first((await searchParams).q).slice(0, 60);
  return <SearchPage q={q} data={await searchAll(q)} />;
}
