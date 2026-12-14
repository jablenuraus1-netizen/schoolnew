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
        detail: `Grade ${s.grade} · ${s.homeroom}`,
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
        detail: `${m.role} · ${m.department}`,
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
        detail: `${f.department} · ${f.room}`,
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
        detail: `${sub.subjects[0] ?? 'Substitute'} · ${sub.assignedRoom}`,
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
  }, [students, staff, faculty, substitutes, idRoleFilter, search]);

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
    { key: 'ids', label: 'Campus IDs', count: students.length + staff.length + faculty.length + substitutes.length },
    { key: 'receipts', label: 'Fee Receipts', count: invoices.length },
    { key: 'payslips', label: 'Payslips', count: staff.length },
    { key: 'transcripts', label: 'Transcripts', count: reports.length },
    { key: 'routes', label: 'Route Manifests', count: routes.length },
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

  return (
    <PageLayout>
      <PageHeader
        title="ID Cards, Receipts & PDF Print Center"
        subtitle="Generate official campus photo IDs, tuition receipts, employee payslips, transcripts, and route manifests"
        actions={
          <button
            type="button"
            onClick={onOpenSchoolSettings}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Edit Logo &amp; Campus Info</span>
          </button>
        }
      />

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <SchoolLogoMark profile={schoolProfile} size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="m-0 text-[18px] font-semibold text-[var(--text)] wrap-anywhere">
                  {schoolProfile.name}
                </h2>
                <span className="font-mono text-[12px] font-semibold text-[var(--accent-text)]">
                  {schoolProfile.schoolCode}
                </span>
              </div>
              <p className="m-0 mt-1 flex flex-wrap items-center gap-2 text-[12px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1 wrap-anywhere">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{schoolProfile.address}</span>
                </span>
                <span>·</span>
                <span className="font-mono">{schoolProfile.phone}</span>
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--text-muted)]">
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Browser Print &rarr; Save as PDF</span>
          </span>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-2" role="tablist" aria-label="Document category tabs">
          {categoryTabs.map((tab) => {
            const active = category === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.key)}
                className={`inline-flex min-h-[36px] items-center gap-2 rounded-[var(--radius-sm)] border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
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
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search person, invoice ID, report card, or route..."
              aria-label="Search printable documents"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              id="doc-type-select"
              aria-label="Document Type"
              value={category}
              onChange={(e) => setCategory(e.target.value as DocCategory)}
              className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
            >
              <option value="ids">Campus ID Cards</option>
              <option value="receipts">Fee Receipts</option>
              <option value="payslips">Employee Payslips</option>
              <option value="transcripts">Report Card Transcripts</option>
              <option value="routes">Bus Route Manifests</option>
            </select>

            {category === 'ids' ? (
              <select
                id="doc-role-select"
                aria-label="Filter ID Role"
                value={idRoleFilter}
                onChange={(e) =>
                  setIdRoleFilter(
                    e.target.value as 'All' | 'Student' | 'Employee' | 'Faculty' | 'Substitute'
                  )
                }
                className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
              >
                <option value="All">All Roles</option>
                <option value="Student">Students</option>
                <option value="Employee">Employees</option>
                <option value="Faculty">Faculty</option>
                <option value="Substitute">Substitutes</option>
              </select>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>Showing {activeShowingCount} printable documents</span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          ) : null}
        </div>
      </Card>

      {category === 'ids' ? (
        idCandidates.length === 0 ? (
          <EmptyState
            icon={IdCard}
            title="No ID card records match search"
            message="Try clearing your search input or choosing All Roles."
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  Reset Filters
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
                    className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                  >
                    <IdCard className="h-4 w-4" aria-hidden="true" />
                    <span>Preview &amp; Print ID Pass</span>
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
                      {item.role} · {item.code}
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
            title="No fee receipts found"
            message="Try another search query."
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  Reset Search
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
                    className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                  >
                    <Receipt className="h-4 w-4" aria-hidden="true" />
                    <span>Print Receipt / PDF</span>
                  </button>
                }
              >
                <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                  <span className="font-mono font-semibold text-[var(--accent-text)]">{inv.invoiceNumber}</span>
                  <span className="font-semibold">{inv.status}</span>
                </div>
                <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                  {inv.studentName}
                </h3>
                <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">{inv.category}</p>
                <p className="m-0 font-mono text-[20px] font-bold text-[var(--text)] tabular-nums">
                  ${inv.amount.toLocaleString()}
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
            title="No employee payslips found"
            message="Try another search query."
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  Reset Search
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
                      className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                    >
                      <Wallet className="h-4 w-4" aria-hidden="true" />
                      <span>Print Payslip PDF</span>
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
                        {member.role} · {member.department}
                      </p>
                      <p className="m-0 mt-2 font-mono text-[18px] font-bold text-[var(--text)] tabular-nums">
                        ${net.toLocaleString()} net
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
            title="No transcripts found"
            message="Try another search query."
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  Reset Search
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
                      className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                    >
                      <Award className="h-4 w-4" aria-hidden="true" />
                      <span>Print Official Transcript</span>
                    </button>
                  }
                >
                  <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                    <span>{rep.term}</span>
                    <span className="font-semibold text-[var(--accent-text)]">{rep.status}</span>
                  </div>
                  <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                    {rep.studentName}
                  </h3>
                  <p className="m-0 font-mono text-[18px] font-bold text-[var(--text)] tabular-nums">
                    {rep.gpa.toFixed(2)} GPA · {rep.averageScore}%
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
            title="No route manifests found"
            message="Try another search query."
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  Reset Search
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
                      className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                    >
                      <Bus className="h-4 w-4" aria-hidden="true" />
                      <span>Print Route Manifest</span>
                    </button>
                  }
                >
                  <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                    <span className="font-mono">{extra.vehicleNumber}</span>
                    <span>{extra.stops.length} stops</span>
                  </div>
                  <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                    {route.routeName}
                  </h3>
                  <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                    {route.driver} · {route.departureTime}
                  </p>
                </Card>
              );
            })}
          </CardGrid>
        )
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[12px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-2">
          <FileCheck className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
          <span>All templates automatically embed your School Logo, Location &amp; Signatory</span>
        </span>
      </div>
    </PageLayout>
  );
}
