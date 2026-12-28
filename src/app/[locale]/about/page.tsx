import { pageTitle } from '@/lib/metadata';
import { getMembers } from '@/lib/queries';
import { About } from '@/views/About';

export const generateMetadata = pageTitle('about');

export default async function Page() {
  return <About members={await getMembers()} />;
}
