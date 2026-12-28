'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLang } from '@/lib/i18n';
import { EASE } from '@/lib/utils';

const KEY = 'taeyoon_intro_seen_v1';

/**
 * 서버가 처음부터 인트로를 덮은 화면을 보내므로 메인 화면이 먼저 비치지 않습니다.
 * 이미 봤거나 동작 줄이기를 켠 경우에는, 화면을 그리기 전에 실행되는 이 짧은 코드가 인트로를 숨깁니다.
 */
const SKIP_SCRIPT = `try{if(sessionStorage.getItem('${KEY}')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.intro='off'}catch(e){}`;

/** 첫 화면이 준비된 뒤인지 여부. 첫 화면은 서버가 보낸 것과 같아야 하므로 그 전에는 저장소를 보지 않습니다. */
let ready = false;
export const markReady = () => {
  ready = true;
};

function alreadySeen(): boolean {
  try {
    return sessionStorage.getItem(KEY) === '1' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function remember() {
  try {
    sessionStorage.setItem(KEY, '1');
  } catch {
    /* 저장하지 못해도 재생에는 문제가 없습니다. */
  }
}

/** 1.2초 오프닝. 탭마다 한 번만 재생되고 클릭이나 ESC 로 건너뜁니다. */
export function Intro() {
  const { t } = useLang();
  const [firstLoad] = useState(!ready);
  const [show, setShow] = useState(() => !ready || !alreadySeen());

  const close = () => {
    remember();
    setShow(false);
  };

  useEffect(() => {
    if (alreadySeen()) {
      setShow(false);
      return undefined;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    const timer = window.setTimeout(close, 1200);
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <>
      {firstLoad && <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />}
      <noscript>
        <style>{'.intro{display:none!important}'}</style>
      </noscript>
      <AnimatePresence>
        {show && (
          <motion.div
            key="intro"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            onClick={close}
            className="intro no-print fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-navy-950 text-white"
          >
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="font-latin text-[13vw] font-extrabold leading-none tracking-[-0.03em] md:text-[88px]"
            >
              TAEYOON
            </motion.p>
            <div className="mt-7 flex h-[2px] w-[56vw] max-w-[380px]" aria-hidden="true">
              <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.55, delay: 0.15, ease: EASE }} className="h-full w-1/3 origin-left bg-burgundy-400" />
              <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, delay: 0.4, ease: EASE }} className="h-full w-2/3 origin-left bg-teal-600" />
            </div>
            <button type="button" className="absolute bottom-8 right-6 min-h-11 px-3 text-[15px] text-white/70 hover:text-white md:right-10">
              {t('건너뛰기', 'Skip')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
