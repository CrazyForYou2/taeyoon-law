'use client';

import { useEffect, useState, type RefObject } from 'react';

/** 화면 위쪽 기준선을 지난 마지막 섹션을 현재 섹션으로 봅니다. */
export function useScrollSpy(ids: string[], offset = 0.35): string {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join('|');
  useEffect(() => {
    const list = key.split('|');
    const onScroll = () => {
      const line = window.innerHeight * offset;
      let current = list[0];
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive(atEnd && window.scrollY > 0 ? list[list.length - 1] : current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [key, offset]);
  return active;
}

/** 모달이 열린 동안 배경 스크롤을 막고, ESC 로 닫고, 포커스를 안에 가둡니다. */
export function useDialog(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !ref.current) return;
      const items = [...ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea')].filter(
        (el) => el.offsetParent !== null,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
    // onClose 는 열릴 때의 함수를 사용합니다.
  }, [open]);
}

/**
 * 서버가 그린 이미지는 화면이 준비되기 전에 이미 읽기가 끝나 onLoad, onError 가 불리지 않을 수 있습니다.
 * 연결된 순간의 상태를 한 번 더 확인합니다.
 */
export function useImageState(src: string) {
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [node, setNode] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!node) return;
    if (!node.complete) setState('loading');
    else setState(node.naturalWidth > 0 ? 'ready' : 'missing');
  }, [node, src]);
  return { state, ref: setNode, onLoad: () => setState('ready'), onError: () => setState('missing') };
}
