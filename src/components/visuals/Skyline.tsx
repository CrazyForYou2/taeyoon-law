'use client';

import { useMemo } from 'react';
import { useImageState } from '@/lib/hooks';
import { cn } from '@/lib/utils';

const SRC = '/images/hero/seoul-night.jpg';

/** 서울 야경. 사진을 읽지 못하면 듀오톤 SVG 스카이라인을 그립니다. */
export function Skyline({ className }: { className?: string }) {
  const { state, ...image } = useImageState(SRC);
  if (state === 'missing') return <SkylineSvg className={className} />;
  return (
    <img {...image} src={SRC} alt="" draggable={false} className={cn('h-full w-full object-cover object-[70%_60%]', className)} />
  );
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export function SkylineSvg({ className }: { className?: string }) {
  const layers = useMemo(() => {
    const rand = seeded(20260816);
    return [
      { base: 640, min: 60, max: 190, fill: '#1d4a59' },
      { base: 700, min: 90, max: 260, fill: '#15324a' },
      { base: 740, min: 60, max: 210, fill: '#0f1e33' },
    ].map((layer, depth) => {
      const items: { x: number; w: number; h: number; lights: [number, number][] }[] = [];
      let x = -20;
      while (x < 1620) {
        const w = 30 + rand() * 56;
        const h = layer.min + rand() * (layer.max - layer.min);
        const lights: [number, number][] = [];
        if (depth > 0) {
          for (let lx = 7; lx < w - 7; lx += 9) {
            for (let ly = 12; ly < h - 8; ly += 13) if (rand() > 0.76) lights.push([lx, ly]);
          }
        }
        items.push({ x, w, h, lights });
        x += w + rand() * 7;
      }
      return { ...layer, items };
    });
  }, []);

  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={cn('block h-full w-full', className)}>
      <defs>
        <linearGradient id="sky-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1626" />
          <stop offset="0.7" stopColor="#1E5660" />
          <stop offset="1" stopColor="#0B1626" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#sky-bg)" />
      <g fill="#173c4d">
        <path d="M250 640C340 560 420 520 470 520s140 50 230 120Z" />
        <path d="M466 520v-62h-8v-14h24v14h-8v62ZM468 444v-52h4v52Z" />
      </g>
      <path d="M1086 740 1112 250l10-26 10 26 26 490Z" fill="#214f63" />
      {layers.map((layer, i) => (
        <g key={i}>
          {layer.items.map((b, j) => (
            <g key={j}>
              <rect x={b.x} y={layer.base - b.h} width={b.w} height={b.h} fill={layer.fill} />
              {b.lights.map(([lx, ly], k) => (
                <rect key={k} x={b.x + lx} y={layer.base - b.h + ly} width="3" height="5" fill="#E3ECEE" opacity={i === 1 ? 0.35 : 0.55} />
              ))}
            </g>
          ))}
        </g>
      ))}
      <rect y="740" width="1600" height="160" fill="#0B1626" />
      <g fill="#9cc3ca" opacity="0.18">
        {Array.from({ length: 26 }, (_, i) => (
          <rect key={i} x={(i * 211) % 1600} y={760 + ((i * 37) % 120)} width={60 + ((i * 53) % 120)} height="2" />
        ))}
      </g>
    </svg>
  );
}
