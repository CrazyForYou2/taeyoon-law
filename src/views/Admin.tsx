'use client';

import { useActionState, useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { Copy, Download } from 'lucide-react';
import { login, unsubscribeSubscriber, updateConsultation } from '@/app/admin/actions';
import { AdminFrame, AdminTitle } from '@/components/admin/AdminFrame';
import { buttonClass, CategoryTag, Empty, Tabs } from '@/components/ui';
import { Logo } from '@/components/visuals/Mark';
import type { AdminSession } from '@/lib/admin';
import type { CmsOption } from '@/lib/cms';
import { useToast } from '@/lib/toast';
import { cn, copyText, formatDate } from '@/lib/utils';
import type { ConsultationStatusKey, ConsultationView, PostView, SubscriberView } from '@/types/site';

/* 관리자 화면은 한국어로만 제공합니다. */
type Tab = 'CONSULTATION' | 'SUBSCRIBER';
const STATUS: Record<ConsultationStatusKey, { label: string; tone: string }> = {
  RECEIVED: { label: '접수', tone: 'bg-burgundy-700 text-white' },
  REVIEWING: { label: '검토중', tone: 'bg-teal-100 text-teal-700' },
  COMPLETED: { label: '완료', tone: 'bg-line-200 text-ink-600' },
};

export function AdminLogin() {
  const [state, action, pending] = useActionState(login, { error: '' });
  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-950 px-5 py-16 text-white">
      <div className="on-dark w-full max-w-[420px]">
        <Logo dark />
        <h1 className="mt-10 text-[30px] font-bold tracking-[-0.025em]">관리자 로그인</h1>
        <form action={action} className="mt-8 space-y-5">
          <div>
            <label htmlFor="admin-email" className="mb-2 block font-semibold">이메일</label>
            <input id="admin-email" name="email" type="email" autoComplete="username" required className="field" />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-2 block font-semibold">비밀번호</label>
            <input id="admin-password" name="password" type="password" autoComplete="current-password" required className="field" />
          </div>
          {state.error && <p role="alert" className="text-[15px] text-[#f0a9b5]">{state.error}</p>}
          <button type="submit" disabled={pending} className={buttonClass('teal', 'w-full disabled:opacity-60')}>
            {pending ? '확인하는 중' : '로그인'}
          </button>
        </form>
      </div>
    </main>
  );
}

interface AdminProps {
  admin: AdminSession;
  consultations: ConsultationView[];
  subscribers: SubscriberView[];
  posts: PostView[];
  members: CmsOption[];
  newSubscribers: number;
}

export function Admin(props: AdminProps) {
  return (
    <AdminFrame admin={props.admin} current="home">
      <Dashboard {...props} />
    </AdminFrame>
  );
}

function Dashboard({ consultations, subscribers, posts, members, newSubscribers }: AdminProps) {
  const [tab, setTab] = useState<Tab>('CONSULTATION');
  const pending = consultations.filter((c) => c.status !== 'COMPLETED').length;
  const active = subscribers.filter((s) => s.status === 'ACTIVE').length;
  const published = posts.filter((p) => p.isPublished).length;
  const stats = [
    { label: '미처리 상담', value: pending, note: '접수와 검토중 합계' },
    { label: '활성 구독자', value: active, note: `최근 7일 신규 ${newSubscribers}명` },
    { label: '발행된 소식', value: published, note: `초안 ${posts.length - published}건` },
  ];

  return (
    <>
      <AdminTitle>접수 현황</AdminTitle>
      <dl className="mt-8 grid border-y-2 border-navy-800 sm:grid-cols-3">
        {stats.map((s, i) => (
          <div key={s.label} className="border-line-200 py-6 max-sm:border-b max-sm:last:border-b-0 sm:border-r sm:px-7 sm:first:pl-0 sm:last:border-r-0">
            <dt className="font-semibold text-navy-900">{s.label}</dt>
            <dd className={cn('num text-[48px] font-bold leading-tight tracking-[-0.03em]', i === 0 ? 'text-burgundy-700' : 'text-navy-900')}>{s.value}</dd>
            <dd className="text-[15px] text-ink-600">{s.note}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-12">
        <div className="flex items-baseline justify-between gap-5">
          <h2 className="text-[20px] font-bold text-navy-900">최근 소식</h2>
          <Link href="/admin/insights" className="flex min-h-11 items-center text-[15px] font-semibold text-teal-700 underline underline-offset-4">모두 보기</Link>
        </div>
        <ul className="mt-2 border-t border-line-200">
          {posts.slice(0, 5).map((post) => (
            <li key={post.id} className="border-b border-line-200">
              <Link href={`/admin/insights/${post.id}`} className="group grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 py-2.5 md:grid-cols-[110px_minmax(0,1fr)_60px_100px]">
                <span className="max-md:hidden"><CategoryTag category={post.category} /></span>
                <span className="font-semibold leading-normal text-navy-900 group-hover:text-teal-700">{post.titleKo}</span>
                <span className={cn('text-[15px] font-semibold', post.isPublished ? 'text-teal-700' : 'text-ink-600')}>{post.isPublished ? '발행' : '초안'}</span>
                <span className="num text-[15px] text-ink-600 max-md:hidden">{formatDate(post.publishedAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mb-8 mt-14">
        <Tabs<Tab>
          label="관리 항목"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'CONSULTATION', label: '상담 접수' },
            { value: 'SUBSCRIBER', label: '소식지 구독자' },
          ]}
        />
      </div>

      {tab === 'CONSULTATION' && (
        consultations.length === 0
          ? <Empty title="접수된 상담이 없습니다" hint="상담 신청 페이지에서 들어온 문의가 여기에 표시됩니다." />
          : <div className="border-t-2 border-navy-800">{consultations.map((item) => <ConsultationRow key={item.id} item={item} members={members} />)}</div>
      )}
      {tab === 'SUBSCRIBER' && <Subscribers list={subscribers} />}
    </>
  );
}

/** 저장하는 동안 버튼을 잠그고, 실패하면 알려 줍니다. */
function useSave() {
  const toast = useToast();
  const [busy, start] = useTransition();
  const save = (job: () => Promise<void>, message: string) =>
    start(async () => {
      try {
        await job();
        toast(message);
      } catch {
        toast('저장하지 못했습니다. 새로 고친 뒤 다시 시도해 주세요');
      }
    });
  return { busy, save };
}

function ConsultationRow({ item, members }: { item: ConsultationView; members: CmsOption[] }) {
  const { busy, save } = useSave();
  const [memo, setMemo] = useState(item.adminMemo);
  useEffect(() => setMemo(item.adminMemo), [item.adminMemo]);
  const status = STATUS[item.status];

  return (
    <article className="grid gap-x-12 gap-y-6 border-b border-line-200 py-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className={cn('inline-flex h-7 items-center px-2.5 text-[14px] font-semibold', status.tone)}>{status.label}</span>
          <span className="num font-semibold text-navy-900">{item.referenceNo}</span>
          <span className="num text-[15px] text-ink-600">{formatDate(item.createdAt)}</span>
        </div>
        <h2 className="mt-3 text-[20px] font-bold leading-snug tracking-[-0.015em] text-navy-900">{item.subject}</h2>
        <p className="mt-2 whitespace-pre-line text-ink-900">{item.message}</p>
        <p className="num mt-3 flex flex-wrap gap-x-5 text-[15px] text-ink-600">
          <span>{item.clientName}</span>
          {item.companyName && <span>{item.companyName}</span>}
          <span>{item.phone}</span>
          <span>{item.email}</span>
        </p>
        <p className="mt-1 text-[15px] text-ink-600">{item.practiceTitle ?? '분야 미지정'}</p>
      </div>
      <div className="space-y-3">
        <select
          className="field"
          value={item.status}
          disabled={busy}
          aria-label={`${item.referenceNo} 상태`}
          onChange={(e) => {
            const next = e.target.value as ConsultationStatusKey;
            save(() => updateConsultation(item.id, { status: next }), `상태를 ‘${STATUS[next].label}’(으)로 바꿨습니다`);
          }}
        >
          {(Object.keys(STATUS) as ConsultationStatusKey[]).map((key) => <option key={key} value={key}>{STATUS[key].label}</option>)}
        </select>
        <select
          className="field"
          value={item.memberId ?? ''}
          disabled={busy}
          aria-label={`${item.referenceNo} 담당자`}
          onChange={(e) => save(() => updateConsultation(item.id, { preferredMemberId: e.target.value || null }), '담당자를 바꿨습니다')}
        >
          <option value="">담당자 미지정</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
        <textarea className="field min-h-24" value={memo} maxLength={5000} onChange={(e) => setMemo(e.target.value)} placeholder="내부 메모" aria-label={`${item.referenceNo} 메모`} />
        <button
          type="button"
          disabled={busy || memo === item.adminMemo}
          className={buttonClass('outline', 'w-full disabled:pointer-events-none disabled:opacity-45')}
          onClick={() => save(() => updateConsultation(item.id, { adminMemo: memo }), '메모를 저장했습니다')}
        >
          메모 저장
        </button>
      </div>
    </article>
  );
}

type SubscriberFilter = 'ALL' | SubscriberView['status'];

function Subscribers({ list }: { list: SubscriberView[] }) {
  const toast = useToast();
  const { busy, save } = useSave();
  const [filter, setFilter] = useState<SubscriberFilter>('ALL');
  const shown = list.filter((s) => filter === 'ALL' || s.status === filter);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <Tabs<SubscriberFilter>
          label="구독 상태"
          value={filter}
          onChange={setFilter}
          items={[
            { value: 'ALL', label: `전체 ${list.length}` },
            { value: 'ACTIVE', label: `구독 중 ${list.filter((s) => s.status === 'ACTIVE').length}` },
            { value: 'UNSUBSCRIBED', label: `해지 ${list.filter((s) => s.status === 'UNSUBSCRIBED').length}` },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <a href={`/api/admin/subscribers/export${filter === 'ALL' ? '' : `?status=${filter}`}`} download className={buttonClass('solid')}>
            <Download size={17} aria-hidden="true" /> CSV 내려받기
          </a>
          <button type="button" className={buttonClass('outline')} onClick={async () => toast((await copyText(shown.map((s) => s.email).join('\n'))) ? '이메일 주소를 복사했습니다' : '복사하지 못했습니다')}>
            <Copy size={17} aria-hidden="true" /> 이메일 복사
          </button>
        </div>
      </div>
      {shown.length === 0 ? (
        <Empty title="표시할 구독자가 없습니다" hint="다른 상태 탭을 선택하거나 푸터에서 구독을 신청해 보세요." />
      ) : (
      <ul className="border-t-2 border-navy-800">
        {shown.map((s) => (
          <li key={s.id} className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 border-b border-line-200 py-2 md:grid-cols-[minmax(0,1fr)_120px_100px_110px]">
            <span className="num font-semibold text-navy-900">{s.email}</span>
            <span className="num text-[15px] text-ink-600 max-md:text-right">{formatDate(s.createdAt)}</span>
            <span className={cn('text-[15px] font-semibold', s.status === 'ACTIVE' ? 'text-teal-700' : 'text-ink-600')}>{s.status === 'ACTIVE' ? '구독 중' : '해지'}</span>
            <span className="text-right">
              {s.status === 'ACTIVE' && (
                <button type="button" disabled={busy} onClick={() => save(() => unsubscribeSubscriber(s.id), '구독을 해지했습니다')} className="min-h-11 px-2 text-[15px] text-ink-600 underline underline-offset-4 hover:text-burgundy-700">
                  해지 처리
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
      )}
    </>
  );
}
