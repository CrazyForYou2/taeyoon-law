'use client';

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, TriangleAlert, X } from 'lucide-react';
import { deleteCms, saveCms, setCmsPublished } from '@/app/admin/cms-actions';
import { AdminFrame, AdminTitle, Switch } from '@/components/admin/AdminFrame';
import { buttonClass, Empty } from '@/components/ui';
import type { AdminSession } from '@/lib/admin';
import { CMS, missingEnglish, type CmsField, type CmsKind, type CmsOption, type CmsRecord, type CmsRow, type CmsValue, type CmsValues, type SubItemInput } from '@/lib/cms';
import { useToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

/* ───────── 목록 ───────── */
export function CmsList({ admin, kind, rows }: { admin: AdminSession; kind: CmsKind; rows: CmsRow[] }) {
  return (
    <AdminFrame admin={admin} current={kind}>
      <List kind={kind} rows={rows} />
    </AdminFrame>
  );
}

function List({ kind, rows }: { kind: CmsKind; rows: CmsRow[] }) {
  const config = CMS[kind];
  const [q, setQ] = useState('');
  const [onlyMissing, setOnlyMissing] = useState(false);
  const missing = rows.filter((r) => r.missingEn.length > 0).length;
  const needle = q.replace(/\s/g, '').toLowerCase();
  const shown = rows.filter((r) => (!onlyMissing || r.missingEn.length > 0) && `${r.title}${r.note}`.replace(/\s/g, '').toLowerCase().includes(needle));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <AdminTitle>{config.label}</AdminTitle>
          <p className="num mt-4 text-ink-600">전체 {rows.length}건, {config.on} {rows.filter((r) => r.isOn).length}건</p>
        </div>
        <Link href={`/admin/${kind}/new`} className={buttonClass('teal')}><Plus size={17} aria-hidden="true" /> {config.one} 추가</Link>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="이름으로 찾기" aria-label={`${config.label} 찾기`} className="field sm:max-w-[320px]" />
        {missing > 0 && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]">
            <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} className="h-5 w-5 accent-teal-700" />
            영문이 빠진 {missing}건만 보기
          </label>
        )}
      </div>
      {shown.length === 0 ? (
        <div className="mt-6"><Empty title="보여 드릴 항목이 없습니다" hint={rows.length ? '찾는 말을 바꾸거나 지워 보세요.' : `‘${config.one} 추가’를 눌러 첫 항목을 만드세요.`} /></div>
      ) : (
        <ul className="mt-6 border-t-2 border-navy-800">{shown.map((row) => <Row key={row.id} kind={kind} row={row} />)}</ul>
      )}
    </>
  );
}

function Row({ kind, row }: { kind: CmsKind; row: CmsRow }) {
  const config = CMS[kind];
  const toast = useToast();
  const [busy, start] = useTransition();
  return (
    <li className="grid items-center gap-x-8 gap-y-1 border-b border-line-200 py-3 md:grid-cols-[minmax(0,1fr)_190px_130px]">
      <Link href={`/admin/${kind}/${row.id}`} className="group block min-h-11 py-1.5">
        <span className={cn('block text-[17px] font-bold leading-normal group-hover:text-teal-700 group-hover:underline group-hover:underline-offset-4', row.isOn ? 'text-navy-900' : 'text-ink-600')}>{row.title}</span>
        {row.missingEn.length > 0 && <span className="mt-0.5 flex items-start gap-1.5 text-[14px] text-burgundy-700"><TriangleAlert size={15} aria-hidden="true" className="mt-1 shrink-0" /> 영문 없음: {row.missingEn.join(', ')}</span>}
      </Link>
      <span className="num text-[15px] text-ink-600">{row.note}</span>
      <Switch
        on={row.isOn}
        label={`${row.title} ${config.on}`}
        onText={config.on}
        offText={config.off}
        disabled={busy}
        onChange={(on) =>
          start(async () => {
            try {
              await setCmsPublished(kind, row.id, on);
              toast(on ? '사이트에 나오도록 했습니다' : '사이트에서 숨겼습니다');
            } catch {
              toast('바꾸지 못했습니다. 새로 고친 뒤 다시 시도해 주세요');
            }
          })
        }
      />
    </li>
  );
}

/* ───────── 편집 ───────── */
export function CmsForm({ admin, kind, record }: { admin: AdminSession; kind: CmsKind; record: CmsRecord }) {
  return (
    <AdminFrame admin={admin} current={kind}>
      <Form kind={kind} record={record} canDelete={admin.role === 'SUPER_ADMIN'} />
    </AdminFrame>
  );
}

function Form({ kind, record, canDelete }: { kind: CmsKind; record: CmsRecord; canDelete: boolean }) {
  const config = CMS[kind];
  const router = useRouter();
  const toast = useToast();
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<CmsValues>(record.values);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [dirty, setDirty] = useState(false);
  const [asking, setAsking] = useState(false);
  const [busy, start] = useTransition();
  const missing = missingEnglish(kind, values);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    // 메뉴나 목록 링크로 나갈 때도 한 번 물어봅니다.
    const ask = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a') : null;
      if (!link || link.target === '_blank' || window.confirm('저장하지 않은 내용이 있습니다. 나가시겠습니까?')) return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('beforeunload', warn);
    document.addEventListener('click', ask, true);
    return () => {
      window.removeEventListener('beforeunload', warn);
      document.removeEventListener('click', ask, true);
    };
  }, [dirty]);

  const set = (key: string, value: CmsValue) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
    setDirty(true);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    start(async () => {
      try {
        const result = await saveCms(kind, record.id, values);
        if (!result.ok) {
          setErrors(result.errors);
          setNotice(result.message);
          window.setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 60);
          return;
        }
        setErrors({});
        setNotice('');
        setDirty(false);
        toast('저장했습니다');
        if (!record.id) router.replace(`/admin/${kind}/${result.id}`);
      } catch {
        setNotice('저장하지 못했습니다. 로그인이 풀렸을 수 있으니, 적은 내용을 복사해 두고 새로 고쳐 주세요');
      }
    });
  };

  const remove = () =>
    start(async () => {
      try {
        await deleteCms(kind, record.id!);
        setDirty(false);
        router.replace(`/admin/${kind}`);
      } catch {
        setNotice('삭제하지 못했습니다. 새로 고친 뒤 다시 시도해 주세요');
      }
    });

  return (
    <form ref={form} onSubmit={submit} noValidate>
      <Link href={`/admin/${kind}`} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-teal-700 hover:underline hover:underline-offset-4">
        <ArrowLeft size={16} aria-hidden="true" /> {config.label} 목록
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
        <AdminTitle>{record.id ? `${config.one} 수정` : `${config.one} 추가`}</AdminTitle>
        {record.id && values.isPublished === true && (
          <a href={config.publicPath(String(record.values.slug))} target="_blank" rel="noreferrer" className={buttonClass('outline')}>사이트에서 보기</a>
        )}
      </div>
      {missing.length > 0 && (
        <p className="mt-6 flex items-start gap-2.5 border-l-2 border-burgundy-700 bg-surface-50 px-5 py-4 text-[15px]">
          <TriangleAlert size={18} aria-hidden="true" className="mt-1 shrink-0 text-burgundy-700" />
          <span><b className="text-burgundy-700">영문이 비어 있습니다: {missing.join(', ')}.</b> 저장할 수는 있지만 영문 페이지에 국문이 그대로 나옵니다.</span>
        </p>
      )}

      <div className="mt-8 border-t-2 border-navy-800">
        {config.fields.map((field) => (
          <div key={field.key} className="grid gap-x-12 gap-y-3 border-b border-line-200 py-7 lg:grid-cols-[220px_minmax(0,1fr)]">
            <div>
              <p className="font-bold text-navy-900">{field.label}{!field.optional && field.type !== 'check' && <span className="text-burgundy-700"> *</span>}</p>
              {field.hint && <p className="mt-1 text-[14px] leading-[1.6] text-ink-600">{field.hint}</p>}
            </div>
            <Control field={field} values={values} errors={errors} set={set} options={record.options} />
          </div>
        ))}
      </div>

      <div className="sticky bottom-0 z-20 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-line-200 bg-white py-4">
        <button type="submit" disabled={busy} className={buttonClass('teal', 'min-w-[120px] disabled:opacity-60')}>{busy ? '처리하는 중' : '저장'}</button>
        <p role="alert" className="text-[15px] font-semibold text-burgundy-700">{notice}</p>
        {record.id && canDelete && (
          <div className="ml-auto flex items-center gap-2">
            {asking ? (
              <>
                <span className="text-[15px] max-sm:hidden">되돌릴 수 없습니다. 삭제할까요?</span>
                <button type="button" disabled={busy} onClick={remove} className={buttonClass('burgundy')}>삭제</button>
                <button type="button" disabled={busy} onClick={() => setAsking(false)} className={buttonClass('outline')}>취소</button>
              </>
            ) : (
              <button type="button" onClick={() => setAsking(true)} className="min-h-12 px-3 text-[15px] text-ink-600 underline underline-offset-4 hover:text-burgundy-700">삭제하기</button>
            )}
          </div>
        )}
      </div>
    </form>
  );
}

interface ControlProps {
  field: CmsField;
  values: CmsValues;
  errors: Record<string, string>;
  set: (key: string, value: CmsValue) => void;
  options: CmsRecord['options'];
}

function Control({ field, values, errors, set, options }: ControlProps) {
  const { key, label, type } = field;

  if (field.pair) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {(['Ko', 'En'] as const).map((side) => (
          <Input key={side} field={field} name={`${key}${side}`} label={`${label} ${side === 'Ko' ? '국문' : '영문'}`} caption={side === 'Ko' ? '국문' : '영문'} lang={side === 'Ko' ? 'ko' : 'en'} value={String(values[`${key}${side}`])} error={errors[`${key}${side}`]} onChange={(v) => set(`${key}${side}`, v)} />
        ))}
      </div>
    );
  }
  if (type === 'check') {
    return <Switch on={values[key] === true} label={label} onText="켜짐" offText="꺼짐" onChange={(on) => set(key, on)} />;
  }
  if (type === 'relation') {
    return <Relation label={label} options={options[field.relation!]} value={values[key] as string[]} error={errors[key]} onChange={(v) => set(key, v)} />;
  }
  if (type === 'subitems') {
    return <SubItems value={values[key] as SubItemInput[]} error={errors[key]} onChange={(v) => set(key, v)} />;
  }
  return (
    <div className={cn(type !== 'image' && 'max-w-[460px]')}>
      <Input field={field} name={key} label={label} value={String(values[key])} error={errors[key]} onChange={(v) => set(key, v)} />
    </div>
  );
}

function Fault({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} className="mt-1.5 text-[14px] font-semibold text-burgundy-700">{message}</p> : null;
}

interface InputProps {
  field: CmsField;
  name: string;
  label: string;
  caption?: string;
  lang?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

function Input({ field, name, label, caption, lang, value, error, onChange }: InputProps) {
  const common = {
    id: `cms-${name}`,
    name,
    lang,
    value,
    className: 'field',
    'aria-label': label,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `cms-${name}-error` : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  const area = field.type === 'textarea' || field.type === 'lines';
  return (
    <div>
      {caption && <span className="mb-1.5 block text-[14px] text-ink-600" aria-hidden="true">{caption}</span>}
      {area ? (
        <textarea {...common} rows={field.tall ? 12 : field.type === 'lines' ? 5 : 3} />
      ) : field.type === 'select' ? (
        <select {...common}>{field.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
      ) : field.type === 'image' ? (
        <div className="flex flex-wrap items-start gap-5">
          <div className="h-[150px] w-[120px] shrink-0 bg-teal-100">{value && <img key={value} src={value} alt="미리보기" className="h-full w-full object-cover" />}</div>
          <div className="min-w-0 flex-1 basis-[260px]">
            <input {...common} type="text" />
            <p className="mt-2 text-[14px] text-ink-600">프로젝트의 <code>public</code> 폴더에 사진을 넣고 <code>/images/…</code> 주소를 적거나, https:// 주소를 적습니다.</p>
          </div>
        </div>
      ) : (
        <input {...common} type={field.type === 'date' ? 'date' : 'text'} inputMode={field.type === 'number' ? 'numeric' : undefined} />
      )}
      <Fault id={`cms-${name}-error`} message={error} />
    </div>
  );
}

function Relation({ label, options, value, error, onChange }: { label: string; options: CmsOption[]; value: string[]; error?: string; onChange: (ids: string[]) => void }) {
  return (
    <fieldset aria-invalid={error ? true : undefined} tabIndex={error ? -1 : undefined}>
      <legend className="sr-only">{label}</legend>
      <div className="grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
        {options.map((o) => {
          const rank = value.indexOf(o.id);
          return (
            <label key={o.id} className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" checked={rank >= 0} onChange={(e) => onChange(e.target.checked ? [...value, o.id] : value.filter((id) => id !== o.id))} className="h-5 w-5 shrink-0 accent-teal-700" />
              <span className={cn(rank >= 0 && 'font-semibold text-navy-900')}>{o.label}</span>
            </label>
          );
        })}
      </div>
      <Fault id="cms-relation-error" message={error} />
    </fieldset>
  );
}

const BLANK: SubItemInput = { titleKo: '', descriptionKo: '', titleEn: '', descriptionEn: '' };

function SubItems({ value, error, onChange }: { value: SubItemInput[]; error?: string; onChange: (items: SubItemInput[]) => void }) {
  const patch = (index: number, change: Partial<SubItemInput>) => onChange(value.map((item, i) => (i === index ? { ...item, ...change } : item)));
  return (
    <div>
      <ol className="space-y-6">
        {value.map((item, i) => (
          <li key={i} className="grid gap-x-5 gap-y-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px]">
            {(['Ko', 'En'] as const).map((side) => (
              <div key={side} className="space-y-2" lang={side.toLowerCase()}>
                <input className="field" value={item[`title${side}`]} onChange={(e) => patch(i, { [`title${side}`]: e.target.value })} placeholder={side === 'Ko' ? '업무 이름' : 'Title'} aria-label={`세부 업무 ${i + 1} 이름 ${side === 'Ko' ? '국문' : '영문'}`} aria-invalid={error && side === 'Ko' && !item.titleKo ? true : undefined} />
                <textarea className="field" rows={3} value={item[`description${side}`]} onChange={(e) => patch(i, { [`description${side}`]: e.target.value })} placeholder={side === 'Ko' ? '설명' : 'Description'} aria-label={`세부 업무 ${i + 1} 설명 ${side === 'Ko' ? '국문' : '영문'}`} aria-invalid={error && side === 'Ko' && !item.descriptionKo ? true : undefined} />
              </div>
            ))}
            <button type="button" onClick={() => onChange(value.filter((_, n) => n !== i))} aria-label={`세부 업무 ${i + 1} 빼기`} className="flex h-11 w-11 items-center justify-center text-ink-600 hover:text-burgundy-700"><X size={20} /></button>
          </li>
        ))}
      </ol>
      <Fault id="cms-subitems-error" message={error} />
      <button type="button" onClick={() => onChange([...value, BLANK])} className={buttonClass('outline', 'mt-5')}><Plus size={16} aria-hidden="true" /> 세부 업무 추가</button>
    </div>
  );
}
