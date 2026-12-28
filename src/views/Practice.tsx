'use client';

import { useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import type { MemberView, PostView, PracticeView } from '@/types/site';
import { useScrollSpy } from '@/lib/hooks';
import { useLang } from '@/lib/i18n';
import { Link, scrollToId, useRouter } from '@/lib/router';
import { cn } from '@/lib/utils';
import { buttonClass, ButtonLink, DemoNote, PageHeader, PageTools, PostRow, ProfessionalCard, SectionTitle } from '@/components/ui';
import { PracticeArt } from '@/components/visuals/PracticeArt';

const pad = (n: number) => String(n).padStart(2, '0');

export function PracticeList({ practices }: { practices: PracticeView[] }) {
  const { t, f } = useLang();
  return (
    <>
      <PageHeader title={t('전문분야', 'Practice areas')} lead={t('네 분야의 전문가가 사건의 시작부터 끝까지 한 팀으로 움직입니다.', 'Specialists in four fields work as one team from the first call to the final result.')} />
      <div className="wrap grid gap-5 pb-24 md:grid-cols-2">
        {practices.map((p) => (
          <Link key={p.id} to={`/practice/${p.slug}`} className="on-dark group relative flex min-h-[420px] flex-col justify-end overflow-hidden bg-navy-900 text-white md:min-h-[480px]">
            <div className="absolute inset-0 transition-transform duration-1000 ease-editorial group-hover:scale-[1.04]">
              <PracticeArt slug={p.slug} src={p.heroImage} />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 to-navy-950/5" />
            <div className="glass relative mx-4 mb-4 p-6 md:mx-6 md:mb-6 md:p-8">
              <p className="num text-[15px] font-semibold text-white/80">{pad(p.order)}</p>
              <h2 className="mt-1 flex items-center justify-between gap-4 text-[28px] font-bold leading-snug tracking-[-0.025em] md:text-[34px]">
                {f(p, 'title')}
                <ArrowUpRight size={26} strokeWidth={1.5} className="shrink-0 transition-transform duration-500 ease-editorial group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
              </h2>
              <p className="clamp-2 mt-3 text-[15px] leading-[1.7] text-white/85">{f(p, 'summary')}</p>
            </div>
            <p className="relative border-t border-white/20 bg-navy-950/85 px-6 py-4 text-[14px] leading-relaxed text-white/85 md:px-8">
              {f(p, 'subItems').map((s) => s.title).join(', ')}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}

const CASES_STEP = 2;

interface PracticeDetailProps {
  practice: PracticeView;
  all: PracticeView[];
  cases: PostView[];
  people: MemberView[];
}

export function PracticeDetail({ practice, all, cases, people }: PracticeDetailProps) {
  const { t, f } = useLang();
  const { navigate } = useRouter();
  const [shown, setShown] = useState(CASES_STEP);

  const sections = [
    { id: 'intro', label: t('소개', 'Overview') },
    { id: 'areas', label: t('상세 업무분야', 'What we do') },
    { id: 'cases', label: t('주요 사례', 'Cases') },
    { id: 'people', label: t('주요 구성원', 'People') },
  ];
  const active = useScrollSpy(sections.map((s) => s.id));

  return (
    <>
      <div className="on-dark relative flex min-h-[340px] items-end overflow-hidden bg-navy-900 text-white md:min-h-[460px]">
        <div className="absolute inset-0"><PracticeArt slug={practice.slug} src={practice.heroImage} /></div>
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/35 to-navy-950/20" />
        <div className="wrap relative pb-10 pt-28 md:pb-14">
          <p className="num text-[18px] font-semibold text-white/85">{pad(practice.order)}</p>
          <h1 className="mt-1 text-[38px] font-bold leading-tight tracking-[-0.03em] md:text-[64px]">{f(practice, 'title')}</h1>
          <p className="mt-3 text-[18px] font-semibold text-white/90 md:text-[21px]">{f(practice, 'subtitle')}</p>
        </div>
      </div>

      <div className="wrap grid gap-x-16 pb-24 pt-8 lg:grid-cols-[190px_minmax(0,1fr)] lg:pt-14">
        <aside className="no-print hidden lg:block">
          <nav aria-label={t('페이지 안 이동', 'On this page')} className="sticky top-32">
            {sections.map((s) => {
              const on = active === s.id;
              return (
                <button key={s.id} type="button" onClick={() => scrollToId(s.id)} aria-current={on ? 'true' : undefined} className={cn('flex min-h-11 w-full items-center text-left text-[16px] transition-colors', on ? 'font-bold text-navy-900' : 'text-ink-600 hover:text-navy-900')}>
                  <span aria-hidden="true" className={cn('h-[2px] bg-burgundy-700 transition-all duration-500 ease-editorial', on ? 'mr-3 w-7' : 'mr-0 w-0')} />
                  {s.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <div>
          <div className="no-print mb-12 flex flex-wrap items-center justify-between gap-3 border-b border-line-200 pb-6 lg:justify-end">
            <select
              value={practice.slug}
              onChange={(e) => navigate(`/practice/${e.target.value}`)}
              aria-label={t('다른 분야로 이동', 'Switch practice')}
              className="field !w-auto min-w-[190px]"
            >
              {all.map((p) => <option key={p.id} value={p.slug}>{f(p, 'title')}</option>)}
            </select>
            <PageTools />
          </div>

          <section id="intro" className="scroll-mt-28">
            <p className="max-w-[30em] text-[22px] font-semibold leading-[1.6] tracking-[-0.02em] text-navy-900 md:text-[27px]">{f(practice, 'summary')}</p>
            <div className="mt-8 max-w-[44em] space-y-5 text-[17px] leading-[1.85] text-ink-600">
              {f(practice, 'overview').split('\n\n').map((text) => <p key={text}>{text}</p>)}
            </div>
          </section>

          <section id="areas" className="mt-20 scroll-mt-28">
            <SectionTitle>{t('상세 업무분야', 'What we do')}</SectionTitle>
            <dl className="mt-6 border-t-2 border-navy-800">
              {f(practice, 'subItems').map((s) => (
                <div key={s.title} className="grid gap-x-8 gap-y-1 border-b border-line-200 py-5 md:grid-cols-[240px_minmax(0,1fr)]">
                  <dt className="text-[18px] font-bold tracking-[-0.015em] text-navy-900">{s.title}</dt>
                  <dd className="text-ink-600">{s.description}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="cases" className="mt-20 scroll-mt-28">
            <SectionTitle>{t('주요 사례', 'Cases')}</SectionTitle>
            <div className="mt-6 border-t-2 border-navy-800">
              {cases.slice(0, shown).map((post) => <PostRow key={post.id} post={post} />)}
            </div>
            {cases.length > shown && (
              <button type="button" onClick={() => setShown((n) => n + 4)} className={buttonClass('outline', 'no-print mt-6 w-full')}>
                {t('더보기', 'Show more')} <Plus size={17} aria-hidden="true" />
              </button>
            )}
            <DemoNote className="mt-5" />
          </section>

          <section id="people" className="mt-20 scroll-mt-28">
            <SectionTitle>{t('주요 구성원', 'People')}</SectionTitle>
            <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
              {people.map((person) => <ProfessionalCard key={person.id} person={person} />)}
            </div>
          </section>

          <div className="no-print mt-20 flex flex-wrap items-center justify-between gap-6 bg-teal-100 p-7 md:p-10">
            <p className="text-[21px] font-bold leading-normal tracking-[-0.02em] text-navy-900">{t(`${practice.titleKo} 문제로 고민하고 계신가요?`, `Facing a ${f(practice, 'title').toLowerCase()} issue?`)}</p>
            <ButtonLink to={`/contact?practice=${practice.slug}`} variant="solid" arrow>{t('상담 신청', 'Contact us')}</ButtonLink>
          </div>
        </div>
      </div>
    </>
  );
}
