'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { PostView } from '@/types/site';
import { useLang } from '@/lib/i18n';
import { Link } from '@/lib/router';
import { formatDate } from '@/lib/utils';
import { CategoryTag } from '../ui';
import { Skyline } from '../visuals/Skyline';

export function News({ posts }: { posts: PostView[] }) {
  const { t, f } = useLang();
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(update, [posts]);

  const slide = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector('li');
    if (!el || !card) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * (card.clientWidth + 16), behavior: reduce ? 'auto' : 'smooth' });
  };

  const arrow = 'flex h-[52px] w-[52px] items-center justify-center border border-white/40 text-white transition-colors enabled:hover:bg-white enabled:hover:text-navy-950 disabled:opacity-35';

  return (
    <section id="news" className="on-dark relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-navy-950 py-24 text-white" style={{ scrollMarginTop: 0 }}>
      <div className="absolute inset-0" aria-hidden="true">
        <Skyline />
        <div className="absolute inset-0 bg-teal-700 opacity-45 mix-blend-color" />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950 via-navy-950/45 to-navy-950/90" />
      </div>

      <div className="relative pl-5 md:pl-10 xl:pl-[176px]">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pr-5 md:pr-10">
          <h2 className="font-latin text-[38px] font-bold leading-tight tracking-[-0.03em] md:text-[56px]">TAEYOON News</h2>
          <Link to="/insights" className="inline-flex min-h-11 items-center gap-2 border-b border-white/50 font-semibold transition-colors hover:border-teal-300 hover:text-teal-300">
            {t('태윤 소식 바로가기', 'Go to all insights')} <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        <ul
          ref={track}
          onScroll={update}
          tabIndex={0}
          aria-label={t('최신 소식', 'Latest insights')}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault();
              slide(e.key === 'ArrowRight' ? 1 : -1);
            }
          }}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pr-5 md:pr-10"
        >
          {posts.map((post) => (
            <li key={post.id} className="w-[80vw] shrink-0 snap-start sm:w-[calc((100%-32px)/2.4)] lg:w-[calc((100%-48px)/3.5)]">
              <Link to={`/insights/${post.slug}`} className="glass flex h-full min-h-[300px] flex-col p-6 transition-colors duration-300 hover:bg-navy-900/80 md:p-7">
                <CategoryTag category={post.category} dark />
                <h3 className="clamp-2 mt-5 text-[20px] font-bold leading-[1.5] tracking-[-0.02em]">{f(post, 'title')}</h3>
                <p className="clamp-2 mt-3 text-[15px] leading-[1.7] text-white/80">{f(post, 'excerpt')}</p>
                <time dateTime={post.publishedAt} className="num mt-auto pt-8 text-[15px] text-white/75">{formatDate(post.publishedAt)}</time>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex gap-2">
          <button type="button" className={arrow} disabled={edge.start} onClick={() => slide(-1)} aria-label={t('이전 소식', 'Previous')}>
            <ArrowLeft size={20} strokeWidth={1.75} />
          </button>
          <button type="button" className={arrow} disabled={edge.end} onClick={() => slide(1)} aria-label={t('다음 소식', 'Next')}>
            <ArrowRight size={20} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </section>
  );
}
