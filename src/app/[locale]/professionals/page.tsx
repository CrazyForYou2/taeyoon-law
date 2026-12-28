import { pageTitle } from '@/lib/metadata';
import { getMembers, getPractices } from '@/lib/queries';
import { ProfessionalList } from '@/views/Professionals';

export const generateMetadata = pageTitle('professionals');

export default async function Page() {
  const [members, practices] = await Promise.all([getMembers(), getPractices()]);
  return <ProfessionalList members={members} practices={practices} />;
}
