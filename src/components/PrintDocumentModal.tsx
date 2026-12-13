import { useEffect } from 'react';
import { Bus, MapPin, Phone, Printer, ShieldCheck, X } from 'lucide-react';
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
  return (
    <div className="flex flex-col justify-between gap-4 border-b-2 border-slate-900 pb-4 sm:flex-row sm:items-start">
      <div className="flex items-start gap-3">
        <SchoolLogoMark profile={profile} size="md" />
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold text-slate-900">{profile.name}</h3>
          <p className="text-xs font-medium text-slate-600">{profile.tagline}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{profile.address}</span>
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="font-mono">{profile.phone}</span>
            </span>
          </p>
        </div>
      </div>

      <div className="shrink-0 text-left sm:text-right">
        <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-800">
          {docType}
        </p>
        <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
          {refNumber}
        </p>
        <p className="mt-0.5 font-mono text-[11px] text-slate-500">
          AY {profile.academicYear} · {profile.schoolCode}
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
      ? `${payload.roleLabel} ID Card · ${payload.personName}`
      : payload.kind === 'receipt'
        ? `Fee Receipt · ${payload.invoice.invoiceNumber}`
        : payload.kind === 'payslip'
          ? `Payroll Statement · ${payload.staff.name}`
          : payload.kind === 'transcript'
            ? `Academic Report Card · ${payload.report.studentName}`
            : `Bus Route Manifest · ${payload.route.routeName}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={documentTitle}
      className="print-sheet-wrapper fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
    >
      <div
        onClick={onClose}
        className="no-print fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="theme-surface-card print-sheet-card relative z-10 max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-5 shadow-2xl animate-fade-in-up opacity-0 sm:p-6 motion-reduce:animate-none motion-reduce:opacity-100">
        {/* Modal Chrome Toolbar (hidden during printing) */}
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--theme-border)] pb-4">
          <div className="min-w-0">
            <h2 className="truncate font-display text-base font-semibold text-[var(--theme-text)]">
              {documentTitle}
            </h2>
            <p className="text-xs text-[var(--theme-text-subtle)]">
              Print-ready document formatted for PDF export or physical card printing
            </p>
          </div>

          <div className="flex items-center gap-2">
            <NeuronButton
              variant="emerald"
              size="sm"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </NeuronButton>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close print preview"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* White Paper Printable Sheet */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
          {payload.kind === 'id-card' ? (
            <div className="mx-auto grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Front of ID Card */}
              <div className="flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-md">
                <div className="bg-slate-900 px-4 py-3 text-white">
                  <div className="flex items-center gap-2.5">
                    <SchoolLogoMark profile={schoolProfile} size="xs" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold leading-tight">
                        {schoolProfile.name}
                      </p>
                      <p className="truncate text-[10px] text-slate-300">
                        {schoolProfile.address}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center px-5 py-5 text-center">
                  <span className="mb-3 rounded-md bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-900">
                    {payload.roleLabel} Campus Pass
                  </span>

                  <EntityAvatar
                    entityId={payload.entityId}
                    name={payload.personName}
                    size="xl"
                    tone="emerald"
                  />

                  <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                    {payload.personName}
                  </h3>
                  <p className="text-xs font-medium text-slate-600">{payload.departmentOrGrade}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{payload.subtitle}</p>

                  <div className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">ID Code</span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {payload.codeOrId}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-slate-500">Valid Thru</span>
                      <span className="font-mono font-semibold text-slate-800 tabular-nums">
                        {payload.validThru}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5">
                  <BarcodeGraphic seed={`${payload.codeOrId}-${payload.personName}`} />
                  <span className="font-mono text-[10px] font-semibold text-slate-600">
                    {schoolProfile.schoolCode}
                  </span>
                </div>
              </div>

              {/* Back of ID Card */}
              <div className="flex flex-col justify-between rounded-2xl border-2 border-slate-300 bg-slate-50 p-5 text-xs text-slate-700">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-900">
                      Verification &amp; Emergency
                    </span>
                    <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  </div>

                  <div className="mt-3 space-y-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Campus Location
                      </p>
                      <p className="font-medium text-slate-900">{schoolProfile.address}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Registrar &amp; Dispatch
                      </p>
                      <p className="font-mono text-slate-900">
                        {schoolProfile.phone} · {schoolProfile.email}
                      </p>
                    </div>
                    {payload.secondaryLine ? (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">
                          Primary Contact
                        </p>
                        <p className="font-medium text-slate-900">{payload.secondaryLine}</p>
                      </div>
                    ) : null}
                    {payload.tertiaryLine ? (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">
                          Assignment Note
                        </p>
                        <p className="text-slate-700">{payload.tertiaryLine}</p>
                      </div>
                    ) : null}

                    {payload.guardianPhotoId && photos[payload.guardianPhotoId] ? (
                      <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2">
                        <img
                          src={photos[payload.guardianPhotoId]}
                          alt="Authorized Guardian"
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                            Authorized Pickup Guardian
                          </p>
                          <p className="truncate text-[11px] font-medium text-slate-800">
                            {payload.secondaryLine ?? 'Verified Guardian'}
                          </p>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-200 pt-3">
                  <p className="text-[10px] leading-relaxed text-slate-500">
                    This credential remains the property of {schoolProfile.name}. Present for
                    building entry, library checkout, and campus shuttle boarding.
                  </p>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="font-display text-xs italic text-slate-900">
                        {schoolProfile.principalName}
                      </p>
                      <p className="text-[10px] text-slate-500">Authorized Signatory</p>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">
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
                docType="Official Fee Receipt"
                refNumber={payload.invoice.invoiceNumber}
              />

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 text-xs">
                <div>
                  <p className="text-slate-500">Billed Student</p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">
                    {payload.invoice.studentName}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Due / Settlement Date</p>
                  <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                    {payload.invoice.dueDate}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Ledger Status</p>
                  <p
                    className={`mt-0.5 font-bold uppercase tracking-wider ${
                      payload.invoice.status === 'Paid'
                        ? 'text-emerald-700'
                        : payload.invoice.status === 'Overdue'
                          ? 'text-rose-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {payload.invoice.status}
                  </p>
                </div>
              </div>

              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                    <th className="py-2.5">Fee Description</th>
                    <th className="py-2.5">Reference</th>
                    <th className="py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="py-3.5 font-medium text-slate-900">
                      {payload.invoice.category}
                    </td>
                    <td className="py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                      {payload.invoice.invoiceNumber}
                    </td>
                    <td className="py-3.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      ${payload.invoice.amount.toLocaleString()}.00
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-900">
                    <td colSpan={2} className="pt-3 text-right text-xs font-bold uppercase tracking-wider text-slate-600">
                      Total {payload.invoice.status === 'Paid' ? 'Paid' : 'Amount Due'}
                    </td>
                    <td className="pt-3 text-right font-mono text-lg font-bold text-slate-900 tabular-nums">
                      ${payload.invoice.amount.toLocaleString()}.00
                    </td>
                  </tr>
                </tfoot>
              </table>

              <div className="flex flex-wrap items-end justify-between gap-4 border-t border-slate-200 pt-4 text-xs text-slate-600">
                <div>
                  <p className="font-semibold text-slate-900">Bursar Verification</p>
                  <p className="mt-0.5">{schoolProfile.email} · {schoolProfile.phone}</p>
                </div>
                <div className="text-right">
                  <div className="inline-block rounded-lg border-2 border-slate-900 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest">
                    {payload.invoice.status === 'Paid' ? 'PAID IN FULL' : 'PAYMENT DUE'}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {payload.kind === 'payslip' ? (
            <div className="space-y-6">
              <DocumentLetterhead
                profile={schoolProfile}
                docType="Employee Payroll Statement"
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
                      {payload.staff.name}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {payload.staff.role} · {payload.staff.department}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                      {payload.staff.salaryTier} · {payload.staff.contractType}
                    </p>
                  </div>
                </div>
                <div className="text-left sm:text-right text-xs">
                  <p className="text-slate-500">Pay Period</p>
                  <p className="font-semibold text-slate-900">{payload.payPeriod}</p>
                  <p className="mt-1 font-bold uppercase tracking-wider text-emerald-700">
                    {payload.payStatus}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Earnings
                  </h5>
                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Base Monthly Salary</span>
                      <span className="font-mono font-medium tabular-nums">
                        ${payload.staff.monthlySalary.toLocaleString()}.00
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Allowances &amp; Stipends</span>
                      <span className="font-mono font-medium tabular-nums">
                        +${payload.allowance.toLocaleString()}.00
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold">
                      <span>Gross Earnings</span>
                      <span className="font-mono tabular-nums">
                        ${(payload.staff.monthlySalary + payload.allowance).toLocaleString()}.00
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Deductions &amp; Net Pay
                  </h5>
                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Tax &amp; Benefit Withholding</span>
                      <span className="font-mono font-medium text-rose-700 tabular-nums">
                        -${payload.deduction.toLocaleString()}.00
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                      <span>Net Disbursement</span>
                      <span className="font-mono tabular-nums">
                        $
                        {Math.max(
                          0,
                          payload.staff.monthlySalary + payload.allowance - payload.deduction
                        ).toLocaleString()}
                        .00
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500">
                <span>Issued by {schoolProfile.name} Payroll Office</span>
                <span className="font-medium text-slate-800">
                  Authorized: {schoolProfile.principalName}
                </span>
              </div>
            </div>
          ) : null}

          {payload.kind === 'transcript' ? (
            <div className="space-y-6">
              <DocumentLetterhead
                profile={schoolProfile}
                docType="Official Academic Transcript"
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
                      {payload.report.studentName}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {payload.report.term}
                      {payload.student
                        ? ` · Grade ${payload.student.grade} · ${payload.student.homeroom}`
                        : ''}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-emerald-800">
                      Standing: {payload.report.rank} · {payload.report.status}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 font-mono tabular-nums">
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">Term GPA</p>
                    <p className="text-xl font-bold text-slate-900">
                      {payload.report.gpa.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">Average</p>
                    <p className="text-xl font-bold text-slate-900">
                      {payload.report.averageScore}%
                    </p>
                  </div>
                </div>
              </div>

              {payload.student && payload.student.subjects.length > 0 ? (
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                      <th className="py-2">Course</th>
                      <th className="py-2">Department</th>
                      <th className="py-2">Instructor</th>
                      <th className="py-2 text-right">Score</th>
                      <th className="py-2 text-right">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {payload.student.subjects.map((sub) => (
                      <tr key={sub.subject}>
                        <td className="py-2.5 font-medium text-slate-900">{sub.subject}</td>
                        <td className="py-2.5 text-xs text-slate-600">{sub.department}</td>
                        <td className="py-2.5 text-xs text-slate-600">{sub.teacher}</td>
                        <td className="py-2.5 text-right font-mono tabular-nums">{sub.score}%</td>
                        <td className="py-2.5 text-right font-mono font-bold text-slate-900">
                          {sub.letterGrade}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}

              <div className="rounded-xl border border-slate-200 p-4 text-xs">
                <p className="font-bold uppercase tracking-wider text-slate-500">
                  Faculty &amp; Advisor Remarks
                </p>
                <p className="mt-1.5 leading-relaxed text-slate-700">{payload.report.remarks}</p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-600">
                <span>Office of Academic Records · {schoolProfile.name}</span>
                <span className="font-semibold text-slate-900">
                  Signed: {schoolProfile.principalName}
                </span>
              </div>
            </div>
          ) : null}

          {payload.kind === 'route-manifest' ? (
            <div className="space-y-6">
              <DocumentLetterhead
                profile={schoolProfile}
                docType="Fleet & Route Manifest"
                refNumber={payload.extra.vehicleNumber}
              />

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-slate-500">Route</p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-bold text-slate-900">
                    <Bus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{payload.route.routeName}</span>
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Driver &amp; Dispatch</p>
                  <p className="mt-0.5 font-semibold text-slate-900">{payload.route.driver}</p>
                  <p className="font-mono text-[11px] text-slate-600">{payload.extra.driverPhone}</p>
                </div>
                <div>
                  <p className="text-slate-500">Service Zone</p>
                  <p className="mt-0.5 font-semibold text-slate-900">{payload.extra.zone}</p>
                  <p className="font-mono text-[11px] text-slate-600">
                    Departs {payload.route.departureTime}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Assigned Riders</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                    {payload.route.assignedStudents} / {payload.route.capacity}
                  </p>
                </div>
              </div>

              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                    <th className="py-2">#</th>
                    <th className="py-2">Stop Location</th>
                    <th className="py-2">Scheduled ETA</th>
                    <th className="py-2 text-right">Boarding Riders</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {payload.extra.stops.map((stop, idx) => (
                    <tr key={stop.id}>
                      <td className="py-2.5 font-mono text-xs text-slate-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 font-medium text-slate-900">{stop.stopName}</td>
                      <td className="py-2.5 font-mono text-xs text-slate-700 tabular-nums">
                        {stop.eta}
                      </td>
                      <td className="py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {stop.studentsCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
