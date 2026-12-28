import type { PostCategoryKey } from '@/types/site';

export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

export { formatDateDot as formatDate } from '@/types/site';

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

export const CATEGORY: Record<PostCategoryKey, { ko: string; en: string; tone: 'burgundy' | 'teal' }> = {
  CASE: { ko: '업무사례', en: 'Cases', tone: 'burgundy' },
  NEWS: { ko: '법인소식', en: 'Firm news', tone: 'teal' },
  PRESS: { ko: '언론보도', en: 'Press', tone: 'teal' },
  NEWSLETTER: { ko: '정기 소식지', en: 'Newsletter', tone: 'burgundy' },
};

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}
