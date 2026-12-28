import { notFound } from 'next/navigation';

/** 없는 주소도 헤더와 푸터가 있는 안내 화면으로 보냅니다. */
export default function CatchAll() {
  notFound();
}
