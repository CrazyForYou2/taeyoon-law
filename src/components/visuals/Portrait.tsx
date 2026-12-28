'use client';

import { useImageState } from '@/lib/hooks';
import { cn } from '@/lib/utils';

/**
 * 구성원 사진. DB 의 photoUrl 을 사용합니다.
 * 사진이 아직 없으면 글자 없는 실루엣을 보여 줍니다.
 */
export function Portrait({ src, name, className }: { src: string; name: string; className?: string }) {
  const { state, ...image } = useImageState(src);

  return (
    <div className={cn('relative aspect-[4/5] overflow-hidden bg-teal-100', className)}>
      <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <rect width="400" height="500" fill="#dfe8eb" />
        <path d="M0 0h400v500H250Z" fill="#d3dfe3" />
        <g fill="#9fb3bd">
          <ellipse cx="200" cy="208" rx="62" ry="76" />
          <path d="M172 262h56v50c0 12 14 20 32 26 52 16 84 40 92 92l10 70H38l10-70c8-52 40-76 92-92 18-6 32-14 32-26Z" />
        </g>
        <path d="M168 322 200 372l32-50 20 10-38 168h-28L148 332Z" fill="#eef3f4" />
      </svg>
      {state !== 'missing' && (
        <img
          {...image}
          key={src}
          src={src}
          alt={name}
          loading="lazy"
          className={cn('absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500', state === 'ready' ? 'opacity-100' : 'opacity-0')}
        />
      )}
    </div>
  );
}
