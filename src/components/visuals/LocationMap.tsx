'use client';

import { useLang } from '@/lib/i18n';

/** 실제 지도가 아닌 가상 약도입니다. */
export function LocationMap() {
  const { t } = useLang();
  return (
    <div className="overflow-hidden border border-line-200">
    <svg viewBox="0 0 1200 560" role="img" aria-label={t('법률사무소 태윤 약도', 'Sketch map of the office')} className="block h-auto w-full bg-surface-50 max-md:-ml-[48%] max-md:w-[190%] max-md:max-w-none">
      <g fill="#e6ebef">
        {[
          [40, 40, 250, 150], [330, 40, 210, 150], [580, 40, 260, 150], [880, 40, 280, 150],
          [40, 300, 180, 90], [260, 300, 280, 90], [580, 300, 120, 90], [860, 300, 300, 90],
          [40, 440, 180, 90], [260, 440, 280, 90], [580, 440, 260, 90], [880, 440, 280, 90],
        ].map(([x, y, w, h]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} />
        ))}
      </g>
      <rect y="212" width="1200" height="66" fill="#fff" />
      <rect y="236" width="1200" height="18" fill="#286E7A" opacity="0.25" />
      <path d="M0 245H1200" stroke="#286E7A" strokeWidth="3" strokeDasharray="14 10" />
      <rect y="398" width="1200" height="34" fill="#fff" />
      <g fontSize="19" fill="#4b5563">
        <text x="44" y="422">{t('연무장길', 'Yeonmujang-gil')}</text>
        <text x="44" y="272" fontSize="17">{t('지하철 2호선', 'Subway Line 2')}</text>
      </g>
      <path d="M410 268V415H740" fill="none" stroke="#7A2332" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
      <g>
        <circle cx="410" cy="245" r="25" fill="#fff" stroke="#286E7A" strokeWidth="5" />
        <text x="410" y="252" textAnchor="middle" fontSize="20" fontWeight="700" fill="#1E5660">2</text>
        <text x="446" y="203" fontSize="22" fontWeight="700" fill="#162942">{t('성수역', 'Seongsu Station')}</text>
      </g>
      <text x="426" y="350" fontSize="19" fill="#7A2332" fontWeight="600">{t('도보 약 6분', 'About 6 min on foot')}</text>
      <g>
        <rect x="722" y="300" width="116" height="90" fill="#0B1626" />
        <g transform="translate(752 317) scale(1.17)">
          <path d="M2.5 14.2h43M24 2.5v12" fill="none" stroke="#fff" strokeWidth="4.4" />
          <path d="M21.45 14.2 2.5 46h5.1L24 18.5 40.4 46h5.1L26.55 14.2Z" fill="#fff" />
          <circle cx="24" cy="37.4" r="5.8" fill="#C4566A" />
        </g>
        <path d="M780 390V446" stroke="#0B1626" strokeWidth="2" />
        <rect x="655" y="446" width="250" height="50" fill="#0B1626" />
        <text x="780" y="478" textAnchor="middle" fontSize="20" fontWeight="600" fill="#fff">{t('태윤빌딩 8층', 'Taeyoon Building 8F')}</text>
      </g>
      <text className="max-md:hidden" x="1160" y="548" textAnchor="end" fontSize="16" fill="#4b5563">{t('가상 약도이며 실제 위치와 다릅니다', 'Fictional sketch map, not an actual location')}</text>
    </svg>
    </div>
  );
}
