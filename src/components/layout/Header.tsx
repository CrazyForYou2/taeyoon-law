'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { MapPin, Menu, Search, X } from 'lucide-react';
import { useDialog } from '@/lib/hooks';
import { useLang } from '@/lib/i18n';
import { Link, useRouter } from '@/lib/router';
import { cn, EASE } from '@/lib/utils';
import { Logo } from '../visuals/Mark';
import type { NavItem } from '@/components/layout/nav';
import { SearchOverlay } from '@/components/layout/SearchOverlay';

export function Header({ nav }: { nav: NavItem[] }) {
  const { path } = useRouter();
  const { t } = useLang();
  const isHome = path === '/';
  const [atTop, setAtTop] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const last = useRef(0);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (y) => {
    const delta = y - last.current;
    setAtTop(y <= 80);
    if (y <= 80) setHidden(false);
    else if (delta > 4) setHidden(true);
    else if (delta < -4) setHidden(false);
    last.current = y;
  });

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setHidden(false);
  }, [path]);

  // 메인 최상단에서만 투명합니다. 서브페이지에서는 항상 딥 네이비로 고정됩니다.
  const clear = isHome && atTop;
  const hide = isHome && hidden && !menuOpen && !searchOpen;
  const icon = cn('flex h-11 w-11 items-center justify-center transition-colors', 'hover:text-teal-300');

  return (
    <>
      <motion.header
        initial={false}
        onFocus={() => setHidden(false)}
        animate={{ y: hide ? '-100%' : '0%' }}
        transition={{ duration: 0.5, ease: EASE }}
        className={cn(
          'no-print on-dark fixed inset-x-0 top-0 z-50 transition-[background-color,color,border-color] duration-300',
          clear
            ? 'border-b border-transparent bg-origin-border bg-gradient-to-b from-navy-950/65 to-transparent text-white'
            : cn('border-b border-white/10 text-white', isHome ? 'bg-navy-950/90 backdrop-blur-md' : 'bg-navy-950'),
        )}
      >
        <div className="flex h-16 items-center justify-between px-5 md:px-10 lg:h-[76px]">
          <Link to="/" aria-label={t('법률사무소 태윤 홈', 'Taeyoon Law home')}>
            <Logo dark hanja />
          </Link>

          <nav aria-label={t('주 메뉴', 'Main menu')} className="hidden lg:block">
            <ul className="flex items-center gap-7 xl:gap-10">
              {nav.map((item) => {
                const active = path === item.to || path.startsWith(`${item.to}/`);
                return (
                  <li key={item.to}>
                    <Link to={item.to} aria-current={active ? 'page' : undefined} className="group relative block py-3 text-[16px] font-semibold tracking-[-0.01em]">
                      {t(item.ko, item.en)}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'bg-burgundy-400 absolute inset-x-0 bottom-1.5 h-[2px] origin-left transition-transform duration-500 ease-editorial group-hover:scale-x-100',
                          active ? 'scale-x-100' : 'scale-x-0',
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center">
            <Link
              to="/contact"
              className={"mr-2 hidden min-h-10 items-center border border-white/45 px-4 text-[15px] font-semibold transition-colors hover:bg-white hover:text-navy-950 md:inline-flex"}
            >
              {t('상담 신청', 'Contact us')}
            </Link>
            <button type="button" className={icon} onClick={() => setSearchOpen(true)} aria-label={t('검색 열기', 'Open search')}>
              <Search size={20} strokeWidth={1.75} />
            </button>
            <Link to="/about/location" className={cn(icon, 'hidden md:flex')} aria-label={t('오시는 길', 'Location')}>
              <MapPin size={20} strokeWidth={1.75} />
            </Link>
            <LanguageToggle className="ml-1 hidden lg:flex" />
            <button type="button" className={cn(icon, '-mr-2.5 lg:hidden')} onClick={() => setMenuOpen(true)} aria-label={t('메뉴 열기', 'Open menu')} aria-expanded={menuOpen}>
              <Menu size={24} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>{menuOpen && <MobileDrawer key="menu" nav={nav} onClose={() => setMenuOpen(false)} />}</AnimatePresence>
      <AnimatePresence>{searchOpen && <SearchOverlay key="search" onClose={() => setSearchOpen(false)} />}</AnimatePresence>
    </>
  );
}

function LanguageToggle({ className }: { className?: string }) {
  const { lang } = useLang();
  const { setLocale } = useRouter();
  return (
    <div className={cn('items-center font-latin text-[14px] font-semibold', className)} role="group" aria-label="Language">
      {(['ko', 'en'] as const).map((code, i) => (
        <span key={code} className="flex items-center">
          {i > 0 && <span aria-hidden="true" className="h-3 w-px bg-current opacity-40" />}
          <button type="button" lang={code} aria-pressed={lang === code} onClick={() => setLocale(code)} className={cn('min-h-11 px-2 transition-opacity', lang === code ? 'opacity-100' : 'font-medium opacity-60 hover:opacity-100')}>
            {code === 'ko' ? 'KR' : 'EN'}
          </button>
        </span>
      ))}
    </div>
  );
}

function MobileDrawer({ nav, onClose }: { nav: NavItem[]; onClose: () => void }) {
  const { t } = useLang();
  const { path } = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useDialog(ref, true, onClose);
  useEffect(() => closeRef.current?.focus(), []);

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={t('전체 메뉴', 'Menu')}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="on-dark fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-navy-950 text-white"
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-5 md:px-10">
        <Logo dark hanja />
        <button ref={closeRef} type="button" onClick={onClose} className="-mr-2.5 flex h-11 w-11 items-center justify-center" aria-label={t('메뉴 닫기', 'Close menu')}>
          <X size={26} strokeWidth={1.75} />
        </button>
      </div>
      <nav className="px-5 pt-4 md:px-10" aria-label={t('모바일 메뉴', 'Mobile menu')}>
        <ul>
          {nav.map((item) => (
            <li key={item.to} className="border-b border-white/12 py-4">
              <Link to={item.to} onClick={onClose} className={cn('block text-[26px] font-bold leading-normal tracking-[-0.02em]', path.startsWith(item.to) && 'text-teal-300')}>
                {t(item.ko, item.en)}
              </Link>
              {item.sub.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-x-5">
                  {item.sub.map((sub) => (
                    <Link key={sub.to} to={sub.to} onClick={onClose} className="py-1.5 text-[16px] text-white/75">
                      {t(sub.ko, sub.en)}
                    </Link>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto flex items-center justify-between gap-4 px-5 py-8 md:px-10">
        <Link to="/contact" onClick={onClose} className="inline-flex min-h-12 items-center border border-white/45 px-6 font-semibold">
          {t('상담 신청', 'Contact us')}
        </Link>
        <LanguageToggle className="flex" />
      </div>
    </motion.div>
  );
}
