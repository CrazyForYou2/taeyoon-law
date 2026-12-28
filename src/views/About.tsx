'use client';

import { ArrowLeft, Printer } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { Link, useRouter } from '@/lib/router';
import type { MemberView } from '@/types/site';
import { buttonClass, ButtonLink, PageHeader, SectionTitle } from '@/components/ui';
import { LocationMap } from '@/components/visuals/LocationMap';
import { Portrait } from '@/components/visuals/Portrait';
import { Skyline } from '@/components/visuals/Skyline';

const HISTORY: [number, string, string][] = [
  [2026, '설립 10주년, 성동구 연무장길로 사무소 확장 이전', 'Tenth anniversary and move to Yeonmujang-gil, Seongdong-gu'],
  [2025, '개인정보·데이터 자문을 기업자문 분야에 신설', 'Privacy and data advice added to the corporate practice'],
  [2023, '정기 소식지 <태윤 조달·공정 리포트> 창간', 'First issue of the Procurement & Competition Report'],
  [2021, '송무 그룹 확대, 정도현 파트너와 오재훈 전문위원 합류', 'Disputes group expanded; Dohyun Jung and Jaehoon Oh join'],
  [2020, '규제기관 출신 전문위원 제도 도입', 'Adviser programme launched with former regulators'],
  [2019, '공공조달 전담팀 출범', 'Dedicated public procurement team formed'],
  [2016, '강태윤·서지원 변호사가 법률사무소 태윤 설립', 'Taeyoon Kang and Jiwon Seo found Taeyoon Law'],
];

export function About({ members }: { members: MemberView[] }) {
  const { t, f } = useLang();

  const strengths = [
    {
      image: '/images/about/meeting.jpg',
      title: t('처음 만난 변호사가 끝까지 갑니다', 'The attorney you meet is the one who stays'),
      body: t('상담한 변호사가 서면을 쓰고 법정에 섭니다. 담당자가 바뀌어 같은 이야기를 다시 하실 일이 없습니다.', 'The attorney you first meet writes the briefs and appears in court. You never have to tell the story twice.'),
    },
    {
      image: '/images/about/corridor.jpg',
      title: t('상대의 자리에서 먼저 봅니다', 'We look from the other side first'),
      body: t('규제와 발주 실무를 경험한 전문위원이 상대 기관의 판단 기준으로 자료를 먼저 검토합니다.', 'Advisers who have worked in regulation and public tendering review your file by the standards the agency will use.'),
    },
    {
      image: '/images/about/writing.jpg',
      title: t('결론을 첫 장에 적습니다', 'The conclusion goes on page one'),
      body: t('결론과 선택지, 위험의 크기를 첫 장에 담습니다. 경영진이 바로 결정할 수 있어야 좋은 의견입니다.', 'Page one gives the conclusion, the options and the size of each risk. Good advice lets management decide at once.'),
    },
  ];

  const words: Record<string, string> = {
    'taeyoon-kang': t('불리한 사실을 가장 먼저 찾는 변호사가, 가장 단단한 전략을 세웁니다.', 'The attorney who finds the bad facts first builds the strongest strategy.'),
    'jiwon-seo': t('회사 안에서 일해 봤기에, 의견서 한 줄이 어떤 결정을 움직이는지 압니다.', 'I have worked inside a company. I know which decision a single line of advice can move.'),
  };
  const founders = members.filter((m) => words[m.slug]);

  return (
    <>
      <header className="on-dark relative flex min-h-[520px] items-end overflow-hidden bg-navy-950 text-white md:min-h-[640px]">
        <img src={'/images/about/pillar.jpg'} alt="" className="absolute inset-0 h-full w-full object-cover object-[40%_60%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/55 to-navy-950/25" />
        <div className="wrap relative pb-12 pt-32 md:pb-20">
          <p className="text-[18px] font-semibold text-white/90">{t('태윤 소개', 'About Taeyoon')}</p>
          <h1 className="mt-3 text-[38px] font-bold leading-[1.25] tracking-[-0.035em] md:text-[68px] md:leading-[1.2]">
            {t('큰 믿음은', 'Great trust begins')}<br />{t('정확한 말에서 시작됩니다', 'with accurate words')}
          </h1>
          <p className="mt-6 max-w-[34em] text-[17px] leading-[1.8] text-white/90 md:text-[19px]">
            {t('법률사무소 태윤은 2016년부터 기업의 복잡한 분쟁을 명쾌한 전략으로 풀어 왔습니다.', 'Since 2016, Taeyoon Law has brought clear strategy to complex corporate disputes.')}
          </p>
        </div>
      </header>

      <section className="wrap grid gap-x-20 gap-y-8 py-20 md:py-32 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <h2 className="text-[29px] font-bold leading-[1.45] tracking-[-0.03em] text-navy-900 md:text-[44px] md:leading-[1.4] lg:text-[36px] xl:text-[44px]">
          {t('“이길 수 있습니다”보다', 'Before “we can win,”')}<br />{t('“여기까지가 사실입니다”를', 'we tell you')}<br />{t('먼저 말씀드립니다', '“this much is fact.”')}
        </h2>
        <div className="max-w-[36em] space-y-5 text-[17px] leading-[1.9] text-ink-600 lg:pt-3">
          <p>{t('분쟁 앞에서 가장 듣고 싶은 말은 “괜찮습니다”일 것입니다. 그래서 저희는 그 말을 아낍니다. 기록을 끝까지 읽고, 불리한 사실까지 확인한 다음에 드려야 믿을 수 있는 말이 되기 때문입니다.', 'In a dispute, “it will be fine” is what everyone hopes to hear. We are sparing with those words. They are worth something only after the record has been read to the end and the bad facts have been checked.')}</p>
          <p>{t('듣기 좋은 전망 대신 판단할 근거를 드립니다. 결정은 의뢰인의 몫이고, 그 결정이 흔들리지 않게 받치는 것이 저희의 일입니다.', 'Instead of a pleasant forecast, we give you grounds for judgment. The decision is yours. Our work is to keep it standing.')}</p>
          <div className="pt-3"><ButtonLink to="/about/location" arrow>{t('오시는 길', 'Location')}</ButtonLink></div>
        </div>
      </section>

      <section className="wrap">
        <ul className="grid gap-x-8 gap-y-14 lg:grid-cols-3">
          {strengths.map((s) => (
            <li key={s.title} className="grid gap-x-8 gap-y-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center lg:block">
              <img src={s.image} alt="" loading="lazy" className="aspect-[4/3] w-full bg-navy-900 object-cover" />
              <div className="lg:mt-7">
                <h2 className="text-[23px] font-bold leading-snug tracking-[-0.025em] text-navy-900">{s.title}</h2>
                <p className="mt-3 text-[17px] leading-[1.8] text-ink-600">{s.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="on-dark relative mt-20 overflow-hidden bg-navy-950 text-white md:mt-28">
        <div className="absolute inset-0 opacity-45" aria-hidden="true"><Skyline /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/80 to-navy-950/20" />
        <div className="wrap relative grid items-center gap-x-20 gap-y-12 py-20 md:py-32 lg:grid-cols-[auto_minmax(0,1fr)]">
          <p lang="zh-Hant" className="whitespace-nowrap font-hanja text-[27vw] font-bold leading-none tracking-[-0.02em] md:text-[200px]">泰允</p>
          <div className="max-w-[34em]">
            <dl className="space-y-4 text-[18px]">
              <div className="flex gap-5"><dt className="w-20 shrink-0 font-bold">{t('클 태', '泰 Tae')}</dt><dd className="text-white/85">{t('흔들리지 않는 기준', 'A standard that does not waver')}</dd></div>
              <div className="flex gap-5"><dt className="w-20 shrink-0 font-bold">{t('진실로 윤', '允 Yoon')}</dt><dd className="text-white/85">{t('진실된 신뢰', 'Trust built on truth')}</dd></div>
            </dl>
            <p className="mt-8 text-[17px] leading-[1.9] text-white/85">
              {t(
                '태윤이라는 이름에는 크고 바른 기준 위에서 진실하게 일하겠다는 약속이 담겨 있습니다. 유리한 말보다 정확한 말을 먼저 드리고, 정확한 사실 위에 전략을 세웁니다.',
                'Our name is a promise to work truthfully on a large and steady foundation. We tell you what is accurate before what is agreeable, and build strategy on facts.',
              )}
            </p>
            <p className="mt-8 border-t border-white/25 pt-6 font-latin text-[20px] font-semibold">Trust, Accuracy, Strategy</p>
          </div>
        </div>
      </section>

      {founders.length > 0 && (
        <section className="wrap pt-20 md:pt-28">
          <SectionTitle>{t('두 대표변호사가 지키는 원칙', 'What our two founders hold to')}</SectionTitle>
          <div className="mt-10 grid gap-x-16 gap-y-14 border-t-2 border-navy-800 pt-10 lg:grid-cols-2">
            {founders.map((p) => (
              <figure key={p.id} className="grid grid-cols-[112px_minmax(0,1fr)] gap-x-6 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-x-9">
                <Portrait src={p.photoUrl} name={f(p, 'name')} />
                <div className="flex flex-col">
                  <blockquote className="text-[20px] font-bold leading-[1.6] tracking-[-0.025em] text-navy-900 md:text-[24px]">{words[p.slug]}</blockquote>
                  <figcaption className="mt-auto pt-6">
                    <Link to={`/professionals/${p.slug}`} className="inline-flex min-h-11 flex-wrap items-baseline gap-x-2 text-[17px] font-bold text-navy-900 underline-offset-4 hover:text-teal-700 hover:underline">
                      {f(p, 'name')} <span className="text-[15px] font-normal text-ink-600">{f(p, 'position')}</span>
                    </Link>
                  </figcaption>
                </div>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="wrap py-20 md:py-28">
        <SectionTitle>{t('연혁', 'History')} <span className="num font-medium text-ink-600">2016–2026</span></SectionTitle>
        <ol className="mt-10 border-t-2 border-navy-800">
          {HISTORY.map(([year, ko, en]) => (
            <li key={year} className="grid gap-x-10 border-b border-line-200 py-6 sm:grid-cols-[160px_minmax(0,1fr)] sm:items-baseline">
              <span className="num text-[26px] font-bold tracking-[-0.02em] text-navy-900">{year}</span>
              <span className="text-[17px]">{t(ko, en)}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line-200 bg-surface-50">
        <div className="wrap flex flex-col gap-8 py-16 md:py-20 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-[28px] font-bold leading-[1.4] tracking-[-0.03em] text-navy-900 md:text-[38px]">{t('복잡할수록, 먼저 정리해 드립니다', 'The more complex it is, the sooner we sort it out')}</h2>
            <p className="mt-3 text-[17px] text-ink-600">{t('지금 가진 자료와 상황만 알려 주세요. 무엇부터 해야 할지 말씀드리겠습니다.', 'Tell us what you have and where things stand. We will tell you what to do first.')}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <ButtonLink to="/contact" variant="solid" arrow>{t('상담 신청', 'Request a consultation')}</ButtonLink>
            <ButtonLink to="/professionals">{t('구성원 보기', 'Meet the team')}</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}

export function LocationPage({ printMode }: { printMode: boolean }) {
  const { t } = useLang();
  const { navigate } = useRouter();

  const transport = [
    { name: t('지하철', 'Subway'), text: t('2호선 성수역 4번 출구에서 연무장길 방향으로 약 6분 걸어오시면 됩니다.', 'Line 2, Seongsu Station, Exit 4. Walk about 6 minutes toward Yeonmujang-gil.') },
    { name: t('버스', 'Bus'), text: t('성수역 정류장에서 내리신 뒤 약 5분 걸어오시면 됩니다.', 'Get off at the Seongsu Station stop and walk about 5 minutes.') },
    { name: t('자가용', 'By car'), text: t('태윤빌딩 지하 주차장을 이용하실 수 있으며, 상담 고객께는 2시간 무료 주차를 제공합니다.', 'Park under the Taeyoon Building. Two hours are free for clients.') },
    { name: t('운영 시간', 'Hours'), text: t('평일 09:00~18:00 (점심시간 12:00~13:00). 방문 전에 예약해 주세요.', 'Weekdays 09:00 to 18:00, closed 12:00 to 13:00. Please book before visiting.') },
  ];

  return (
    <div className={printMode ? 'pt-6' : ''}>
      {printMode && (
        <div className="no-print wrap flex justify-between gap-3">
          <button type="button" className={buttonClass('outline')} onClick={() => navigate('/about/location')}><ArrowLeft size={16} />{t('일반 화면으로', 'Exit print view')}</button>
          <button type="button" className={buttonClass('solid')} onClick={() => window.print()}><Printer size={16} />{t('인쇄하기', 'Print')}</button>
        </div>
      )}
      <PageHeader title={t('오시는 길', 'Location')} lead={t('서울특별시 성동구 연무장길 00, 태윤빌딩 8층', '8F Taeyoon Building, 00 Yeonmujang-gil, Seongdong-gu, Seoul')}>
        {!printMode && <ButtonLink to="/about/location?print=1">{t('인쇄 전용 보기', 'Print view')}</ButtonLink>}
      </PageHeader>
      <div className="wrap pb-24">
        <LocationMap />
        <dl className="mt-12 border-t-2 border-navy-800">
          {transport.map((row) => (
            <div key={row.name} className="grid gap-x-10 gap-y-1 border-b border-line-200 py-5 sm:grid-cols-[160px_minmax(0,1fr)]">
              <dt className="text-[18px] font-bold text-navy-900">{row.name}</dt>
              <dd>{row.text}</dd>
            </div>
          ))}
        </dl>
        <p className="num mt-6 text-navy-900">TEL 02-6000-1000 &nbsp; FAX 02-6000-1099</p>
        <p className="mt-2 text-[14px] text-ink-600">{t('주소, 약도, 연락처는 모두 포트폴리오용 가상 정보입니다.', 'The address, map and phone numbers are fictional portfolio data.')}</p>
      </div>
    </div>
  );
}
