import { useMemo, useState } from 'react';
import {
  Award,
  Building2,
  Bus,
  FileCheck,
  IdCard,
  MapPin,
  Printer,
  Receipt,
  RotateCcw,
  Search,
  Wallet,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import { getPayrollExtra, getRouteExtra } from '../../lib/mediaStorage';
import type {
  BusRoute,
  FacultyMember,
  Invoice,
  PrintDocumentPayload,
  ReportCard,
  SchoolProfile,
  StaffMember,
  Student,
  SubstituteTeacher,
} from '../../types/school';
import { Card, CardGrid } from '../Card';
import { EmptyState } from '../EmptyState';
import { EntityAvatar } from '../EntityAvatar';
import { PageHeader } from '../PageHeader';
import { SchoolLogoMark } from '../SchoolLogoMark';
import { NeuralKpiGrid, StatCard } from '../StatCard';

export interface DocumentsViewProps {
  schoolProfile: SchoolProfile;
  students: Student[];
  staff: StaffMember[];
  faculty: FacultyMember[];
  substitutes: SubstituteTeacher[];
  invoices: Invoice[];
  reports: ReportCard[];
  routes: BusRoute[];
  onOpenSchoolSettings: () => void;
  onPrintDocument: (payload: PrintDocumentPayload) => void;
}

type DocCategory = 'ids' | 'receipts' | 'payslips' | 'transcripts' | 'routes';

export function DocumentsView({
  schoolProfile,
  students,
  staff,
  faculty,
  substitutes,
  invoices,
  reports,
  routes,
  onOpenSchoolSettings,
  onPrintDocument,
}: DocumentsViewProps) {
  const { b, n, formatCurrency, formatGPA, formatGrade, formatPercent, localizeValue } = useLanguage();
  const [category, setCategory] = useState<DocCategory>('ids');
  const [search, setSearch] = useState<string>('');
  const [idRoleFilter, setIdRoleFilter] = useState<
    'All' | 'Student' | 'Employee' | 'Faculty' | 'Substitute'
  >('All');

  const idCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list: Array<{
      key: string;
      role: 'Student' | 'Employee' | 'Faculty' | 'Substitute';
      name: string;
      code: string;
      detail: string;
      payload: PrintDocumentPayload;
    }> = [
      ...students.map((s) => ({
        key: `id-stu-${s.id}`,
        role: 'Student' as const,
        name: s.name,
        code: s.studentCode,
        detail: `${formatGrade(s.grade)} · ${localizeValue(s.homeroom)}`,
        payload: {
          kind: 'id-card' as const,
          roleLabel: 'Student' as const,
          entityId: s.id,
          guardianPhotoId: `guardian-${s.id}`,
          personName: s.name,
          codeOrId: s.studentCode,
          departmentOrGrade: `Grade ${s.grade} · ${s.homeroom}`,
          subtitle: `${s.status} Scholar · GPA ${s.gpa.toFixed(2)}`,
          validThru: 'Jun 2027',
          secondaryLine: `${s.guardianName} (${s.guardianPhone})`,
          tertiaryLine: s.counselorNote,
        },
      })),
      ...staff.map((m) => ({
        key: `id-stf-${m.id}`,
        role: 'Employee' as const,
        name: m.name,
        code: m.id.toUpperCase(),
        detail: `${localizeValue(m.role)} · ${localizeValue(m.department)}`,
        payload: {
          kind: 'id-card' as const,
          roleLabel: 'Employee' as const,
          entityId: m.id,
          personName: m.name,
          codeOrId: m.id.toUpperCase(),
          departmentOrGrade: m.department,
          subtitle: `${m.role} · ${m.contractType}`,
          validThru: 'Jun 2027',
          secondaryLine: m.salaryTier,
        },
      })),
      ...faculty.map((f) => ({
        key: `id-fac-${f.id}`,
        role: 'Faculty' as const,
        name: f.name,
        code: f.id.toUpperCase(),
        detail: `${localizeValue(f.department)} · ${localizeValue(f.room)}`,
        payload: {
          kind: 'id-card' as const,
          roleLabel: 'Faculty' as const,
          entityId: f.id,
          personName: f.name,
          codeOrId: f.id.toUpperCase(),
          departmentOrGrade: `${f.department} Faculty`,
          subtitle: `${f.role} · ${f.room}`,
          validThru: 'Jun 2027',
          secondaryLine: f.email,
          tertiaryLine: f.subjects.join(' · '),
        },
      })),
      ...substitutes.map((sub) => ({
        key: `id-sub-${sub.id}`,
        role: 'Substitute' as const,
        name: sub.name,
        code: sub.id.toUpperCase(),
        detail: `${localizeValue(sub.subjects[0] ?? 'Substitute')} · ${localizeValue(sub.assignedRoom)}`,
        payload: {
          kind: 'id-card' as const,
          roleLabel: 'Substitute' as const,
          entityId: sub.id,
          personName: sub.name,
          codeOrId: sub.id.toUpperCase(),
          departmentOrGrade: `Substitute · ${sub.subjects[0] ?? 'General'}`,
          subtitle: sub.credentials,
          validThru: 'Jun 2027',
          secondaryLine: `${sub.phone} · ${sub.email}`,
          tertiaryLine: `Covering: ${sub.coveringFor}`,
        },
      })),
    ];

    return list.filter((item) => {
      const matchesRole = idRoleFilter === 'All' || item.role === idRoleFilter;
      const matchesQuery =
        q.length === 0 ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [students, staff, faculty, substitutes, idRoleFilter, search, formatGrade, localizeValue]);

  const qLower = search.trim().toLowerCase();

  const filteredInvoices = useMemo(
    () =>
      invoices.filter(
        (inv) =>
          !qLower ||
          inv.invoiceNumber.toLowerCase().includes(qLower) ||
          inv.studentName.toLowerCase().includes(qLower)
      ),
    [invoices, qLower]
  );

  const filteredStaff = useMemo(
    () =>
      staff.filter(
        (m) =>
          !qLower || m.name.toLowerCase().includes(qLower) || m.role.toLowerCase().includes(qLower)
      ),
    [staff, qLower]
  );

  const filteredReports = useMemo(
    () =>
      reports.filter(
        (r) =>
          !qLower || r.studentName.toLowerCase().includes(qLower) || r.term.toLowerCase().includes(qLower)
      ),
    [reports, qLower]
  );

  const filteredRoutes = useMemo(
    () =>
      routes.filter(
        (r) =>
          !qLower || r.routeName.toLowerCase().includes(qLower) || r.driver.toLowerCase().includes(qLower)
      ),
    [routes, qLower]
  );

  const resetFilters = (): void => {
    setSearch('');
    setIdRoleFilter('All');
  };

  const hasFilters = search.trim().length > 0 || (category === 'ids' && idRoleFilter !== 'All');

  const categoryTabs: Array<{ key: DocCategory; label: string; count: number }> = [
    {
      key: 'ids',
      label: b('Campus IDs', 'পরিচয়পত্র'),
      count: students.length + staff.length + faculty.length + substitutes.length,
    },
    { key: 'receipts', label: b('Fee Receipts', 'ফি রসিদ'), count: invoices.length },
    { key: 'payslips', label: b('Payslips', 'বেতন স্লিপ'), count: staff.length },
    { key: 'transcripts', label: b('Transcripts', 'নম্বরপত্র'), count: reports.length },
    { key: 'routes', label: b('Route Manifests', 'যানবাহন তালিকা'), count: routes.length },
  ];

  const activeShowingCount =
    category === 'ids'
      ? idCandidates.length
      : category === 'receipts'
        ? filteredInvoices.length
        : category === 'payslips'
          ? filteredStaff.length
          : category === 'transcripts'
            ? filteredReports.length
            : filteredRoutes.length;

  const roleLabelsBn: Record<'Student' | 'Employee' | 'Faculty' | 'Substitute', string> = {
    Student: b('Student', 'শিক্ষার্থী'),
    Employee: b('Employee', 'কর্মী'),
    Faculty: b('Faculty', 'শিক্ষক'),
    Substitute: b('Substitute', 'বদলি শিক্ষক'),
  };

  return (
    <PageLayout>
      <PageHeader
        title={b('ID Cards, Receipts & PDF Print Center', 'পরিচয়পত্র, রসিদ ও মুদ্রণ কেন্দ্র')}
        subtitle={b(
          'Generate official campus photo IDs, tuition receipts, employee payslips, transcripts, and route manifests',
          'প্রাতিষ্ঠানিক ছবিসহ পরিচয়পত্র, বেতন রসিদ, কর্মচারীর বেতন স্লিপ, নম্বরপত্র ও পরিবহন তালিকা তৈরি ও মুদ্রণ করুন'
        )}
        actions={
          <button
            type="button"
            onClick={onOpenSchoolSettings}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Edit Logo & Campus Info', 'লোগো ও প্রতিষ্ঠান তথ্য')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={4}>
        <StatCard
          neuronNumber={1}
          label={b('Printable ID Cards', 'মুদ্রণযোগ্য পরিচয়পত্র')}
          value={n(students.length + staff.length + faculty.length + substitutes.length)}
          line1={b(`${idCandidates.length} filtered passes`, `${n(idCandidates.length)}টি প্রদর্শিত কার্ড`)}
          line2={b('Students, staff & faculty', 'শিক্ষার্থী, কর্মী ও শিক্ষকমণ্ডলী')}
          icon={IdCard}
          tone="teal"
          active={category === 'ids'}
          onClick={() => setCategory('ids')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Fee Receipts', 'বেতন ও ফি রসিদ')}
          value={n(invoices.length)}
          line1={b(`${filteredInvoices.length} matching invoices`, `${n(filteredInvoices.length)}টি রসিদ প্রদর্শিত`)}
          line2={b('Tuition & ledger PDFs', 'বেতন ও খতিয়ান পিডিএফ')}
          icon={Receipt}
          tone="violet"
          active={category === 'receipts'}
          onClick={() => setCategory('receipts')}
        />
        <StatCard
          neuronNumber={3}
          label={b('Official Transcripts', 'প্রাতিষ্ঠানিক নম্বরপত্র')}
          value={n(reports.length)}
          line1={b(`${filteredReports.length} term reports`, `${n(filteredReports.length)}টি সাময়িক প্রতিবেদন`)}
          line2={b('GPA & academic records', 'জিপিএ ও ফলাফল নথি')}
          icon={Award}
          tone="gold"
          active={category === 'transcripts'}
          onClick={() => setCategory('transcripts')}
        />
        <StatCard
          neuronNumber={4}
          label={b('Route Manifests', 'পরিবহন রুট তালিকা')}
          value={n(routes.length)}
          line1={b(`${staff.length} staff payslips`, `${n(staff.length)}টি বেতন স্লিপ`)}
          line2={b('Fleet & payroll printouts', 'পরিবহন ও বেতন মুদ্রণ')}
          icon={Bus}
          tone="teal"
          active={category === 'routes'}
          onClick={() => setCategory('routes')}
        />
      </NeuralKpiGrid>

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <SchoolLogoMark profile={schoolProfile} size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="m-0 text-[18px] font-semibold text-[var(--text)] wrap-anywhere">
                  {localizeValue(schoolProfile.name)}
                </h2>
                <span className="font-mono text-[12px] font-semibold text-[var(--accent-text)]">
                  {n(schoolProfile.schoolCode)}
                </span>
              </div>
              <p className="m-0 mt-1 flex flex-wrap items-center gap-2 text-[12px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1 wrap-anywhere">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{localizeValue(schoolProfile.address)}</span>
                </span>
                <span>·</span>
                <span className="font-mono">{n(schoolProfile.phone)}</span>
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--text-muted)]">
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{b('Browser Print → Save as PDF', 'প্রিন্ট → পিডিএফ সংরক্ষণ')}</span>
          </span>
        </div>
      </Card>

      <Card>
        <div
          className="mb-4 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label={b('Document category tabs', 'নথির ধরন নির্বাচন')}
        >
          {categoryTabs.map((tab) => {
            const active = category === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.key)}
                className={`inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-2 rounded-[var(--radius-sm)] border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                    : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                    active ? 'bg-black/15' : 'bg-[var(--surface)] text-[var(--text-muted)]'
                  }`}
                >
                  {n(tab.count)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={b(
                'Search person, invoice ID, report card, or route...',
                'ব্যক্তি, রসিদ নম্বর, নম্বরপত্র বা রুট খুঁজুন...'
              )}
              aria-label={b('Search printable documents', 'মুদ্রণযোগ্য নথি অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <select
              id="doc-type-select"
              aria-label={b('Document Type', 'নথির ধরন')}
              value={category}
              onChange={(e) => setCategory(e.target.value as DocCategory)}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
            >
              <option value="ids">{b('Campus ID Cards', 'পরিচয়পত্রসমূহ')}</option>
              <option value="receipts">{b('Fee Receipts', 'বেতন ও ফি রসিদ')}</option>
              <option value="payslips">{b('Employee Payslips', 'কর্মীর বেতন স্লিপ')}</option>
              <option value="transcripts">{b('Report Card Transcripts', 'ফলাফল নম্বরপত্র')}</option>
              <option value="routes">{b('Bus Route Manifests', 'বাস রুট তালিকা')}</option>
            </select>

            {category === 'ids' ? (
              <select
                id="doc-role-select"
                aria-label={b('Filter ID Role', 'পরিচয়পত্রের শ্রেণি অনুযায়ী ছাঁকুন')}
                value={idRoleFilter}
                onChange={(e) =>
                  setIdRoleFilter(
                    e.target.value as 'All' | 'Student' | 'Employee' | 'Faculty' | 'Substitute'
                  )
                }
                className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
              >
                <option value="All">{b('All Roles', 'সকল শ্রেণি')}</option>
                <option value="Student">{b('Students', 'শিক্ষার্থী')}</option>
                <option value="Employee">{b('Employees', 'কর্মী')}</option>
                <option value="Faculty">{b('Faculty', 'শিক্ষকমণ্ডলী')}</option>
                <option value="Substitute">{b('Substitutes', 'বদলি শিক্ষক')}</option>
              </select>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${activeShowingCount} printable documents`,
              `${n(activeShowingCount)}টি মুদ্রণযোগ্য নথি প্রদর্শিত`
            )}
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Reset filters', 'ছাঁকনি মুছুন')}</span>
            </button>
          ) : null}
        </div>
      </Card>

      {category === 'ids' ? (
        idCandidates.length === 0 ? (
          <EmptyState
            icon={IdCard}
            title={b('No ID card records match search', 'কোনো পরিচয়পত্র পাওয়া যায়নি')}
            message={b(
              'Try clearing your search input or choosing All Roles.',
              'অনুসন্ধান মুছে দিন অথবা সকল শ্রেণি নির্বাচন করুন।'
            )}
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  {b('Reset Filters', 'ছাঁকনি মুছুন')}
                </button>
              ) : undefined
            }
          />
        ) : (
          <CardGrid>
            {idCandidates.map((item) => (
              <Card
                key={item.key}
                footer={
                  <button
                    type="button"
                    onClick={() => onPrintDocument(item.payload)}
                    className="inline-flex min-h-[48px] sm:min-h-[38px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                  >
                    <IdCard className="h-4 w-4" aria-hidden="true" />
                    <span>{b('Preview & Print ID Pass', 'পরিচয়পত্র প্রাকদর্শন ও মুদ্রণ')}</span>
                  </button>
                }
              >
                <div className="flex items-start gap-3">
                  <EntityAvatar
                    entityId={item.payload.kind === 'id-card' ? item.payload.entityId : item.key}
                    name={item.name}
                    size="md"
                    tone={
                      item.role === 'Student'
                        ? 'emerald'
                        : item.role === 'Employee'
                          ? 'primary'
                          : 'secondary'
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--accent-text)]">
                      {roleLabelsBn[item.role]} · {n(item.code)}
                    </p>
                    <h3 className="m-0 mt-1 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                      {item.name}
                    </h3>
                    <p className="m-0 mt-0.5 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                      {item.detail}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </CardGrid>
        )
      ) : null}

      {category === 'receipts' ? (
        filteredInvoices.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title={b('No fee receipts found', 'কোনো ফি রসিদ পাওয়া যায়নি')}
            message={b('Try another search query.', 'অন্য শব্দ দিয়ে অনুসন্ধান করুন।')}
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  {b('Reset Search', 'অনুসন্ধান মুছুন')}
                </button>
              ) : undefined
            }
          />
        ) : (
          <CardGrid>
            {filteredInvoices.map((inv) => (
              <Card
                key={inv.id}
                footer={
                  <button
                    type="button"
                    onClick={() => onPrintDocument({ kind: 'receipt', invoice: inv })}
                    className="inline-flex min-h-[48px] sm:min-h-[38px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                  >
                    <Receipt className="h-4 w-4" aria-hidden="true" />
                    <span>{b('Print Receipt / PDF', 'রসিদ মুদ্রণ / পিডিএফ')}</span>
                  </button>
                }
              >
                <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                  <span className="font-mono font-semibold text-[var(--accent-text)]">
                    {n(inv.invoiceNumber)}
                  </span>
                  <span className="font-semibold">{localizeValue(inv.status)}</span>
                </div>
                <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                  {inv.studentName}
                </h3>
                <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                  {localizeValue(inv.category)}
                </p>
                <p className="m-0 font-mono text-[20px] font-bold text-[var(--text)] tabular-nums">
                  {formatCurrency(inv.amount)}
                </p>
              </Card>
            ))}
          </CardGrid>
        )
      ) : null}

      {category === 'payslips' ? (
        filteredStaff.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title={b('No employee payslips found', 'কোনো কর্মীর বেতন স্লিপ পাওয়া যায়নি')}
            message={b('Try another search query.', 'অন্য শব্দ দিয়ে অনুসন্ধান করুন।')}
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  {b('Reset Search', 'অনুসন্ধান মুছুন')}
                </button>
              ) : undefined
            }
          />
        ) : (
          <CardGrid>
            {filteredStaff.map((member) => {
              const pay = getPayrollExtra(member.id, member.monthlySalary);
              const net = Math.max(0, member.monthlySalary + pay.allowance - pay.deduction);
              return (
                <Card
                  key={member.id}
                  footer={
                    <button
                      type="button"
                      onClick={() =>
                        onPrintDocument({
                          kind: 'payslip',
                          staff: member,
                          allowance: pay.allowance,
                          deduction: pay.deduction,
                          payStatus: pay.payStatus,
                          payPeriod: 'December 2026',
                        })
                      }
                      className="inline-flex min-h-[48px] sm:min-h-[38px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                    >
                      <Wallet className="h-4 w-4" aria-hidden="true" />
                      <span>{b('Print Payslip PDF', 'বেতন স্লিপ পিডিএফ মুদ্রণ')}</span>
                    </button>
                  }
                >
                  <div className="flex items-start gap-3">
                    <EntityAvatar entityId={member.id} name={member.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                        {member.name}
                      </h3>
                      <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                        {localizeValue(member.role)} · {localizeValue(member.department)}
                      </p>
                      <p className="m-0 mt-2 font-mono text-[18px] font-bold text-[var(--text)] tabular-nums">
                        {formatCurrency(net)} {b('net', 'নিট')}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </CardGrid>
        )
      ) : null}

      {category === 'transcripts' ? (
        filteredReports.length === 0 ? (
          <EmptyState
            icon={Award}
            title={b('No transcripts found', 'কোনো নম্বরপত্র পাওয়া যায়নি')}
            message={b('Try another search query.', 'অন্য শব্দ দিয়ে অনুসন্ধান করুন।')}
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  {b('Reset Search', 'অনুসন্ধান মুছুন')}
                </button>
              ) : undefined
            }
          />
        ) : (
          <CardGrid>
            {filteredReports.map((rep) => {
              const matchedStudent = students.find(
                (s) => s.name.toLowerCase() === rep.studentName.toLowerCase()
              );
              return (
                <Card
                  key={rep.id}
                  footer={
                    <button
                      type="button"
                      onClick={() =>
                        onPrintDocument({
                          kind: 'transcript',
                          report: rep,
                          student: matchedStudent,
                        })
                      }
                      className="inline-flex min-h-[48px] sm:min-h-[38px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                    >
                      <Award className="h-4 w-4" aria-hidden="true" />
                      <span>{b('Print Official Transcript', 'প্রাতিষ্ঠানিক নম্বরপত্র মুদ্রণ')}</span>
                    </button>
                  }
                >
                  <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                    <span>{localizeValue(rep.term)}</span>
                    <span className="font-semibold text-[var(--accent-text)]">
                      {localizeValue(rep.status)}
                    </span>
                  </div>
                  <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                    {rep.studentName}
                  </h3>
                  <p className="m-0 font-mono text-[18px] font-bold text-[var(--text)] tabular-nums">
                    {b('GPA', 'জিপিএ')} {formatGPA(rep.gpa)} · {formatPercent(rep.averageScore)}
                  </p>
                </Card>
              );
            })}
          </CardGrid>
        )
      ) : null}

      {category === 'routes' ? (
        filteredRoutes.length === 0 ? (
          <EmptyState
            icon={Bus}
            title={b('No route manifests found', 'কোনো পরিবহন তালিকা পাওয়া যায়নি')}
            message={b('Try another search query.', 'অন্য শব্দ দিয়ে অনুসন্ধান করুন।')}
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  {b('Reset Search', 'অনুসন্ধান মুছুন')}
                </button>
              ) : undefined
            }
          />
        ) : (
          <CardGrid>
            {filteredRoutes.map((route) => {
              const extra = getRouteExtra(route.id);
              return (
                <Card
                  key={route.id}
                  footer={
                    <button
                      type="button"
                      onClick={() => onPrintDocument({ kind: 'route-manifest', route, extra })}
                      className="inline-flex min-h-[48px] sm:min-h-[38px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                    >
                      <Bus className="h-4 w-4" aria-hidden="true" />
                      <span>{b('Print Route Manifest', 'যানবাহন তালিকা মুদ্রণ')}</span>
                    </button>
                  }
                >
                  <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                    <span className="font-mono">{n(extra.vehicleNumber)}</span>
                    <span>
                      {n(extra.stops.length)} {b('stops', 'টি স্টপেজ')}
                    </span>
                  </div>
                  <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                    {localizeValue(route.routeName)}
                  </h3>
                  <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                    {route.driver} · {localizeValue(route.departureTime)}
                  </p>
                </Card>
              );
            })}
          </CardGrid>
        )
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[12px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-2">
          <FileCheck className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
          <span>
            {b(
              'All templates automatically embed your School Logo, Location & Signatory',
              'সকল মুদ্রণ টেমপ্লেটে স্বয়ংক্রিয়ভাবে প্রতিষ্ঠানের লোগো, ঠিকানা ও স্বাক্ষর সংযুক্ত থাকে'
            )}
          </span>
        </span>
      </div>
    </PageLayout>
  );
}
