/**
 * 심볼: 두 팔을 벌린 大(크다)가 버건디 점(믿음)을 품은 형태로 泰允, 큰 믿음을 뜻합니다.
 * 大에 점을 더하면 泰와 통하는 太(클 태)가 됩니다.
 */
export function Mark({ size = 32, dark = false }: { size?: number; dark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M2.5 14.2h43M24 2.5v12" stroke="currentColor" strokeWidth="4.4" />
      <path d="M21.45 14.2 2.5 46h5.1L24 18.5 40.4 46h5.1L26.55 14.2Z" fill="currentColor" />
      <circle cx="24" cy="37.4" r="5.8" fill={dark ? '#C4566A' : '#7A2332'} />
    </svg>
  );
}

/** 왼쪽 상단 로고는 한자 상호, 푸터는 영문 상호를 씁니다. */
export function Logo({ dark = false, hanja = false }: { dark?: boolean; hanja?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <Mark dark={dark} />
      {hanja ? (
        <span className="flex items-baseline gap-2 whitespace-nowrap font-hanja leading-none">
          <span className="text-[15px] font-medium">法律事務所</span>
          <span className="text-[22px] font-bold">泰允</span>
        </span>
      ) : (
        <span className="font-latin text-[19px] font-bold leading-none tracking-[-0.02em]">
          TAEYOON <span className="font-medium">LAW</span>
        </span>
      )}
    </span>
  );
}
