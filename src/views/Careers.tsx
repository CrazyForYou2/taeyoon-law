'use client';

import { Download } from 'lucide-react';
import type { JobGroupKey, JobView } from '@/types/site';
import { useLang } from '@/lib/i18n';
import { formatDate } from '@/lib/utils';
import { buttonClass, DemoNote, PageHeader, SectionTitle } from '@/components/ui';

export function Careers({ jobs }: { jobs: JobView[] }) {
  const { t, f } = useLang();

  const tracks: { group: JobGroupKey; label: string; note: string }[] = [
    { group: 'LAWYER', label: t('변호사·전문가', 'Attorneys & advisers'), note: t('사건을 직접 맡아 이끌 분을 찾습니다.', 'People who will lead matters directly.') },
    { group: 'STAFF', label: 'STAFF', note: t('사건이 제때 움직이도록 돕는 분을 찾습니다.', 'People who keep every case on schedule.') },
  ];

  return (
    <>
      <PageHeader title={t('인재채용', 'Careers')} lead={t('기록을 끝까지 읽고, 모르는 것을 모른다고 말할 수 있는 동료를 기다립니다.', 'We look for colleagues who read the record to the end and say so when they do not know.')} />
      <div className="wrap pb-24">
        <div className="border-t-2 border-navy-800">
          {tracks.map(({ group, label, note }) => (
            <section key={group} className="grid gap-x-14 gap-y-6 border-b border-line-200 py-10 lg:grid-cols-[260px_minmax(0,1fr)]">
              <div>
                <h2 className="text-[24px] font-bold tracking-[-0.02em] text-navy-900">{label}</h2>
                <p className="mt-2 text-ink-600">{note}</p>
              </div>
              <div className="divide-y divide-line-200">
                {jobs.every((j) => j.group !== group) && <p className="text-ink-600">{t('지금은 모집 중인 공고가 없습니다.', 'There are no open positions right now.')}</p>}
                {jobs.filter((r) => r.group === group).map((r) => (
                  <article key={r.id} className="py-8 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                      <h3 className="text-[21px] font-bold leading-snug tracking-[-0.02em] text-navy-900">{f(r, 'title')}</h3>
                      <p className="num font-semibold text-burgundy-700">{r.deadline ? t(`${formatDate(r.deadline)} 마감`, `Closes ${formatDate(r.deadline)}`) : t('채용 시 마감', 'Open until filled')}</p>
                    </div>
                    <dl className="mt-4 space-y-2">
                      {[
                        [t('소속', 'Team'), f(r, 'department')],
                        [t('담당 업무', 'Role'), f(r, 'description')],
                        [t('지원 자격', 'Requirements'), f(r, 'requirements').join(', ')],
                      ].map(([k, v]) => (
                        <div key={k} className="grid gap-x-6 sm:grid-cols-[110px_minmax(0,1fr)]">
                          <dt className="text-ink-600">{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="mt-16 grid gap-10 bg-surface-50 p-7 md:grid-cols-2 md:p-12">
          <div>
            <SectionTitle>{t('지원 방법', 'How to apply')}</SectionTitle>
            <p className="mt-4">{t('지원서 양식을 내려받아 작성하신 뒤 담당자 이메일로 보내 주세요. 서류를 검토한 뒤 2주 안에 결과를 알려 드립니다.', 'Download the form, complete it and email it to the contact. We reply within two weeks.')}</p>
            <a href="/downloads/taeyoon-law-application-form.docx" download className={buttonClass('solid', 'mt-6')}>
              <Download size={17} aria-hidden="true" /> {t('지원서 양식 내려받기', 'Download application form')}
            </a>
          </div>
          <div>
            <SectionTitle>{t('채용 담당자', 'Recruitment contact')}</SectionTitle>
            <address className="num mt-4 not-italic leading-[2]">
              <p>{t('경영지원팀 채용 담당', 'Recruitment, Operations')}</p>
              <p><a className="hover:text-teal-700" href="tel:02-6000-1090">02-6000-1090</a></p>
              <p><a className="hover:text-teal-700" href="mailto:recruit@taeyoonlaw.example">recruit@taeyoonlaw.example</a></p>
            </address>
          </div>
        </section>
        <DemoNote className="mt-6" />
      </div>
    </>
  );
}
