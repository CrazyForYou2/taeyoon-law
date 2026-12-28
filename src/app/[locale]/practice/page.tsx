import { pageTitle } from '@/lib/metadata';
import { getPractices } from '@/lib/queries';
import { PracticeList } from '@/views/Practice';

export const generateMetadata = pageTitle('practice');

export default async function Page() {
  const practices = await getPractices();
  return <PracticeList practices={practices} />;
}
