'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { SearchView } from '@/types/site';
import { useLang } from '@/lib/i18n';
import { Link, useRouter } from '@/lib/router';
import { buttonClass, Empty, PageHeader, PostRow, ProfessionalCard, SectionTitle, Tabs } from '@/components/ui';

type Tab = 'ALL' | 'PRACTICE' | 'PEOPLE' | 'POST';

export function SearchPage({ q, data }: { q: string; data: SearchView }) {
  const { t, f } = useLang();
  const { navigate } = useRouter();
  const [text, setText] = useState(q);
  const [tab, setTab] = useState<Tab>('ALL');
  useEffect(() => setText(q), [q]);

  const counts = { PRACTICE: data.practices.length, PEOPLE: data.members.length, POST: data.posts.length };
  const total = counts.PRACTICE + counts.PEOPLE + counts.POST;
  const show = (key: Exclude<Tab, 'ALL'>) => (tab === 'ALL' || tab === key) && counts[key] > 0;
  const visible = tab === 'ALL' ? total : counts[tab];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(text.trim())}`, { replace: true });
  };

  return (
    <>
      <PageHeader title={t('통합 검색', 'Search')} lead={q ? t(`“${q}” 검색 결과 ${total}건`, `${total} results for “${q}”`) : t('분야, 구성원, 소식을 한 번에 찾습니다.', 'Find practices, people and insights in one place.')} />
      <div className="wrap pb-24">
        <form onSubmit={submit} role="search" className="flex gap-2">
          <input className="field" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('검색어를 입력하세요', 'Enter a search term')} aria-label={t('검색어', 'Search term')} />
          <button type="submit" className={buttonClass('solid')}>{t('검색', 'Search')}</button>
        </form>
        <div className="mb-10 mt-5">
          <Tabs<Tab>
            label={t('결과 종류', 'Result type')}
            value={tab}
            onChange={setTab}
            items={[
              { value: 'ALL', label: `${t('전체', 'All')} ${total}` },
              { value: 'PRACTICE', label: `${t('분야', 'Practices')} ${counts.PRACTICE}` },
              { value: 'PEOPLE', label: `${t('구성원', 'People')} ${counts.PEOPLE}` },
              { value: 'POST', label: `${t('소식', 'Insights')} ${counts.POST}` },
            ]}
          />
        </div>
        {visible === 0 && (
          <Empty title={q ? t('일치하는 결과가 없습니다', 'No matches') : t('검색어를 입력해 주세요', 'Enter a search term')} hint={t('하도급, 과징금, 입찰처럼 짧은 단어로 찾아보세요.', 'Try a short word such as subcontract, surcharge or tender.')} />
        )}
        <div className="space-y-16">
          {show('PRACTICE') && (
            <Group title={t('분야', 'Practices')}>
              <div className="border-t-2 border-navy-800">
                {data.practices.map((p) => (
                  <Link key={p.id} to={`/practice/${p.slug}`} className="block border-b border-line-200 py-5 hover:text-teal-700">
                    <span className="text-[20px] font-bold">{f(p, 'title')}</span>
                    <span className="mt-1 block text-[15px] text-ink-600">{f(p, 'subItems').map((s) => s.title).join(', ')}</span>
                  </Link>
                ))}
              </div>
            </Group>
          )}
          {show('PEOPLE') && (
            <Group title={t('구성원', 'People')}>
              <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-5">{data.members.map((p) => <ProfessionalCard key={p.id} person={p} />)}</div>
            </Group>
          )}
          {show('POST') && (
            <Group title={t('소식', 'Insights')}>
              <div className="border-t-2 border-navy-800">{data.posts.map((p) => <PostRow key={p.id} post={p} />)}</div>
            </Group>
          )}
        </div>
      </div>
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <SectionTitle>{title}</SectionTitle>
      <div className="mt-5">{children}</div>
    </section>
  );
}
