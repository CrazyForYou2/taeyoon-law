/**
 * 요청 횟수 제한. 서버 한 대의 메모리에 셉니다.
 * 서버가 여러 대로 늘어나는 호스팅에서는 서버마다 따로 세므로, 방화벽의 제한 기능을 함께 쓰는 것이 안전합니다.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();
const MAX_BUCKETS = 5000;

function current(key: string) {
  const bucket = buckets.get(key);
  if (bucket && bucket.resetAt <= Date.now()) {
    buckets.delete(key);
    return undefined;
  }
  return bucket;
}

/** 이미 한도에 닿았는지만 확인합니다. */
export const isLimited = (key: string, limit: number) => (current(key)?.count ?? 0) >= limit;

/** 한 번을 세고, 한도를 넘었으면 true 를 돌려줍니다. */
export function hit(key: string, limit: number, windowMs: number): boolean {
  const bucket = current(key);
  if (bucket) {
    bucket.count += 1;
    return bucket.count > limit;
  }
  if (buckets.size >= MAX_BUCKETS) {
    for (const k of [...buckets.keys()]) current(k);
    if (buckets.size >= MAX_BUCKETS) buckets.delete(buckets.keys().next().value!);
  }
  buckets.set(key, { count: 1, resetAt: Date.now() + windowMs });
  return limit < 1;
}

export const clearHits = (key: string) => buckets.delete(key);

export const clientIp = (headers: Headers): string =>
  headers.get('x-real-ip') ?? headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local';

export const MINUTE = 60_000;
