'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { scrollToId } from '@/lib/router';
import { cn, EASE } from '@/lib/utils';

export function TopButton() {
  const { t } = useLang();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y >= 320));
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          key="top"
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.35, ease: EASE }}
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })}
          aria-label={t('맨 위로', 'Back to top')}
          className="no-print on-dark fixed bottom-6 right-5 z-40 flex h-12 w-12 items-center justify-center border border-white/35 bg-navy-900/80 text-white backdrop-blur-md transition-colors hover:bg-teal-700 md:right-10"
        >
          <ArrowUp size={20} strokeWidth={1.75} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/** 메인 페이지 좌측 고정 앵커 레일 (xl 이상) */
export function AnchorRail() {
  const { t } = useLang();
  const [state, setState] = useState({ active: 'practice', hidden: false });

  useEffect(() => {
    const onScroll = () => {
      const vh = window.innerHeight;
      const news = document.getElementById('news')?.getBoundingClientRect();
      const active = news && news.top < vh * 0.5 ? 'news' : 'practice';
      const hidden = Boolean(news && news.bottom < vh * 0.62);
      setState((s) => (s.active === active && s.hidden === hidden ? s : { active, hidden }));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const items = [
    { id: 'practice', label: t('전문분야', 'Practice') },
    { id: 'news', label: t('태윤 소식', 'Insights') },
  ];
  return (
    <nav
      aria-label={t('메인 섹션', 'Sections')}
      className={cn('no-print on-dark fixed left-10 top-[34svh] z-30 hidden text-white transition-opacity duration-500 xl:block', state.hidden && 'pointer-events-none opacity-0')}
    >
      {items.map((item) => {
        const on = state.active === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            tabIndex={state.hidden ? -1 : 0}
            onClick={(e) => {
              e.preventDefault();
              if (item.id === 'practice') window.scrollTo({ top: 0, behavior: 'smooth' });
              else scrollToId(item.id);
            }}
            aria-current={on ? 'true' : undefined}
            className={cn('flex min-h-10 items-center text-[15px] transition-opacity', on ? 'font-bold' : 'opacity-65 hover:opacity-100')}
          >
            <span aria-hidden="true" className={cn('h-[2px] bg-burgundy-400 transition-all duration-500 ease-editorial', on ? 'mr-3 w-7' : 'mr-0 w-0')} />
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
