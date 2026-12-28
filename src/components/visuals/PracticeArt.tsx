'use client';

import { useId, type ReactNode } from 'react';
import { useImageState } from '@/lib/hooks';
import { cn } from '@/lib/utils';

/**
 * 분야별 비주얼. DB 의 heroImage 사진을 쓰고,
 * 사진이 없거나 읽지 못하면 같은 구도의 SVG 건축 아트워크를 그립니다.
 */
const POSITION: Record<string, string> = {
  'fair-trade': '50% 60%',
  corporate: '46% 60%',
  litigation: '38% 50%',
  'public-procurement': '50% 40%',
};

export function PracticeArt({ slug, src, className }: { slug: string; src: string; className?: string }) {
  const { state, ...image } = useImageState(src);
  if (state === 'missing' || !src) return <PracticeSvg slug={slug} className={className} />;
  return (
    <img
      {...image}
      src={src}
      alt=""
      draggable={false}
      className={cn('h-full w-full bg-navy-900 object-cover', className)}
      style={{ objectPosition: POSITION[slug] }}
    />
  );
}

const C = {
  n950: '#0B1626',
  n900: '#0F1E33',
  n800: '#162942',
  n700: '#203a59',
  n600: '#2f5075',
  t700: '#1E5660',
  t600: '#286E7A',
  t300: '#9cc3ca',
  t100: '#E3ECEE',
  b700: '#7A2332',
};

export function PracticeSvg({ slug, className }: { slug: string; className?: string }) {
  const id = useId().replace(/\W/g, '');
  const art: Record<string, ReactNode> = {
    'fair-trade': <Towers id={id} />,
    corporate: <Volumes />,
    litigation: <Stairs id={id} />,
    'public-procurement': <Arches id={id} />,
  };
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={cn('block h-full w-full', className)}>
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor={C.t600} />
          <stop offset="0.5" stopColor={C.n700} />
          <stop offset="1" stopColor={C.n950} />
        </linearGradient>
        <linearGradient id={`${id}fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.t300} stopOpacity="0.9" />
          <stop offset="1" stopColor={C.t600} stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${id}bg)`} />
      {art[slug] ?? art['fair-trade']}
    </svg>
  );
}

/** 공정거래: 같은 폭의 매스가 한 수평선에서 균형을 이룹니다. */
function Towers({ id }: { id: string }) {
  return (
    <g>
      <circle cx="800" cy="300" r="210" fill="none" stroke={C.t100} strokeOpacity="0.35" strokeWidth="2" />
      {Array.from({ length: 15 }, (_, i) => i - 7).map((i) => {
        const x = 800 + i * 118 - 44;
        const top = 150 + Math.abs(i) * 62;
        return (
          <g key={i}>
            <rect x={x} y={top} width="88" height={1000 - top} fill={i === 0 ? `url(#${id}fade)` : Math.abs(i) % 2 ? C.n800 : C.n700} />
            <polygon points={`${x + 88},${top} ${x + 106},${top + 26} ${x + 106},1000 ${x + 88},1000`} fill={C.n950} />
            {[22, 44, 66].map((d) => (
              <line key={d} x1={x + d} x2={x + d} y1={top} y2="1000" stroke={C.t300} strokeOpacity="0.16" />
            ))}
          </g>
        );
      })}
      <rect y="640" width="1600" height="3" fill={C.t100} opacity="0.6" />
      <rect x="700" y="636" width="200" height="10" fill={C.b700} />
    </g>
  );
}

/** 기업자문: 서로 엇갈려 쌓이는 입체 */
function Volumes() {
  const box = (cx: number, top: number, w: number, h: number, key: string, accent = false) => {
    const d = w / 2;
    return (
      <g key={key}>
        <polygon points={`${cx},${top} ${cx + w},${top + d} ${cx},${top + w} ${cx - w},${top + d}`} fill={accent ? C.b700 : C.t300} opacity={accent ? 1 : 0.85} />
        <polygon points={`${cx - w},${top + d} ${cx},${top + w} ${cx},${top + w + h} ${cx - w},${top + d + h}`} fill={C.n700} />
        <polygon points={`${cx + w},${top + d} ${cx},${top + w} ${cx},${top + w + h} ${cx + w},${top + d + h}`} fill={C.n950} />
        {Array.from({ length: Math.floor(h / 24) }, (_, i) => (i + 1) * 24 - 6).map((y) => (
          <g key={y} stroke={C.t300} strokeOpacity="0.22">
            <line x1={cx - w} y1={top + d + y} x2={cx} y2={top + w + y} />
            <line x1={cx} y1={top + w + y} x2={cx + w} y2={top + d + y} />
          </g>
        ))}
      </g>
    );
  };
  return (
    <g>
      {[170, 430, 1180, 1450].map((x, i) => box(x, 520 + (i % 2) * 110, 120, 500, `s${x}`))}
      {box(800, 640, 210, 300, 'a')}
      {box(850, 500, 170, 130, 'b')}
      {box(760, 370, 180, 110, 'c')}
      {box(840, 250, 140, 110, 'd')}
      {box(790, 130, 96, 110, 'e', true)}
    </g>
  );
}

/** 송무: 하나의 문으로 모이는 계단 */
function Stairs({ id }: { id: string }) {
  const steps = 13;
  return (
    <g>
      <polygon points="0,0 690,130 690,520 0,1000" fill={C.n900} />
      <polygon points="1600,0 910,130 910,520 1600,1000" fill={C.n950} />
      <rect x="690" y="130" width="220" height="390" fill={C.n800} />
      <rect x="735" y="180" width="130" height="340" fill={C.t100} />
      <rect x="735" y="180" width="8" height="340" fill={C.b700} />
      {Array.from({ length: steps }, (_, i) => {
        const k0 = (i / steps) ** 1.7;
        const k1 = ((i + 0.62) / steps) ** 1.7;
        const k2 = ((i + 1) / steps) ** 1.7;
        const y = (k: number) => 520 + k * 480;
        const w = (k: number) => 110 + k * 700;
        return (
          <g key={i}>
            <polygon points={`${800 - w(k0)},${y(k0)} ${800 + w(k0)},${y(k0)} ${800 + w(k1)},${y(k1)} ${800 - w(k1)},${y(k1)}`} fill={C.t300} opacity={0.85 - i * 0.055} />
            <polygon points={`${800 - w(k1)},${y(k1)} ${800 + w(k1)},${y(k1)} ${800 + w(k2)},${y(k2)} ${800 - w(k2)},${y(k2)}`} fill={C.n800} />
          </g>
        );
      })}
      <polygon points="735,520 865,520 1240,1000 360,1000" fill={`url(#${id}fade)`} opacity="0.35" />
    </g>
  );
}

/** 공공조달: 반복되는 아치가 떠받치는 기반 시설 */
function Arches({ id }: { id: string }) {
  const cells: ReactNode[] = [];
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 13; c += 1) {
      const x = 20 + c * 122;
      const y = 70 + r * 190;
      const accent = r === 2 && c === 6;
      cells.push(
        <g key={`${r}-${c}`}>
          <path d={`M${x} ${y + 150}V${y + 44}a44 44 0 0 1 88 0V${y + 150}Z`} fill={accent ? C.b700 : C.n950} />
          <path d={`M${x + 22} ${y + 150}V${y + 52}a33 36 0 0 1 66 0V${y + 150}Z`} fill={accent ? '#5d1a26' : `url(#${id}fade)`} opacity={accent ? 1 : 0.18 + ((c + r) % 4) * 0.14} />
        </g>,
      );
    }
  }
  return (
    <g>
      <rect width="1600" height="1000" fill={C.n600} opacity="0.6" />
      {cells}
      {[0, 1, 2, 3, 4].map((r) => (
        <rect key={r} y={70 + r * 190 + 150} width="1600" height="8" fill={C.t300} opacity="0.5" />
      ))}
    </g>
  );
}
