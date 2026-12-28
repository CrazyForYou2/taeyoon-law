'use client';

import { Phone, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { MemberView, PostView, PracticeView, RoleTypeKey } from '@/types/site';
import { useLang } from '@/lib/i18n';
import { Link, useRouter } from '@/lib/router';
import { ButtonLink, DemoNote, Empty, PageHeader, PageTools, PostRow, ProfessionalCard, SectionTitle, Tabs } from '@/components/ui';
import { Portrait } from '@/components/visuals/Portrait';

type RoleFilter = RoleTypeKey | 'ALL';

const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, '');

export function ProfessionalList({ members, practices }: { members: MemberView[]; practices: PracticeView[] }) {
  const { t, f } = useLang();
  const { query } = useRouter();

  const read = () => ({
    practice: query.get('practice') ?? '',
    role: (query.get('role') as RoleFilter | null) ?? 'ALL',
    q: query.get('q') ?? '',
  });
  const [filter, setFilter] = useState(read);
  const search = query.toString();
  useEffect(() => setFilter(read()), [search]);

  /* 화면은 바로 바꾸고, 주소에도 담아 공유하거나 뒤로 갔을 때 유지되게 합니다. */
  const update = (patch: Partial<typeof filter>) => {
    const next = { ...filter, ...patch };
    setFilter(next);
    const params = new URLSearchParams();
    if (next.practice) params.set('practice', next.practice);
    if (next.role !== 'ALL') params.set('role', next.role);
    if (next.q) params.set('q', next.q);
    const suffix = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${suffix ? `?${suffix}` : ''}`);
  };

  const people = members
    .filter((m) => !filter.practice || m.practices.some((p) => p.slug === filter.practice))
    .filter((m) => filter.role === 'ALL' || m.roleType === filter.role)
    .filter((m) => [m.nameKo, m.nameEn].some((name) => normalize(name).includes(normalize(filter.q))));

  return (
    <>
      <PageHeader title={t('구성원', 'Professionals')} lead={t('사건을 맡은 변호사가 직접 전화를 받습니다. 카드의 직통번호로 바로 연락하실 수 있습니다.', 'The attorney on your case answers the phone. Call the direct number on each card.')} />
      <div className="wrap pb-24">
        <div className="grid gap-4 border-y border-line-200 py-5 lg:grid-cols-[220px_auto_minmax(220px,320px)] lg:items-center lg:justify-between">
          <select className="field" value={filter.practice} onChange={(e) => update({ practice: e.target.value })} aria-label={t('분야 선택', 'Practice')}>
            <option value="">{t('모든 분야', 'All practices')}</option>
            {practices.map((p) => <option key={p.id} value={p.slug}>{f(p, 'title')}</option>)}
          </select>
          <Tabs<RoleFilter>
            label={t('직군', 'Role')}
            value={filter.role}
            onChange={(v) => update({ role: v })}
            items={[
              { value: 'ALL', label: t('전체', 'All') },
              { value: 'LAWYER', label: t('변호사', 'Attorneys') },
              { value: 'EXPERT', label: t('전문가', 'Advisers') },
            ]}
          />
          <input className="field" type="search" value={filter.q} onChange={(e) => update({ q: e.target.value })} placeholder={t('이름 검색', 'Search by name')} aria-label={t('이름 검색', 'Search by name')} />
        </div>
        <p className="mb-8 mt-6 text-[15px] text-ink-600" role="status">
          {t(`${people.length}명`, `${people.length} ${people.length === 1 ? 'person' : 'people'}`)}
        </p>
        {people.length === 0 ? (
          <Empty title={t('조건에 맞는 구성원이 없습니다', 'No one matches these filters')} hint={t('분야나 직군을 바꾸거나 이름의 일부만 입력해 보세요.', 'Change the practice or role, or type part of a name.')} />
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {people.map((person) => <ProfessionalCard key={person.id} person={person} />)}
          </div>
        )}
        <p className="mt-14 text-[14px] text-ink-600">{t('구성원은 모두 가상 인물이며, 사진은 AI로 만든 이미지입니다.', 'Everyone shown is fictional, and the portraits are AI-generated images.')}</p>
      </div>
    </>
  );
}

export function ProfessionalDetail({ person, posts }: { person: MemberView; posts: PostView[] }) {
  const { t, f } = useLang();

  const groups = [
    { label: t('학력', 'Education'), items: f(person, 'education') },
    { label: t('경력', 'Experience'), items: f(person, 'career') },
    { label: t('자격', 'Qualifications'), items: f(person, 'qualifications') },
  ];
  const cases = posts.filter((p) => p.category === 'CASE');
  const others = posts.filter((p) => p.category !== 'CASE');

  return (
    <article className="wrap pb-24 pt-10 md:pt-16">
      <div className="grid gap-10 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-20">
        <Portrait src={person.photoUrl} name={f(person, 'name')} />
        <div className="flex flex-col">
          <div className="flex items-start justify-between gap-6">
            <p className="text-[18px] font-semibold text-teal-700">{f(person, 'position')}</p>
            <PageTools />
          </div>
          <h1 className="mt-2 text-[42px] font-bold leading-tight tracking-[-0.03em] text-navy-900 md:text-[56px]">
            <span className="title-bar">{f(person, 'name')}</span>
          </h1>
          <p className="mt-7 max-w-[34em] text-[18px] leading-[1.8] text-ink-900">{f(person, 'bio')}</p>
          <div className="mt-7">
            <h2 className="text-[15px] text-ink-600">{t('담당 분야', 'Practice areas')}</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {person.practices.map((p) => (
                <Link key={p.id} to={`/practice/${p.slug}`} className="inline-flex min-h-11 items-center bg-teal-100 px-4 font-semibold text-teal-700 transition-colors hover:bg-teal-700 hover:text-white">{f(p, 'title')}</Link>
              ))}
            </div>
          </div>
          <div className="mt-auto pt-9">
            <div className="num flex flex-col gap-1 border-t border-line-200 pt-6 text-[17px] text-navy-900">
              <a href={`tel:${person.directTel}`} className="inline-flex min-h-9 items-center gap-3 font-semibold hover:text-teal-700"><Phone size={17} aria-hidden="true" />{person.directTel}</a>
              <a href={`mailto:${person.email}`} className="inline-flex min-h-9 items-center gap-3 hover:text-teal-700"><Mail size={17} aria-hidden="true" />{person.email}</a>
            </div>
            <ButtonLink to={`/contact?professional=${person.slug}`} variant="solid" arrow className="no-print mt-6 w-full sm:w-auto">{t('이 구성원에게 상담 신청', `Contact ${f(person, 'name')}`)}</ButtonLink>
          </div>
        </div>
      </div>

      <section className="mt-20 border-t-2 border-navy-800">
        {groups.map(({ label, items }) => (
          <div key={label} className="grid gap-x-12 gap-y-3 border-b border-line-200 py-7 md:grid-cols-[180px_minmax(0,1fr)]">
            <h2 className="text-[19px] font-bold text-navy-900">{label}</h2>
            <ul className="space-y-2">
              {items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        ))}
      </section>

      {cases.length > 0 && (
        <section className="mt-20">
          <SectionTitle>{t('관련 사례', 'Related cases')}</SectionTitle>
          <div className="mt-6 border-t-2 border-navy-800">{cases.map((p) => <PostRow key={p.id} post={p} />)}</div>
        </section>
      )}
      {others.length > 0 && (
        <section className="mt-20">
          <SectionTitle>{t('소식과 기고', 'News and articles')}</SectionTitle>
          <div className="mt-6 border-t-2 border-navy-800">{others.map((p) => <PostRow key={p.id} post={p} />)}</div>
        </section>
      )}
      <DemoNote className="mt-10" />
    </article>
  );
}
