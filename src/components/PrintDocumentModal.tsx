import { useEffect } from 'react';
import { Bus, MapPin, Phone, Printer, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useEntityPhotos } from '../lib/mediaStorage';
import type { PrintDocumentPayload, SchoolProfile } from '../types/school';
import { EntityAvatar } from './EntityAvatar';
import { NeuronButton } from './NeuronButton';
import { SchoolLogoMark } from './SchoolLogoMark';

export interface PrintDocumentModalProps {
  payload: PrintDocumentPayload | null;
  schoolProfile: SchoolProfile;
  onClose: () => void;
}

function BarcodeGraphic({ seed }: { seed: string }) {
  const widths = seed
    .split('')
    .slice(0, 28)
    .map((ch, idx) => ((ch.charCodeAt(0) + idx * 7) % 3) + 1);

  return (
    <div className="flex h-8 items-end gap-[2px]" aria-hidden="true">
      {widths.map((w, idx) => (
        <span
          key={`${seed}-${idx}`}
          style={{ width: `${w}px`, height: idx % 4 === 0 ? '100%' : '82%' }}
          className="bg-slate-900"
        />
      ))}
    </div>
  );
}

function DocumentLetterhead({
  profile,
  docType,
  refNumber,
}: {
  profile: SchoolProfile;
  docType: string;
  refNumber: string;
}) {
  const { b, n, localizeValue } = useLanguage();
  return (
    <div className="flex flex-col justify-between gap-4 border-b-2 border-slate-900 pb-4 sm:flex-row sm:items-start">
      <div className="flex items-start gap-3">
        <SchoolLogoMark profile={profile} size="md" />
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {localizeValue(profile.name)}
          </h3>
          <p className="text-xs font-medium text-slate-600">{localizeValue(profile.tagline)}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{localizeValue(profile.address)}</span>
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="font-mono">{n(profile.phone)}</span>
            </span>
          </p>
        </div>
      </div>

      <div className="shrink-0 text-left sm:text-right">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">{docType}</p>
        <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
          {n(refNumber)}
        </p>
        <p className="mt-0.5 font-mono text-xs text-slate-500">
          {b('Session', 'শিক্ষাবর্ষ')} {n(profile.academicYear)} · {n(profile.schoolCode)}
        </p>
      </div>
    </div>
  );
}

export function PrintDocumentModal({
  payload,
  schoolProfile,
  onClose,
}: PrintDocumentModalProps) {
  const photos = useEntityPhotos();
  const { b, n, t, formatCurrency, formatGPA, formatGrade, formatPercent, localizeValue } =
    useLanguage();

  useEffect(() => {
    if (!payload) {
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [payload, onClose]);

  if (!payload) {
    return null;
  }

  const documentTitle =
    payload.kind === 'id-card'
      ? `${localizeValue(payload.roleLabel)} ${b('ID Card', 'পরিচয়পত্র')} · ${localizeValue(payload.personName)}`
      : payload.kind === 'receipt'
        ? `${b('Fee Receipt', 'বেতন ও ফি রসিদ')} · ${n(payload.invoice.invoiceNumber)}`
        : payload.kind === 'payslip'
          ? `${b('Payroll Statement', 'বেতন বিবরণী')} · ${localizeValue(payload.staff.name)}`
          : payload.kind === 'transcript'
            ? `${b('Academic Report Card', 'একাডেমিক নম্বরপত্র')} · ${localizeValue(payload.report.studentName)}`
            : `${b('Bus Route Manifest', 'পরিবহন রুট তালিকা')} · ${localizeValue(payload.route.routeName)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={documentTitle}
      className="print-sheet-wrapper fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4"
    >
      <div
        onClick={onClose}
        className="ui-modal-backdrop no-print fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="ui-modal-panel theme-surface-card print-sheet-card relative z-10 max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl p-4 shadow-2xl animate-fade-in-up sm:p-6 motion-reduce:animate-none">
        {/* Modal Chrome Toolbar */}
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--theme-border)] pb-4">
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-base font-semibold text-[var(--theme-text)]">
              {documentTitle}
            </h2>
            <p className="text-xs text-[var(--theme-text-subtle)]">
              {b(
                'Print-ready document formatted for PDF export or physical card printing',
                'পিডিএফ সংরক্ষণ বা মুদ্রণের জন্য প্রস্তুত প্রাতিষ্ঠানিক নথি'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <NeuronButton variant="emerald" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{b('Print / Save PDF', 'মুদ্রণ / পিডিএফ')}</span>
            </NeuronButton>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('common.close')}
              className="flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
            >
              <X className="h-5 w-5 sm:h-4 sm:w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* White Paper Printable Sheet */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm sm:p-8">
          {payload.kind === 'id-card' ? (
            <div className="mx-auto grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Front of ID Card */}
              <div className="flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-md">
                <div className="bg-slate-900 px-4 py-3 text-white">
                  <div className="flex items-center gap-2.5">
                    <SchoolLogoMark profile={schoolProfile} size="xs" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold leading-tight">
                        {localizeValue(schoolProfile.name)}
                      </p>
                      <p className="truncate text-xs text-slate-300">
                        {localizeValue(schoolProfile.address)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center px-5 py-5 text-center">
                  <span className="mb-3 rounded-md bg-emerald-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-widest text-emerald-900">
                    {localizeValue(payload.roleLabel)} {b('Campus Pass', 'ক্যাম্পাস পরিচয়পত্র')}
                  </span>

                  <EntityAvatar
                    entityId={payload.entityId}
                    name={payload.personName}
                    size="xl"
                    tone="emerald"
                  />

                  <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                    {localizeValue(payload.personName)}
                  </h3>
                  <p className="text-xs font-medium text-slate-600">
                    {localizeValue(payload.departmentOrGrade)}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">{localizeValue(payload.subtitle)}</p>

                  <div className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">{b('ID Code', 'পরিচিতি নম্বর')}</span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {n(payload.codeOrId)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-slate-500">{b('Valid Thru', 'মেয়াদ উত্তীর্ণ')}</span>
                      <span className="font-mono font-semibold text-slate-800 tabular-nums">
                        {localizeValue(payload.validThru)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5">
                  <BarcodeGraphic seed={`${payload.codeOrId}-${payload.personName}`} />
                  <span className="font-mono text-xs font-semibold text-slate-600">
                    {n(schoolProfile.schoolCode)}
                  </span>
                </div>
              </div>

              {/* Back of ID Card */}
              <div className="flex flex-col justify-between rounded-2xl border-2 border-slate-300 bg-slate-50 p-5 text-xs text-slate-700">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-900">
                      {b('Verification & Emergency', 'যাচাইকরণ ও জরুরি যোগাযোগ')}
                    </span>
                    <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  </div>

                  <div className="mt-3 space-y-2">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-slate-500">
                        {b('Campus Location', 'ক্যাম্পাস ঠিকানা')}
                      </p>
                      <p className="font-medium text-slate-900">
                        {localizeValue(schoolProfile.address)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-slate-500">
                        {b('Registrar & Dispatch', 'নিবন্ধক ও দপ্তর')}
                      </p>
                      <p className="font-mono text-slate-900">
                        {n(schoolProfile.phone)} · {schoolProfile.email}
                      </p>
                    </div>
                    {payload.secondaryLine ? (
                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-500">
                          {b('Primary Contact', 'প্রাথমিক যোগাযোগ')}
                        </p>
                        <p className="font-medium text-slate-900">
                          {localizeValue(payload.secondaryLine)}
                        </p>
                      </div>
                    ) : null}
                    {payload.tertiaryLine ? (
                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-500">
                          {b('Assignment Note', 'দায়িত্ব সংক্রান্ত নোট')}
                        </p>
                        <p className="text-slate-700">{localizeValue(payload.tertiaryLine)}</p>
                      </div>
                    ) : null}

                    {payload.guardianPhotoId && photos[payload.guardianPhotoId] ? (
                      <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2">
                        <img
                          src={photos[payload.guardianPhotoId]}
                          alt={b('Authorized Guardian', 'অনুমোদিত অভিভাবক')}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                            {b('Authorized Pickup Guardian', 'অনুমোদিত অভিভাবক')}
                          </p>
                          <p className="truncate text-xs font-medium text-slate-800">
                            {localizeValue(payload.secondaryLine ?? b('Verified Guardian', 'যাচাইকৃত অভিভাবক'))}
                          </p>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-200 pt-3">
                  <p className="text-xs leading-relaxed text-slate-500">
                    {b(
                      `This credential remains the property of ${schoolProfile.name}. Present for building entry, library checkout, and campus shuttle boarding.`,
                      `এই পরিচয়পত্রটি ${localizeValue(schoolProfile.name)}-এর সম্পত্তি। ভবনে প্রবেশ, গ্রন্থাগার ও বাস পরিষেবায় ব্যবহারের জন্য প্রদর্শন করুন।`
                    )}
                  </p>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="font-display text-xs italic text-slate-900">
                        {localizeValue(schoolProfile.principalName)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {b('Authorized Signatory', 'অনুমোদিত স্বাক্ষরকারী')}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-500">
                      {schoolProfile.website}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {payload.kind === 'receipt' ? (
            <div className="space-y-6">
              <DocumentLetterhead
                profile={schoolProfile}
                docType={b('Official Fee Receipt', 'প্রাতিষ্ঠানিক বেতন রসিদ')}
                refNumber={payload.invoice.invoiceNumber}
              />

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-slate-500">{b('Billed Student', 'শিক্ষার্থীর নাম')}</p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">
                    {localizeValue(payload.invoice.studentName)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">{b('Due / Settlement Date', 'পরিশোধের শেষ তারিখ')}</p>
                  <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                    {n(payload.invoice.dueDate)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">{b('Ledger Status', 'হিসাবের অবস্থা')}</p>
                  <p
                    className={`mt-0.5 font-bold uppercase tracking-wider ${
                      payload.invoice.status === 'Paid'
                        ? 'text-emerald-700'
                        : payload.invoice.status === 'Overdue'
                          ? 'text-rose-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {localizeValue(payload.invoice.status)}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[320px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                      <th className="py-2.5">{b('Fee Description', 'ফি-এর বিবরণ')}</th>
                      <th className="py-2.5">{b('Reference', 'রসিদ নম্বর')}</th>
                      <th className="py-2.5 text-right">{b('Amount', 'পরিমাণ')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="py-3.5 font-medium text-slate-900">
                        {localizeValue(payload.invoice.category)}
                      </td>
                      <td className="py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                        {n(payload.invoice.invoiceNumber)}
                      </td>
                      <td className="py-3.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(payload.invoice.amount)}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-900">
                      <td colSpan={2} className="pt-3 text-right text-xs font-bold uppercase tracking-wider text-slate-600">
                        {payload.invoice.status === 'Paid'
                          ? b('Total Paid', 'মোট পরিশোধিত')
                          : b('Total Amount Due', 'মোট বকেয়া পরিমাণ')}
                      </td>
                      <td className="pt-3 text-right font-mono text-lg font-bold text-slate-900 tabular-nums">
                        {formatCurrency(payload.invoice.amount)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-4 border-t border-slate-200 pt-4 text-xs text-slate-600">
                <div>
                  <p className="font-semibold text-slate-900">
                    {b('Bursar Verification', 'হিসাবরক্ষণ দপ্তর যাচাইকরণ')}
                  </p>
                  <p className="mt-0.5">
                    {schoolProfile.email} · {n(schoolProfile.phone)}
                  </p>
                </div>
                <div className="text-right">
                  <div className="inline-block rounded-lg border-2 border-slate-900 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest">
                    {payload.invoice.status === 'Paid'
                      ? b('PAID IN FULL', 'সম্পূর্ণ পরিশোধিত')
                      : b('PAYMENT DUE', 'পরিশোধ সাপেক্ষ')}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {payload.kind === 'payslip' ? (
            <div className="space-y-6">
              <DocumentLetterhead
                profile={schoolProfile}
                docType={b('Employee Payroll Statement', 'কর্মচারী বেতন বিবরণী')}
                refNumber={`PAY-${payload.staff.id.toUpperCase()}`}
              />

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <EntityAvatar
                    entityId={payload.staff.id}
                    name={payload.staff.name}
                    size="lg"
                    tone="primary"
                  />
                  <div>
                    <h4 className="font-display text-base font-bold text-slate-900">
                      {localizeValue(payload.staff.name)}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {localizeValue(payload.staff.role)} · {localizeValue(payload.staff.department)}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500">
                      {localizeValue(payload.staff.salaryTier)} · {localizeValue(payload.staff.contractType)}
                    </p>
                  </div>
                </div>
                <div className="text-left text-xs sm:text-right">
                  <p className="text-slate-500">{b('Pay Period', 'বেতনকাল')}</p>
                  <p className="font-semibold text-slate-900">{localizeValue(payload.payPeriod)}</p>
                  <p className="mt-1 font-bold uppercase tracking-wider text-emerald-700">
                    {localizeValue(payload.payStatus)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {b('Earnings', 'আয় ও ভাতা')}
                  </h5>
                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">{b('Base Monthly Salary', 'মূল মাসিক বেতন')}</span>
                      <span className="font-mono font-medium tabular-nums">
                        {formatCurrency(payload.staff.monthlySalary)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">{b('Allowances & Stipends', 'ভাতা ও বোনাস')}</span>
                      <span className="font-mono font-medium tabular-nums">
                        +{formatCurrency(payload.allowance)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 border-t border-slate-200 pt-2 font-semibold">
                      <span>{b('Gross Earnings', 'মোট প্রাপ্য')}</span>
                      <span className="font-mono tabular-nums">
                        {formatCurrency(payload.staff.monthlySalary + payload.allowance)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {b('Deductions & Net Pay', 'কর্তন ও নিট বেতন')}
                  </h5>
                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">
                        {b('Tax & Benefit Withholding', 'কর ও কল্যাণ তহবিল কর্তন')}
                      </span>
                      <span className="font-mono font-medium text-rose-700 tabular-nums">
                        -{formatCurrency(payload.deduction)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                      <span>{b('Net Disbursement', 'নিট প্রদেয়')}</span>
                      <span className="font-mono tabular-nums">
                        {formatCurrency(
                          Math.max(
                            0,
                            payload.staff.monthlySalary + payload.allowance - payload.deduction
                          )
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500">
                <span>
                  {b(
                    `Issued by ${schoolProfile.name} Payroll Office`,
                    `${localizeValue(schoolProfile.name)} হিসাব ও বেতন দপ্তর কর্তৃক জারীকৃত`
                  )}
                </span>
                <span className="font-medium text-slate-800">
                  {b('Authorized:', 'অনুমোদন:')} {localizeValue(schoolProfile.principalName)}
                </span>
              </div>
            </div>
          ) : null}

          {payload.kind === 'transcript' ? (
            <div className="space-y-6">
              <DocumentLetterhead
                profile={schoolProfile}
                docType={b('Official Academic Transcript', 'প্রাতিষ্ঠানিক নম্বরপত্র')}
                refNumber={payload.student?.studentCode ?? payload.report.id.toUpperCase()}
              />

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  {payload.student ? (
                    <EntityAvatar
                      entityId={payload.student.id}
                      name={payload.report.studentName}
                      size="lg"
                      tone="emerald"
                    />
                  ) : null}
                  <div>
                    <h4 className="font-display text-base font-bold text-slate-900">
                      {localizeValue(payload.report.studentName)}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {localizeValue(payload.report.term)}
                      {payload.student
                        ? ` · ${formatGrade(payload.student.grade)} · ${localizeValue(payload.student.homeroom)}`
                        : ''}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-emerald-800">
                      {b('Standing:', 'অবস্থান:')} {localizeValue(payload.report.rank)} · {localizeValue(payload.report.status)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 font-mono tabular-nums">
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-wider text-slate-500">
                      {b('Term GPA', 'জিপিএ (৫.০০)')}
                    </p>
                    <p className="text-xl font-bold text-slate-900">
                      {formatGPA(payload.report.gpa)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-wider text-slate-500">
                      {b('Average', 'গড় নম্বর')}
                    </p>
                    <p className="text-xl font-bold text-slate-900">
                      {formatPercent(payload.report.averageScore)}
                    </p>
                  </div>
                </div>
              </div>

              {payload.student && payload.student.subjects.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[340px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b-2 border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                        <th className="py-2">{b('Course', 'বিষয়')}</th>
                        <th className="py-2">{t('common.department')}</th>
                        <th className="py-2">{b('Instructor', 'শিক্ষক')}</th>
                        <th className="py-2 text-right">{b('Score', 'নম্বর')}</th>
                        <th className="py-2 text-right">{b('Grade', 'গ্রেড')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {payload.student.subjects.map((sub) => (
                        <tr key={sub.subject}>
                          <td className="py-2.5 font-medium text-slate-900">
                            {localizeValue(sub.subject)}
                          </td>
                          <td className="py-2.5 text-xs text-slate-600">
                            {localizeValue(sub.department)}
                          </td>
                          <td className="py-2.5 text-xs text-slate-600">
                            {localizeValue(sub.teacher)}
                          </td>
                          <td className="py-2.5 text-right font-mono tabular-nums">
                            {formatPercent(sub.score)}
                          </td>
                          <td className="py-2.5 text-right font-mono font-bold text-slate-900">
                            {sub.letterGrade}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}

              <div className="rounded-xl border border-slate-200 p-4 text-xs">
                <p className="font-bold uppercase tracking-wider text-slate-500">
                  {b('Faculty & Advisor Remarks', 'শিক্ষক ও উপদেষ্টার মন্তব্য')}
                </p>
                <p className="mt-1.5 leading-relaxed text-slate-700">
                  {localizeValue(payload.report.remarks)}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-600">
                <span>
                  {b(
                    `Office of Academic Records · ${schoolProfile.name}`,
                    `পরীক্ষা ও একাডেমিক দপ্তর · ${localizeValue(schoolProfile.name)}`
                  )}
                </span>
                <span className="font-semibold text-slate-900">
                  {b('Signed:', 'স্বাক্ষর:')} {localizeValue(schoolProfile.principalName)}
                </span>
              </div>
            </div>
          ) : null}

          {payload.kind === 'route-manifest' ? (
            <div className="space-y-6">
              <DocumentLetterhead
                profile={schoolProfile}
                docType={b('Fleet & Route Manifest', 'পরিবহন ও রুট বিবরণী')}
                refNumber={payload.extra.vehicleNumber}
              />

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-slate-500">{b('Route', 'রুট')}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-bold text-slate-900">
                    <Bus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{localizeValue(payload.route.routeName)}</span>
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">{b('Driver & Dispatch', 'চালক ও যোগাযোগ')}</p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {localizeValue(payload.route.driver)}
                  </p>
                  <p className="font-mono text-xs text-slate-600">{n(payload.extra.driverPhone)}</p>
                </div>
                <div>
                  <p className="text-slate-500">{b('Service Zone', 'পরিষেবা এলাকা')}</p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {localizeValue(payload.extra.zone)}
                  </p>
                  <p className="font-mono text-xs text-slate-600">
                    {b('Departs', 'যাত্রা')} {n(payload.route.departureTime)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">{b('Assigned Riders', 'নির্ধারিত যাত্রী')}</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                    {n(payload.route.assignedStudents)} / {n(payload.route.capacity)}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[320px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                      <th className="py-2">#</th>
                      <th className="py-2">{b('Stop Location', 'স্টপেজের নাম')}</th>
                      <th className="py-2">{b('Scheduled ETA', 'নির্ধারিত সময়')}</th>
                      <th className="py-2 text-right">{b('Boarding Riders', 'আরোহণকারী')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {payload.extra.stops.map((stop, idx) => (
                      <tr key={stop.id}>
                        <td className="py-2.5 font-mono text-xs text-slate-500 tabular-nums">
                          {n(idx + 1)}
                        </td>
                        <td className="py-2.5 font-medium text-slate-900">
                          {localizeValue(stop.stopName)}
                        </td>
                        <td className="py-2.5 font-mono text-xs text-slate-700 tabular-nums">
                          {n(stop.eta)}
                        </td>
                        <td className="py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {n(stop.studentsCount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
