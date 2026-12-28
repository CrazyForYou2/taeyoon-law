'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ExternalLink, LogOut } from 'lucide-react';
import { logout } from '@/app/admin/actions';
import { Logo } from '@/components/visuals/Mark';
import type { AdminSession } from '@/lib/admin';
import { CMS, CMS_KINDS, type CmsKind } from '@/lib/cms';
import { ToastProvider } from '@/lib/toast';
import { cn } from '@/lib/utils';

/** 관리자 화면의 공통 머리와 메뉴 */
export function AdminFrame({ admin, current, children }: { admin: AdminSession; current: 'home' | CmsKind; children: ReactNode }) {
  const items = [
    ...(admin.role === 'SUPER_ADMIN' ? [{ key: 'home', href: '/admin', label: '접수 현황' }] : []),
    ...CMS_KINDS.map((kind) => ({ key: kind, href: `/admin/${kind}`, label: CMS[kind].label })),
  ];
  return (
    <ToastProvider>
      <header className="on-dark bg-navy-950 text-white">
        <div className="wrap flex h-16 items-center justify-between gap-4 lg:h-[76px]">
          <Link href={admin.role === 'SUPER_ADMIN' ? '/admin' : '/admin/insights'} aria-label="관리자 첫 화면"><Logo dark hanja /></Link>
          <div className="flex items-center gap-5">
            <span className="hidden text-[15px] text-white/80 md:block">{admin.name}</span>
            <a href="/ko" target="_blank" rel="noreferrer" className="hidden min-h-11 items-center gap-2 text-[15px] font-semibold hover:text-teal-300 sm:inline-flex">
              <ExternalLink size={16} aria-hidden="true" /> 사이트 보기
            </a>
            <form action={logout}>
              <button type="submit" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold hover:text-teal-300">
                <LogOut size={17} aria-hidden="true" /> 로그아웃
              </button>
            </form>
          </div>
        </div>
        <nav aria-label="관리 메뉴" className="border-t border-white/20">
          <ul className="wrap no-scrollbar flex gap-7 overflow-x-auto">
            {items.map((item) => (
              <li key={item.key} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={item.key === current ? 'page' : undefined}
                  className={cn(
                    'flex h-[52px] items-center border-b-2 text-[16px] font-semibold transition-colors',
                    item.key === current ? 'border-burgundy-400 text-white' : 'border-transparent text-white/75 hover:text-white',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="wrap pb-28 pt-10 md:pt-14">{children}</main>
    </ToastProvider>
  );
}

export function AdminTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-[30px] font-bold leading-tight tracking-[-0.025em] text-navy-900 md:text-[40px]"><span className="title-bar">{children}</span></h1>;
}

/** 공개, 발행 같은 켜고 끄는 스위치 */
export function Switch({ on, label, disabled, onChange, onText, offText }: { on: boolean; label: string; disabled?: boolean; onChange: (on: boolean) => void; onText: string; offText: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className="flex min-h-11 items-center gap-3 whitespace-nowrap text-[15px] font-semibold">
      <span className={cn('relative h-6 w-11 shrink-0 transition-colors', on ? 'bg-teal-700' : 'bg-[#788594]')}>
        <span className={cn('absolute left-1 top-1 h-4 w-4 bg-white transition-transform duration-300 ease-editorial', on && 'translate-x-5')} />
      </span>
      <span className={on ? 'text-teal-700' : 'text-ink-600'}>{on ? onText : offText}</span>
    </button>
  );
}
