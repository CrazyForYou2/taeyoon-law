import { pageTitle } from '@/lib/metadata';
import { getMembers, getPractices } from '@/lib/queries';
import { Contact } from '@/views/Contact';

export const generateMetadata = pageTitle('contact');

export default async function Page() {
  const [practices, members] = await Promise.all([getPractices(), getMembers()]);
  return <Contact practices={practices} members={members} />;
}
