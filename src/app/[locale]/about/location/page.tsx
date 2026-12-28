import { first, pageTitle, type SearchParams } from '@/lib/metadata';
import { LocationPage } from '@/views/About';

export const generateMetadata = pageTitle('location');

export default async function Page({ searchParams }: SearchParams) {
  const { print } = await searchParams;
  return <LocationPage printMode={first(print) === '1'} />;
}
