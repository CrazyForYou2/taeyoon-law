'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { useDialog } from '@/lib/hooks';
import { useLang } from '@/lib/i18n';
import { Link, useRouter } from '@/lib/router';
import { EASE } from '@/lib/utils';

export interface SearchHit {
  to: string;
  kind: 'PRACTICE' | 'MEMBER' | 'POST';
  labelKo: string;
  labelEn: string;
}

export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const { t, f } = useLang();
  const { navigate } = useRouter();
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useDialog(ref, true, onClose);
  useEffect(() => input.current?.focus(), []);
  const [hits, setHits] = useState<SearchHit[] | null>(null);

  // 입력이 잠시 멈추면 조회하고, 늦게 도착한 이전 결과는 버립니다.
  useEffect(() => {
    const keyword = q.trim();
    if (!keyword) {
      setHits(null);
      return undefined;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(keyword)}`, { signal: controller.signal });
        const data = (await res.json()) as { hits: SearchHit[] };
        setHits(data.hits);
      } catch {
        if (!controller.signal.aborted) setHits([]);
      }
    }, 180);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [q]);

  const go = (keyword: string) => {
    if (!keyword.trim()) return;
    onClose();
    navigate(`/search?q=${encodeURIComponent(keyword.trim())}`);
  };
  const suggestions = [
    t('하도급', 'Subcontracting'),
    t('부정당업자', 'Debarment'),
    t('주주간계약', 'Shareholder'),
    t('과징금', 'Surcharge'),
  ];
  const kinds = { PRACTICE: t('분야', 'Practice'), MEMBER: t('구성원', 'People'), POST: t('소식', 'Insights') };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="no-print fixed inset-0 z-[70] bg-navy-950/60 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={t('통합 검색', 'Search')}
        initial={{ y: -24 }}
        animate={{ y: 0 }}
        exit={{ y: -24 }}
        transition={{ duration: 0.45, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
        className="on-dark max-h-[100svh] overflow-y-auto bg-navy-950 pb-12 text-white"
      >
        <div className="wrap max-w-[980px]">
          <div className="flex justify-end pt-3">
            <button type="button" onClick={onClose} className="-mr-2.5 flex h-11 w-11 items-center justify-center" aria-label={t('검색 닫기', 'Close search')}>
              <X size={26} strokeWidth={1.75} />
            </button>
          </div>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              go(q);
            }}
            className="flex items-center gap-3 border-b-2 border-white/70 focus-within:border-teal-300"
          >
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('분야, 구성원, 소식 검색', 'Search practices, people, insights')}
              aria-label={t('검색어', 'Search term')}
              className="min-w-0 flex-1 bg-transparent py-4 text-[22px] font-semibold text-white outline-none placeholder:text-white/55 md:text-[30px]"
            />
            <button type="submit" className="flex h-12 w-12 items-center justify-center" aria-label={t('검색', 'Search')}>
              <Search size={26} strokeWidth={1.75} />
            </button>
          </form>

          {q.trim() === '' ? (
            <div className="mt-7 flex flex-wrap items-center gap-2">
              <span className="mr-2 text-[15px] text-white/70">{t('자주 찾는 검색어', 'Popular searches')}</span>
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => go(s)} className="min-h-11 border border-white/30 px-4 text-[15px] hover:border-white">
                  {s}
                </button>
              ))}
            </div>
          ) : hits && hits.length > 0 ? (
            <>
              <ul className="mt-4">
                {hits.map((hit) => (
                  <li key={hit.to}>
                    <Link to={hit.to} onClick={onClose} className="grid grid-cols-[72px_minmax(0,1fr)] items-baseline gap-3 border-b border-white/12 py-3 hover:text-teal-300">
                      <span className="text-[14px] text-white/65">{kinds[hit.kind]}</span>
                      <span className="text-[17px] font-semibold leading-normal">{f(hit, 'label')}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => go(q)} className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-teal-300 hover:text-white">
                {t('전체 결과 보기', 'See all results')} <ArrowRight size={16} />
              </button>
            </>
          ) : (
            hits && <p className="mt-7 text-white/75">{t('일치하는 결과가 없습니다. 더 짧은 단어로 찾아보세요.', 'No matches. Try a shorter word.')}</p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
