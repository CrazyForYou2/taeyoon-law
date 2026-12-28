import { pageTitle } from '@/lib/metadata';
import { getJobs } from '@/lib/queries';
import { Careers } from '@/views/Careers';

export const generateMetadata = pageTitle('careers');

export default async function Page() {
  const jobs = await getJobs();
  return <Careers jobs={jobs} />;
}
