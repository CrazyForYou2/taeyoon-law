import { Hero } from '@/components/home/Hero';
import { News } from '@/components/home/News';
import { AnchorRail } from '@/components/layout/Floating';
import { Intro } from '@/components/layout/Intro';
import { getHomePosts, getPractices } from '@/lib/queries';

export default async function HomePage() {
  const [practices, posts] = await Promise.all([getPractices(), getHomePosts()]);
  return (
    <>
      <Intro />
      <AnchorRail />
      <Hero practices={practices} />
      <News posts={posts} />
    </>
  );
}
