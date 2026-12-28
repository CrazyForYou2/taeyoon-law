'use client';

import { useEffect, useRef, useState } from 'react';
import type { PostCategoryKey, PostDetailView, PostPageView, PostView } from '@/types/site';
import { useLang } from '@/lib/i18n';
import { Link, useRouter } from '@/lib/router';
import { CATEGORY, cn, formatDate } from '@/lib/utils';
import { ButtonLink, CategoryTag, DemoNote, Empty, PageHeader, PageTools, Pagination, PostCard, Tabs } from '@/components/ui';
import { Portrait } from '@/components/visuals/Portrait';

type CategoryFilter = PostCategoryKey | 'ALL';

export function InsightList({ data }: { data: PostPageView }) {
  const { t, lang } = useLang();
  const { query, navigate } = useRouter();

  const category = (query.get('category') as CategoryFilter | null) ?? 'ALL';
  const q = query.get('q') ?? '';
  const sort = query.get('sort') === 'asc' ? 'asc' : 'desc';

  // 입력칸은 바로 반응하고, 서버 조회는 입력이 잠시 멈춘 뒤에 합니다.
  const [text, setText] = useState(q);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => setText(q), [q]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(query);
    if (!('page' in patch)) next.delete('page');
    Object.entries(patch).forEach(([k, v]) => (v && v !== 'ALL' ? next.set(k, v) : next.delete(k)));
    const search = next.toString();
    navigate(`/insights${search ? `?${search}` : ''}`, { replace: true });
  };

  return (
    <>
      <PageHeader title={t('태윤 소식', 'Insights')} lead={t('승소 사례와 법인 소식, 언론 기고와 정기 소식지를 모았습니다.', 'Case results, firm news, press columns and our newsletter.')} />
      <div className="wrap pb-24">
        <div className="mb-9 flex flex-col gap-4 border-y border-line-200 py-5 lg:flex-row lg:items-center lg:justify-between">
          <Tabs<CategoryFilter>
            label={t('분류', 'Category')}
            value={category}
            onChange={(v) => update({ category: v })}
            items={[{ value: 'ALL', label: t('전체', 'All') }, ...(Object.keys(CATEGORY) as PostCategoryKey[]).map((c) => ({ value: c, label: CATEGORY[c][lang] }))]}
          />
          <div className="flex gap-2">
            <input className="field lg:w-[240px]" type="search" value={text} onChange={(e) => {
              const next = e.target.value;
              setText(next);
              window.clearTimeout(timer.current);
              timer.current = window.setTimeout(() => update({ q: next.trim() }), 300);
            }} placeholder={t('제목, 내용 검색', 'Search insights')} aria-label={t('소식 검색', 'Search insights')} />
            <select className="field !w-auto shrink-0" value={sort} onChange={(e) => update({ sort: e.target.value === 'asc' ? 'asc' : '' })} aria-label={t('정렬', 'Sort')}>
              <option value="desc">{t('최신순', 'Newest')}</option>
              <option value="asc">{t('과거순', 'Oldest')}</option>
            </select>
          </div>
        </div>
        <p className="mb-5 text-[15px] text-ink-600" role="status">{t(`${data.total}건`, `${data.total} ${data.total === 1 ? 'item' : 'items'}`)}</p>
        {data.total === 0 ? (
          <Empty title={t('조건에 맞는 소식이 없습니다', 'Nothing matches your search')} hint={t('분류를 전체로 바꾸거나 더 짧은 단어로 찾아보세요.', 'Switch to All, or try a shorter word.')} />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{data.items.map((post) => <PostCard key={post.id} post={post} />)}</div>
        )}
        <Pagination
          page={data.page}
          pageCount={data.pageCount}
          onChange={(n) => {
            update({ page: n === 1 ? '' : String(n) });
            window.scrollTo({ top: 0 });
          }}
        />
      </div>
    </>
  );
}

interface InsightDetailProps {
  post: PostDetailView;
  prev: PostView | null;
  next: PostView | null;
}

export function InsightDetail({ post, prev, next }: InsightDetailProps) {
  const { t, f } = useLang();

  return (
    <article className="pb-24">
      <header className="wrap border-b border-line-200 pb-10 pt-12 md:pt-20">
        <div className="flex items-start justify-between gap-6">
          <CategoryTag category={post.category} />
          <PageTools />
        </div>
        <h1 className="mt-4 max-w-[25em] text-[29px] font-bold leading-[1.4] tracking-[-0.025em] text-navy-900 md:text-[44px] md:leading-[1.32]">{f(post, 'title')}</h1>
        <time dateTime={post.publishedAt} className="num mt-6 block text-ink-600">{formatDate(post.publishedAt)}</time>
      </header>

      <div className="wrap grid gap-14 pt-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-20">
        <div className="max-w-[42em]">
          <p className="mb-10 text-[20px] font-semibold leading-[1.7] tracking-[-0.015em] text-navy-900">{f(post, 'excerpt')}</p>
          {f(post, 'body').split('\n\n').map((text) =>
            text.startsWith('## ') ? (
              <h2 key={text} className="mb-3 mt-11 text-[23px] font-bold leading-snug tracking-[-0.02em] text-navy-900 first:mt-0">{text.slice(3)}</h2>
            ) : (
              <p key={text} className="mb-5 text-[17px] leading-[1.9]">{text}</p>
            ),
          )}
          <DemoNote className="mt-12 border-t border-line-200 pt-5" />
        </div>

        <aside className="space-y-10">
          {post.practices.length > 0 && (
            <section>
              <h2 className="mb-3 text-[17px] font-bold text-navy-900">{t('관련 분야', 'Related practice')}</h2>
              <div className="flex flex-wrap gap-2">
                {post.practices.map((p) => (
                  <Link key={p.id} to={`/practice/${p.slug}`} className="inline-flex min-h-11 items-center bg-teal-100 px-4 font-semibold text-teal-700 transition-colors hover:bg-teal-700 hover:text-white">{f(p, 'title')}</Link>
                ))}
              </div>
            </section>
          )}
          <section>
            <h2 className="mb-1 text-[17px] font-bold text-navy-900">{t('담당 구성원', 'People')}</h2>
            <ul>
              {post.members.map((p) => (
                <li key={p.id} className="border-b border-line-200">
                  <Link to={`/professionals/${p.slug}`} className="group flex items-center gap-4 py-3">
                    <Portrait src={p.photoUrl} name="" className="w-14 shrink-0" />
                    <span>
                      <span className="block font-bold leading-snug text-navy-900 group-hover:text-teal-700">{f(p, 'name')}</span>
                      <span className="text-[14px] text-ink-600">{f(p, 'position')}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <ButtonLink to={`/contact${post.practices[0] ? `?practice=${post.practices[0].slug}` : ''}`} variant="burgundy" arrow className="no-print w-full">{t('비슷한 사안 상담하기', 'Discuss a similar matter')}</ButtonLink>
        </aside>
      </div>

      <nav aria-label={t('이전, 다음 글', 'Previous and next')} className="no-print wrap mt-20">
        <div className="border-t-2 border-navy-800">
          <Neighbor label={t('다음 글', 'Next')} post={next} />
          <Neighbor label={t('이전 글', 'Previous')} post={prev} />
        </div>
        <div className="mt-10 text-center"><ButtonLink to="/insights">{t('목록으로', 'Back to insights')}</ButtonLink></div>
      </nav>
    </article>
  );
}

function Neighbor({ label, post }: { label: string; post: PostView | null }) {
  const { t, f } = useLang();
  const cls = 'grid grid-cols-[80px_minmax(0,1fr)] gap-4 border-b border-line-200 py-5';
  if (!post) return <p className={cn(cls, 'text-ink-600')}><span>{label}</span><span>{t('글이 없습니다', 'None')}</span></p>;
  return (
    <Link to={`/insights/${post.slug}`} className={cn(cls, 'transition-colors hover:text-teal-700')}>
      <span className="text-ink-600">{label}</span>
      <span className="font-semibold">{f(post, 'title')}</span>
    </Link>
  );
}
