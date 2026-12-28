'use client';

import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type PointerEvent, type Ref, type RefObject } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { PracticeView } from '@/types/site';
import { useLang } from '@/lib/i18n';
import { cn, EASE } from '@/lib/utils';
import { ButtonLink } from '../ui';
import { PracticeArt } from '../visuals/PracticeArt';

/* 6.2초마다 넘어가고, 막대는 그중 2.6초 동안 미끄러집니다. */
const INTERVAL = 6200;
const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const pad = (n: number) => String(n).padStart(2, '0');

interface Box { top: number; right: number; bottom: number; left: number; drop: number }

/**
 * 스크롤 전환의 구조
 * 1) 화면 전체 크기의 이미지를 clip-path 로 가려 가운데 세로 프레임만 보여 줍니다.
 * 2) 스크롤하면 가림막이 화면 끝까지 열립니다. 이미지 자체는 늘어나지 않습니다.
 * 3) 우측 문구는 사라지고, 워드마크는 다음 섹션과의 경계선까지 내려가 멈춥니다.
 */
export function Hero({ practices }: { practices: PracticeView[] }) {
  const { t, f } = useLang();
  const reduce = useReducedMotion();
  const outer = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [away, setAway] = useState(false);
  const [hiddenTab, setHiddenTab] = useState(false);

  /* 프레임 자리를 실제 레이아웃에서 재므로 모든 화면 폭에서 같은 전환이 동작합니다. */
  useLayoutEffect(() => {
    const measure = () => {
      if (!stage.current || !slot.current || !word.current) return;
      const s = stage.current.getBoundingClientRect();
      const r = slot.current.getBoundingClientRect();
      const w = word.current.getBoundingClientRect();
      const baseline = word.current.querySelector('[data-baseline]')!.getBoundingClientRect();
      const next = {
        top: r.top - s.top,
        left: r.left - s.left,
        right: s.right - r.right,
        bottom: s.bottom - r.bottom,
        drop: Math.max(0, w.bottom - baseline.bottom - 2),
      };
      setBox((prev) => (prev && Object.keys(next).every((k) => Math.abs(prev[k as keyof Box] - next[k as keyof Box]) < 0.5) ? prev : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    [stage.current, slot.current].forEach((el) => el && observer.observe(el));
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: outer as RefObject<HTMLElement>, offset: ['start start', 'end end'] });
  const clipPath = useTransform(scrollYProgress, (p: number) => {
    if (!box) return 'inset(0px 0px 0px 0px)';
    const k = 1 - easeInOut(Math.min(1, Math.max(0, p / 0.85)));
    return `inset(${box.top * k}px ${box.right * k}px ${box.bottom * k}px ${box.left * k}px)`;
  });
  const wordY = useTransform(scrollYProgress, (p: number) => Math.max(0, p - 0.1) * ((box?.drop ?? 0) / 0.9));
  const sloganOpacity = useTransform(scrollYProgress, [0.35, 0.8], [1, 0]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.32], [1, 0]);
  const copyY = useTransform(scrollYProgress, [0, 0.4], [0, reduce ? 0 : -40]);
  useMotionValueEvent(scrollYProgress, 'change', (p) => setAway(p > 0.25));

  const count = Math.max(1, practices.length);
  const move = (step: number) => setIndex((i) => (i + step + count) % count);
  const playing = !paused && !reduce;

  useEffect(() => {
    const onVisibility = () => setHiddenTab(document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (!playing || hover || focus || away || hiddenTab) return undefined;
    const timer = window.setTimeout(() => {
      setIndex((i) => (i + 1) % count);
    }, INTERVAL);
    return () => window.clearTimeout(timer);
  }, [playing, hover, focus, away, hiddenTab, index, count]);

  const current = practices[index];
  const control = 'flex h-11 w-11 items-center justify-center text-white/85 transition-colors hover:text-teal-300';

  return (
    <section id="practice" ref={outer} className="hero on-dark relative h-[155svh] bg-navy-950 text-white" aria-roledescription="carousel" aria-label={t('전문분야', 'Practice areas')}>
      <div ref={stage} className="sticky top-0 h-[100svh] min-h-[600px] overflow-hidden">
        <h1 className="sr-only">{t('법률사무소 태윤. 복잡한 분쟁의 끝, 명쾌한 전략의 시작', 'Taeyoon Law. Clarity in Complexity. Strategy for Every Case.')}</h1>

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_74%_26%,rgb(30_86_96/0.55),transparent_58%),linear-gradient(135deg,#0B1626_0%,#0F1E33_54%,#162942_100%)]" aria-hidden="true" />

        <motion.div style={{ clipPath }} className={cn('absolute inset-0 z-10 bg-navy-900', !box && 'invisible')} aria-hidden="true">
          {practices.map((p, i) => (
            <div key={p.id} className={cn('absolute inset-0 transition-opacity duration-1000 ease-editorial', i === index ? 'opacity-100' : 'opacity-0')}>
              <PracticeArt slug={p.slug} src={p.heroImage} />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/10 via-transparent to-navy-950/85" />
          <div className="absolute inset-y-0 left-0 hidden w-[34%] bg-gradient-to-r from-navy-950/85 to-transparent xl:block" />
        </motion.div>

        <Wordmark innerRef={word} y={wordY} sloganOpacity={sloganOpacity} />

        <div className="absolute inset-x-[var(--gutter)] bottom-[calc(var(--base)+var(--word)*0.74+68px)] top-[72px] flex flex-col gap-5 lg:contents">
          <div ref={slot} className="min-h-0 flex-1 lg:absolute lg:bottom-[var(--base)] lg:left-[40%] lg:top-[13svh] lg:w-[24%]" />

          <motion.div
            style={{ opacity: copyOpacity, y: copyY }}
            onFocus={(e: FocusEvent<HTMLElement>) => e.target.matches(':focus-visible') && setFocus(true)}
            onBlur={(e: FocusEvent<HTMLElement>) => !e.currentTarget.contains(e.relatedTarget) && setFocus(false)}
            className={cn('shrink-0 lg:absolute lg:bottom-[var(--base)] lg:left-[67.5%] lg:right-[88px] lg:top-[13svh] lg:z-20 lg:flex lg:flex-col', away && 'pointer-events-none')}
          >
            <div
              className="min-h-[218px] sm:min-h-[190px] lg:min-h-0"
              onPointerEnter={(e: PointerEvent) => e.pointerType === 'mouse' && setHover(true)}
              onPointerLeave={(e: PointerEvent) => e.pointerType === 'mouse' && setHover(false)}
            >
              <AnimatePresence mode="wait" initial={false}>
                {current && (
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    aria-live={playing ? 'off' : 'polite'}
                  >
                    <p className="num flex items-center gap-2.5 text-[16px] font-bold">
                      <span className="h-[7px] w-[7px] rounded-full bg-burgundy-400" aria-hidden="true" />
                      {pad(current.order)}
                    </p>
                    <h2 className="mt-1 text-[28px] font-bold leading-tight tracking-[-0.03em] lg:mt-4 lg:text-[clamp(30px,3.1vw,46px)]">{f(current, 'title')}</h2>
                    <p className="clamp-3 mt-2 text-[15px] leading-[1.65] text-white/85 lg:mt-5 lg:line-clamp-none lg:text-[17px] lg:leading-[1.75]">{f(current, 'summary')}</p>
                    <div className="mt-4 flex flex-wrap gap-2 lg:mt-8">
                      <ButtonLink to={`/practice/${current.slug}`} variant="light" arrow className="max-lg:min-h-11 max-lg:px-4">{t('자세히 보기', 'Learn more')}</ButtonLink>
                      <ButtonLink to={`/professionals?practice=${current.slug}`} variant="teal" arrow className="max-lg:min-h-11 max-lg:px-4">{t('구성원 보기', 'Meet the team')}</ButtonLink>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-2 flex items-center lg:mt-auto">
              <button type="button" className={cn(control, '-ml-3.5')} onClick={() => move(-1)} aria-label={t('이전 분야', 'Previous practice')}>
                <ChevronLeft size={28} strokeWidth={1.5} strokeLinecap="square" strokeLinejoin="miter" />
              </button>
              <button
                type="button"
                className="mx-2 h-11 min-w-0 max-w-[160px] flex-1 xl:mx-6"
                onClick={() => setPaused((v) => !v)}
                aria-label={paused ? t('자동 전환 재생', 'Play') : t('자동 전환 일시정지', 'Pause')}
                title={paused ? t('자동 전환 재생', 'Play') : t('자동 전환 일시정지', 'Pause')}
              >
                <Ticks index={index} count={count} paused={paused} />
              </button>
              <button type="button" className={control} onClick={() => move(1)} aria-label={t('다음 분야', 'Next practice')}>
                <ChevronRight size={28} strokeWidth={1.5} strokeLinecap="square" strokeLinejoin="miter" />
              </button>
              <p className="sr-only">{index + 1} / {count}</p>
            </div>
          </motion.div>
        </div>

        <motion.div style={{ opacity: copyOpacity }} className="absolute bottom-[var(--base)] right-8 z-20 hidden flex-col items-center gap-4 text-white/85 lg:flex" aria-hidden="true">
          <span className="font-latin text-[13px] font-semibold [writing-mode:vertical-rl]">SCROLL</span>
          <span className="relative h-16 w-px overflow-hidden bg-white/25">
            <motion.span animate={reduce ? undefined : { y: ['-100%', '200%'] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} className="absolute inset-x-0 top-0 h-1/2 bg-burgundy-400" />
          </span>
        </motion.div>
      </div>
    </section>
  );
}

/**
 * 슬라이드 순서 표시
 * 지나온 분야와 현재 분야는 왼쪽에 밝게, 남은 분야는 오른쪽에 흐리게 모입니다.
 * 넘어갈 때마다 막대 하나가 왼쪽으로 옮겨 가고, 처음으로 돌아가면 나머지가 함께 오른쪽으로 갑니다.
 */
function Ticks({ index, count, paused }: { index: number; count: number; paused: boolean }) {
  return (
    <span className="relative block h-4" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          data-tick
          className={cn('absolute inset-y-0 w-0.5 motion-reduce:!transition-none', i <= index ? 'bg-white' : 'bg-white/35')}
          style={{
            left: i <= index ? `${i * 10}px` : `calc(100% - ${(count - 1 - i) * 10 + 2}px)`,
            transition: 'left 2.6s cubic-bezier(0.42, 0, 0.58, 1), background-color 0.15s linear',
          }}
        />
      ))}
      {paused && <Play size={14} strokeWidth={1.75} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 fill-current text-white" />}
    </span>
  );
}

function Wordmark({ y, sloganOpacity, innerRef }: { y: MotionValue<number>; sloganOpacity: MotionValue<number>; innerRef: Ref<HTMLDivElement> }) {
  const { lang } = useLang();
  return (
    <motion.div style={{ y }} className="pointer-events-none absolute inset-x-0 bottom-0 z-10" aria-hidden="true">
      <div ref={innerRef} className="px-[var(--gutter)] pb-[var(--base)]">
        <motion.p style={{ opacity: sloganOpacity }} className="mb-3 flex h-[52px] flex-col justify-end text-[17px] font-semibold leading-[1.4] tracking-[-0.02em] lg:mb-7 lg:h-auto lg:text-[clamp(24px,2.3vw,34px)]">
          {lang === 'ko' ? (
            <span>복잡한 분쟁의 끝, <br className="max-lg:hidden" />명쾌한 전략의 시작</span>
          ) : (
            <span>Clarity in Complexity. <br />Strategy for Every Case.</span>
          )}
        </motion.p>
        <p className="-ml-[0.04em] whitespace-nowrap font-latin text-[length:var(--word)] font-extrabold leading-[0.74] tracking-[-0.03em]">
          TAEYOON
          {/* 글꼴이 달라도 글자 밑선을 정확히 재기 위한 기준점 */}
          <span data-baseline className="inline-block h-0 w-0" />
        </p>
      </div>
    </motion.div>
  );
}
