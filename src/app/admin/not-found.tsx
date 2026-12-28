export default function AdminNotFound() {
  return (
    <main className="wrap py-28">
      <h1 className="text-[30px] font-bold text-navy-900">항목을 찾을 수 없습니다</h1>
      <p className="mt-3 text-ink-600">이미 삭제되었거나 주소가 잘못되었습니다.</p>
      <a href="/admin/insights" className="mt-8 inline-flex min-h-11 items-center font-semibold text-teal-700 underline underline-offset-4">관리자 목록으로</a>
    </main>
  );
}
