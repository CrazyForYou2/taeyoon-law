'use client';

import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { MemberView, PracticeView } from '@/types/site';
import { useLang } from '@/lib/i18n';
import { useRouter } from '@/lib/router';
import { useToast } from '@/lib/toast';
import { copyText, isEmail } from '@/lib/utils';
import { buttonClass, ButtonLink, PageHeader } from '@/components/ui';

const EMPTY = { practiceId: '', professionalId: '', name: '', company: '', phone: '', email: '', subject: '', message: '', consent: false };
type Form = typeof EMPTY;
type Errors = Partial<Record<keyof Form, string>>;

export function Contact({ practices, members }: { practices: PracticeView[]; members: MemberView[] }) {
  const { t, f } = useLang();
  const { query } = useRouter();
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const preset = practices.find((p) => p.slug === query.get('practice'));
  const presetMember = members.find((m) => m.slug === query.get('professional'));
  const [form, setForm] = useState<Form>({ ...EMPTY, practiceId: preset?.id ?? '', professionalId: presetMember?.id ?? '' });
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<'' | 'limit' | 'error'>('');
  const trap = useRef<HTMLInputElement>(null);

  const people = members.filter((m) => !form.practiceId || m.practices.some((p) => p.id === form.practiceId));

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((prev) => ({ ...prev, [key]: value, ...(key === 'practiceId' && !members.some((m) => m.id === prev.professionalId && m.practices.some((p) => p.id === value)) ? { professionalId: '' } : {}) }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!form.practiceId) e.practiceId = t('상담 분야를 선택해 주세요', 'Choose a practice area');
    if (!form.name.trim()) e.name = t('이름을 입력해 주세요', 'Enter your name');
    if (form.phone.replace(/\D/g, '').length < 9) e.phone = t('연락받으실 전화번호를 입력해 주세요', 'Enter a phone number');
    if (!isEmail(form.email)) e.email = t('이메일 주소를 확인해 주세요', 'Check the email address');
    if (!form.subject.trim()) e.subject = t('제목을 입력해 주세요', 'Enter a subject');
    if (form.message.trim().length < 10) e.message = t('상담 내용을 10자 이상 적어 주세요', 'Write at least 10 characters');
    if (!form.consent) e.consent = t('접수하려면 동의가 필요합니다', 'Consent is required to submit');
    return e;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    const first = Object.keys(EMPTY).find((k) => found[k as keyof Form]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#inq-${first}`)?.focus();
      return;
    }
    setBusy(true);
    setFailed('');
    try {
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          practiceAreaId: form.practiceId,
          preferredMemberId: form.professionalId || null,
          clientName: form.name,
          companyName: form.company,
          phone: form.phone,
          email: form.email,
          subject: form.subject,
          message: form.message,
          privacyAgreed: form.consent,
          website: trap.current?.value ?? '',
        }),
      });
      if (res.status === 429) {
        setFailed('limit');
        return;
      }
      const data = (await res.json()) as { referenceNo?: string };
      if (!res.ok || !data.referenceNo) throw new Error('consultation failed');
      setDone(data.referenceNo);
      setForm(EMPTY);
      window.scrollTo({ top: 0 });
    } catch {
      setFailed('error');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="wrap py-20 md:py-28">
        <div className="mx-auto max-w-[640px] border-t-2 border-navy-800 pt-10">
          <h1 className="text-[32px] font-bold leading-snug tracking-[-0.025em] text-navy-900 md:text-[42px]" role="status">{t('상담 신청이 접수되었습니다', 'Your request has been received')}</h1>
          <p className="mt-8 text-ink-600">{t('접수번호', 'Reference number')}</p>
          <p className="num text-[40px] font-bold leading-tight tracking-[-0.02em] text-burgundy-700 md:text-[52px]">{done}</p>
          <p className="mt-8 text-[17px]">
            {t(
              '포트폴리오 사이트이므로 실제 상담은 진행되지 않습니다. 접수 내용은 관리자 화면에서 확인할 수 있습니다.',
              'This is a portfolio site, so no consultation will take place. The request appears in the admin screen.',
            )}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <button type="button" className={buttonClass('solid')} onClick={async () => toast((await copyText(done)) ? t('접수번호를 복사했습니다', 'Reference number copied') : t('복사하지 못했습니다', 'Could not copy'))}>{t('접수번호 복사', 'Copy number')}</button>
            <ButtonLink to="/">{t('홈으로', 'Go home')}</ButtonLink>
            <button type="button" className={buttonClass('outline')} onClick={() => setDone(null)}>{t('새로 신청하기', 'New request')}</button>
          </div>
        </div>
      </div>
    );
  }

  const input = (key: 'name' | 'company' | 'phone' | 'email' | 'subject') => ({
    id: `inq-${key}`,
    className: 'field',
    value: form[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `inq-${key}-error` : undefined,
  });

  return (
    <>
      <PageHeader title={t('상담 신청', 'Contact us')} lead={t('남겨 주신 내용은 비공개로 접수되며 담당 변호사만 확인합니다. 평일 기준 하루 안에 연락드립니다.', 'Your request is confidential and seen only by the attorney in charge. We reply within one business day.')} />
      <div className="wrap grid gap-14 pb-24 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-20">
        <form ref={formRef} onSubmit={submit} noValidate className="grid gap-x-6 gap-y-7 border-t-2 border-navy-800 pt-9 md:grid-cols-2">
          <Field id="practiceId" label={t('상담 분야', 'Practice area')} required error={errors.practiceId}>
            <select id="inq-practiceId" className="field" value={form.practiceId} onChange={(e) => set('practiceId', e.target.value)} aria-invalid={Boolean(errors.practiceId)}>
              <option value="">{t('선택해 주세요', 'Select')}</option>
              {practices.map((p) => <option key={p.id} value={p.id}>{f(p, 'title')}</option>)}
            </select>
          </Field>
          <Field id="professionalId" label={t('희망 담당자', 'Preferred contact')}>
            <select id="inq-professionalId" className="field" value={form.professionalId} onChange={(e) => set('professionalId', e.target.value)}>
              <option value="">{t('태윤에 맡기기', 'Let Taeyoon choose')}</option>
              {people.map((p) => <option key={p.id} value={p.id}>{`${f(p, 'name')} ${f(p, 'position')}`}</option>)}
            </select>
          </Field>
          <Field id="name" label={t('이름', 'Name')} required error={errors.name}><input {...input('name')} autoComplete="name" /></Field>
          <Field id="phone" label={t('연락처', 'Phone')} required error={errors.phone}><input {...input('phone')} type="tel" autoComplete="tel" placeholder="010-0000-0000" /></Field>
          <Field id="company" label={t('회사명', 'Company')}><input {...input('company')} autoComplete="organization" /></Field>
          <Field id="email" label={t('이메일', 'Email')} required error={errors.email}><input {...input('email')} type="email" autoComplete="email" placeholder="name@company.com" /></Field>
          <Field id="subject" label={t('제목', 'Subject')} required error={errors.subject} wide><input {...input('subject')} /></Field>
          <Field id="message" label={t('상담 내용', 'Details')} required error={errors.message} wide>
            <textarea id="inq-message" className="field min-h-[200px]" value={form.message} onChange={(e) => set('message', e.target.value)} aria-invalid={Boolean(errors.message)} placeholder={t('언제, 누구와, 어떤 일이 있었는지 아는 만큼 적어 주세요.', 'Tell us what happened, when and with whom.')} />
          </Field>
          <div className="md:col-span-2">
            <label className="flex items-start gap-3 bg-surface-50 p-5">
              <input id="inq-consent" type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} aria-invalid={Boolean(errors.consent)} className="mt-1 h-5 w-5 shrink-0 accent-teal-700" />
              <span>
                <span className="font-semibold text-navy-900">{t('비밀유지 및 개인정보 수집에 동의합니다 (필수)', 'I agree to the confidentiality and privacy terms (required)')}</span>
                <span className="mt-1 block text-[15px] text-ink-600">{t('상담 목적으로만 쓰고 의뢰인의 허락 없이 제삼자에게 알리지 않습니다.', 'Used only for consultation and never shared without your permission.')}</span>
              </span>
            </label>
            {errors.consent && <p className="mt-2 text-[15px] text-burgundy-700" role="alert">{errors.consent}</p>}
          </div>
          <div className="hidden" aria-hidden="true">
            <label>Website<input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <div className="md:col-span-2">
            {failed === 'limit' && <p role="alert" className="mb-4 text-burgundy-700">{t('짧은 시간에 신청이 너무 많았습니다. 입력한 내용은 그대로 있으니 한 시간 뒤에 다시 눌러 주세요.', 'Too many requests in a short time. Your entries are kept, so please try again in an hour.')}</p>}
            {failed === 'error' && <p role="alert" className="mb-4 text-burgundy-700">{t('접수하지 못했습니다. 입력한 내용은 그대로 있으니 잠시 후 다시 눌러 주세요.', 'We could not submit your request. Your entries are kept, so please try again shortly.')}</p>}
            <button type="submit" disabled={busy} className={buttonClass('solid', 'min-h-14 w-full text-[17px] md:w-auto md:px-12')}>{t('상담 신청하기', 'Submit request')}</button>
          </div>
        </form>

        <aside className="space-y-8 lg:pt-9">
          <div className="border-l-2 border-burgundy-700 pl-5">
            <h2 className="font-bold text-navy-900">{t('실제 정보를 적지 마세요', 'Please do not enter real details')}</h2>
            <p className="mt-2 text-[15px] text-ink-600">{t('포트폴리오 사이트이며 실제 상담은 진행되지 않습니다. 입력한 내용은 사이트 데이터베이스에 저장됩니다.', 'This is a portfolio site and no consultation will take place. Entries are saved in the site database.')}</p>
          </div>
          <div>
            <h2 className="font-bold text-navy-900">{t('전화 상담', 'By phone')}</h2>
            <p className="num mt-1 text-[24px] font-bold text-navy-900"><a href="tel:02-6000-1000">02-6000-1000</a></p>
            <p className="text-[15px] text-ink-600">{t('평일 09:00~18:00 (가상 번호)', 'Weekdays 09:00 to 18:00 (fictional)')}</p>
          </div>
        </aside>
      </div>
    </>
  );
}

function Field({ id, label, required, error, wide, children }: { id: string; label: string; required?: boolean; error?: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? 'md:col-span-2' : undefined}>
      <label htmlFor={`inq-${id}`} className="mb-2 block font-semibold text-navy-900">
        {label} {required && <span className="text-burgundy-700" aria-hidden="true">*</span>}
      </label>
      {children}
      {error && <p id={`inq-${id}-error`} role="alert" className="mt-2 text-[15px] text-burgundy-700">{error}</p>}
    </div>
  );
}
