'use client';

import type { ReactNode } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Printer, Share2 } from 'lucide-react';
import type { MemberView, PostCategoryKey, PostView } from '@/types/site';
import { useLang } from '@/lib/i18n';
import { Link } from '@/lib/router';
import { useToast } from '@/lib/toast';
import { CATEGORY, cn, copyText, formatDate } from '@/lib/utils';
import { Portrait } from '@/components/visuals/Portrait';

/* ───────── 버튼 ───────── */
type Variant = 'outline' | 'solid' | 'teal' | 'light' | 'burgundy';
const VARIANT: Record<Variant, string> = {
  outline: 'border-navy-800/35 text-navy-800 hover:border-navy-800 hover:bg-navy-800 hover:text-white',
  solid: 'border-navy-800 bg-navy-800 text-white hover:border-teal-700 hover:bg-teal-700',
  teal: 'border-teal-700 bg-teal-700 text-white hover:border-navy-800 hover:bg-navy-800',
  light: 'border-white/45 text-white hover:border-white hover:bg-white hover:text-navy-950',
  burgundy: 'border-burgundy-700 text-burgundy-700 hover:bg-burgundy-700 hover:text-white',
};

export const buttonClass = (variant: Variant = 'outline', className?: string) =>
  cn(
    'inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap border px-5 text-[15px] font-semibold transition-colors duration-300 ease-editorial',
    VARIANT[variant],
    className,
  );

export function ButtonLink({ to, variant, className, children, arrow = false }: { to: string; variant?: Variant; className?: string; children: ReactNode; arrow?: boolean }) {
  return (
    <Link to={to} className={buttonClass(variant, className)}>
      {children}
      {arrow && <ArrowRight size={16} aria-hidden="true" />}
    </Link>
  );
}

/* ───────── 페이지 제목 ───────── */
export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="wrap pb-10 pt-12 md:pb-14 md:pt-20">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[34px] font-bold leading-[1.25] tracking-[-0.025em] text-navy-900 md:text-[52px]">
            <span className="title-bar">{title}</span>
          </h1>
          {lead && <p className="mt-5 max-w-[38em] text-[17px] text-ink-600">{lead}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-[24px] font-bold leading-snug tracking-[-0.02em] text-navy-900 md:text-[30px]">{children}</h2>;
}

/* ───────── 인쇄 / 공유 ───────── */
export function PageTools() {
  const { t } = useLang();
  const toast = useToast();
  const share = async () => {
    const ok = await copyText(window.location.href);
    toast(ok ? t('페이지 주소를 복사했습니다', 'Page address copied') : t('복사하지 못했습니다. 주소창에서 직접 복사해 주세요', 'Could not copy. Please copy the address bar'));
  };
  const cls = 'flex h-11 w-11 items-center justify-center border border-line-200 text-navy-800 transition-colors hover:border-navy-800';
  return (
    <div className="no-print flex gap-2">
      <button type="button" className={cls} onClick={() => window.print()} aria-label={t('인쇄', 'Print')} title={t('인쇄', 'Print')}>
        <Printer size={18} />
      </button>
      <button type="button" className={cls} onClick={share} aria-label={t('주소 복사', 'Copy link')} title={t('주소 복사', 'Copy link')}>
        <Share2 size={18} />
      </button>
    </div>
  );
}

/* ───────── 소식 분류 / 카드 ───────── */
export function CategoryTag({ category, dark = false }: { category: PostCategoryKey; dark?: boolean }) {
  const { lang } = useLang();
  const { tone } = CATEGORY[category];
  const color = dark
    ? tone === 'burgundy' ? 'bg-burgundy-400' : 'bg-teal-300'
    : tone === 'burgundy' ? 'bg-burgundy-700' : 'bg-teal-600';
  return (
    <span className={cn('inline-flex items-center gap-2 text-[14px] font-semibold', dark ? 'text-white/85' : tone === 'burgundy' ? 'text-burgundy-700' : 'text-teal-700')}>
      <span className={cn('h-[7px] w-[7px] rounded-full', color)} aria-hidden="true" />
      {CATEGORY[category][lang]}
    </span>
  );
}

export function PostCard({ post }: { post: PostView }) {
  const { f } = useLang();
  return (
    <Link to={`/insights/${post.slug}`} className="group flex h-full min-h-[250px] flex-col border-t-2 border-navy-800 bg-surface-50 p-6 transition-colors duration-300 hover:bg-teal-100 md:p-7">
      <CategoryTag category={post.category} />
      <h3 className="clamp-3 mt-4 text-[19px] font-bold leading-[1.5] tracking-[-0.015em] text-navy-900">{f(post, 'title')}</h3>
      <p className="clamp-2 mt-3 text-[15px] leading-[1.7] text-ink-600">{f(post, 'excerpt')}</p>
      <time dateTime={post.publishedAt} className="num mt-auto pt-6 text-[14px] text-ink-600">
        {formatDate(post.publishedAt)}
      </time>
    </Link>
  );
}

export function PostRow({ post }: { post: PostView }) {
  const { f } = useLang();
  return (
    <Link to={`/insights/${post.slug}`} className="group grid gap-x-8 gap-y-2 border-b border-line-200 py-6 md:grid-cols-[104px_minmax(0,1fr)_104px] md:items-baseline">
      <CategoryTag category={post.category} />
      <span>
        <span className="block text-[18px] font-bold leading-normal tracking-[-0.015em] text-navy-900 transition-colors group-hover:text-teal-700">{f(post, 'title')}</span>
        <span className="mt-1 block text-[15px] text-ink-600">{f(post, 'excerpt')}</span>
      </span>
      <time dateTime={post.publishedAt} className="num text-[14px] text-ink-600 md:text-right">
        {formatDate(post.publishedAt)}
      </time>
    </Link>
  );
}

/* ───────── 구성원 카드 ───────── */
export function ProfessionalCard({ person }: { person: MemberView }) {
  const { f, lang } = useLang();
  return (
    <article className="flex h-full flex-col">
      <Link to={`/professionals/${person.slug}`} className="group block">
        <div className="overflow-hidden">
          <Portrait src={person.photoUrl} name={f(person, 'name')} className="transition-transform duration-700 ease-editorial group-hover:scale-[1.03]" />
        </div>
        <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
          <span className="text-[20px] font-bold tracking-[-0.02em] text-navy-900 group-hover:text-teal-700">{f(person, 'name')}</span>
          <span className="text-[15px] text-ink-600">{f(person, 'position')}</span>
        </p>
        <p className="mt-1 text-[15px] text-ink-600">{person.practices.map((p) => f(p, 'title')).join(', ')}</p>
      </Link>
      <a href={`tel:${person.directTel}`} className="num mt-2 inline-flex min-h-8 items-center self-start text-[15px] font-semibold text-navy-800 hover:text-teal-700">
        <span className="mr-2 font-normal text-ink-600">{lang === 'ko' ? '직통' : 'Direct'}</span>
        {person.directTel}
      </a>
    </article>
  );
}

/* ───────── 탭 ───────── */
export function Tabs<T extends string>({ items, value, onChange, label }: { items: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={item.value === value}
          onClick={() => onChange(item.value)}
          className={cn(
            'min-h-11 border px-4 text-[15px] transition-colors duration-300',
            item.value === value ? 'border-teal-700 bg-teal-100 font-bold text-teal-700' : 'border-line-200 text-ink-600 hover:border-navy-800 hover:text-navy-800',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

/* ───────── 페이지네이션 ───────── */
export function Pagination({ page, pageCount, onChange }: { page: number; pageCount: number; onChange: (page: number) => void }) {
  const { t } = useLang();
  if (pageCount <= 1) return null;
  const cell = 'flex h-11 w-11 items-center justify-center border text-[15px] transition-colors disabled:opacity-35';
  return (
    <nav aria-label={t('페이지 이동', 'Pagination')} className="mt-14 flex justify-center gap-1.5">
      <button type="button" className={cn(cell, 'border-line-200 text-navy-800 enabled:hover:border-navy-800')} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label={t('이전 페이지', 'Previous page')}>
        <ChevronLeft size={18} />
      </button>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={n === page ? 'page' : undefined}
          className={cn(cell, 'num font-semibold', n === page ? 'border-navy-800 bg-navy-800 text-white' : 'border-line-200 text-navy-800 hover:border-navy-800')}
        >
          {n}
        </button>
      ))}
      <button type="button" className={cn(cell, 'border-line-200 text-navy-800 enabled:hover:border-navy-800')} disabled={page === pageCount} onClick={() => onChange(page + 1)} aria-label={t('다음 페이지', 'Next page')}>
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}

/* ───────── 안내 문구 ───────── */
export function Empty({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="border-y border-line-200 py-20 text-center">
      <p className="text-[19px] font-bold text-navy-900">{title}</p>
      <p className="mt-2 text-ink-600">{hint}</p>
    </div>
  );
}

export function DemoNote({ className }: { className?: string }) {
  const { t } = useLang();
  return (
    <p className={cn('text-[14px] text-ink-600', className)}>
      {t(
        '이 페이지의 인물, 사례, 금액, 연락처는 모두 포트폴리오를 위해 만든 가상 데이터입니다.',
        'All people, cases, figures and contact details on this page are fictional and made for a portfolio.',
      )}
    </p>
  );
}
