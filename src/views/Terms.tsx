'use client';

import { useLang } from '@/lib/i18n';
import { Link } from '@/lib/router';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui';

type Pair = [string, string];
interface Doc { title: Pair; sections: { h: Pair; p: Pair }[] }

export type TermsType = 'legal' | 'disclaimer' | 'privacy';

const DOCS: Record<TermsType, Doc> = {
  legal: {
    title: ['법적고지', 'Legal notice'],
    sections: [
      { h: ['사이트의 성격', 'About this site'], p: ['이 사이트는 웹 디자인과 개발 역량을 보여 주기 위해 만든 포트폴리오입니다. 법률사무소 태윤은 실제로 존재하는 사무소가 아니며, 실제 법률 서비스를 제공하거나 의뢰를 받지 않습니다.', 'This site is a portfolio that shows web design and development work. Taeyoon Law does not exist, provides no legal services and accepts no instructions.'] },
      { h: ['가상 데이터', 'Fictional data'], p: ['구성원, 업무사례, 소식, 주소, 전화번호, 이메일은 모두 지어낸 내용입니다. 실제 인물, 기업, 사건과 비슷한 부분이 있더라도 우연의 일치입니다. 구성원 사진은 AI로 만든 이미지입니다. 화면 맨 아래 ‘홈페이지 제작의뢰’의 담당자와 연락처만 실제입니다.', 'The people, cases, news, address, phone numbers and emails are invented. Any likeness to real people, companies or events is a coincidence. The portraits are AI-generated. Only the contact under “Commission a website” at the foot of the page is real.'] },
      { h: ['이미지 출처', 'Image credits'], p: ['배경 사진은 저작권 제한이 없는 CC0 사진(Mike Wilson, jesse orrico, chuttersnap, valor kopeny, mauveine.kim, Dogancan Ozturan, Breather, Alex Holyoake, Aaron Burden)을 위키미디어 공용에서 받아 색을 보정해 사용했습니다.', 'Background photos are CC0 images by Mike Wilson, jesse orrico, chuttersnap, valor kopeny, mauveine.kim, Dogancan Ozturan, Breather, Alex Holyoake and Aaron Burden from Wikimedia Commons, with colour adjustments.'] },
    ],
  },
  disclaimer: {
    title: ['면책공고', 'Disclaimer'],
    sections: [
      { h: ['법률 자문이 아닙니다', 'Not legal advice'], p: ['사이트에 실린 글은 화면 구성을 보여 주기 위한 예시이며 법률 자문이 아닙니다. 실제 문제가 있다면 자격을 갖춘 변호사와 상담하시기 바랍니다.', 'Articles here are samples that demonstrate the layout and are not legal advice. For a real matter, consult a qualified attorney.'] },
      { h: ['수임 관계', 'No attorney-client relationship'], p: ['상담 신청 화면을 이용하더라도 변호사와 의뢰인의 관계가 생기지 않습니다. 실제 상담도 진행되지 않습니다.', 'Using the contact form does not create an attorney-client relationship. No consultation will take place.'] },
      { h: ['내용의 정확성', 'Accuracy'], p: ['예시 글은 현재 법령이나 판례와 다를 수 있으며, 이를 근거로 한 결정의 결과에 대해 제작자는 책임지지 않습니다.', 'Sample articles may differ from current law, and the maker accepts no liability for decisions based on them.'] },
    ],
  },
  privacy: {
    title: ['개인정보 처리방침', 'Privacy policy'],
    sections: [
      { h: ['저장하는 정보', 'What is stored'], p: ['상담 신청에 입력한 이름, 회사명, 연락처, 이메일, 상담 내용과 소식지 구독 이메일이 사이트 데이터베이스에 저장됩니다. 포트폴리오 시연 외의 목적으로 쓰지 않으니 실제 정보는 적지 마세요.', 'The name, company, phone, email and details you enter in the contact form, and newsletter emails, are saved in the site database. They are used only for this portfolio, so please do not enter real details.'] },
      { h: ['삭제 방법', 'How to delete it'], p: ['삭제를 원하시면 접수번호나 이메일 주소를 사이트 운영자에게 알려 주세요. 소식지는 메일의 구독 해지 링크로 직접 해지할 수 있습니다.', 'Send the site operator your reference number or email address to have it deleted. You can leave the newsletter with the link in each email.'] },
      { h: ['외부 서비스', 'Third parties'], p: ['글꼴을 불러오기 위해 jsDelivr 와 Google Fonts 에 접속하며, 이 과정에서 접속 IP 가 해당 서비스에 전달될 수 있습니다. 방문자 수를 세기 위해 페이지를 열 때 Abacus 에도 접속하며, 이때도 접속 IP 가 전달될 수 있습니다. 쿠키나 광고 도구는 이 집계에 쓰지 않습니다.', 'Fonts load from jsDelivr and Google Fonts, which may receive your IP address. To count visits, each page load also contacts Abacus, which may receive your IP address. The count uses no cookies or advertising tools.'] },
    ],
  },
};

export function Terms({ type }: { type: TermsType }) {
  const { t } = useLang();
  const doc = DOCS[type];
  return (
    <>
      <PageHeader title={t(...doc.title)} />
      <div className="wrap pb-24">
        <nav aria-label={t('약관 종류', 'Documents')} className="no-print flex flex-wrap gap-2 border-b border-line-200 pb-6">
          {Object.entries(DOCS).map(([key, d]) => (
            <Link key={key} to={`/terms/${key}`} aria-current={key === type ? 'page' : undefined} className={cn('inline-flex min-h-11 items-center border px-4 text-[15px]', key === type ? 'border-teal-700 bg-teal-100 font-bold text-teal-700' : 'border-line-200 text-ink-600 hover:border-navy-800')}>
              {t(...d.title)}
            </Link>
          ))}
        </nav>
        <div className="max-w-[44em]">
          {doc.sections.map((s) => (
            <section key={s.h[0]} className="mt-11">
              <h2 className="text-[22px] font-bold tracking-[-0.02em] text-navy-900">{t(...s.h)}</h2>
              <p className="mt-3 text-[17px] leading-[1.85]">{t(...s.p)}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
