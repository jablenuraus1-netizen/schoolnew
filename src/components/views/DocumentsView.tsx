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
  Search,
  Wallet,
} from 'lucide-react';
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
import { EntityAvatar } from '../EntityAvatar';
import { NeuronButton } from '../NeuronButton';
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

  return (
    <div className="space-y-5">
      {/* School Identity & Print Header Card */}
      <section className="theme-surface-card rounded-2xl p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <SchoolLogoMark profile={schoolProfile} size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-display text-lg font-semibold text-[var(--theme-text)]">
                  {schoolProfile.name}
                </h2>
                <span className="font-mono text-xs text-[var(--theme-primary-text)]">
                  {schoolProfile.schoolCode}
                </span>
              </div>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--theme-text-subtle)]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{schoolProfile.address}</span>
                </span>
                <span>·</span>
                <span>{schoolProfile.phone}</span>
              </p>
            </div>
          </div>

          <NeuronButton variant="cyan" size="sm" onClick={onOpenSchoolSettings}>
            <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Edit Logo &amp; Campus Info</span>
          </NeuronButton>
        </div>
      </section>

      {/* Filter Toolbar with Dropdowns */}
      <section className="card-enter rounded-2xl theme-glass-panel p-4 sm:p-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-subtle)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search person, invoice ID, report card, or route..."
              aria-label="Search printable documents"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label htmlFor="doc-type-select" className="sr-only">
                Document Type
              </label>
              <select
                id="doc-type-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as DocCategory)}
                className="theme-input h-11 rounded-xl px-3.5 text-sm"
              >
                <option value="ids">Campus ID Cards</option>
                <option value="receipts">Fee Receipts</option>
                <option value="payslips">Employee Payslips</option>
                <option value="transcripts">Report Card Transcripts</option>
                <option value="routes">Bus Route Manifests</option>
              </select>
            </div>

            {category === 'ids' ? (
              <div>
                <label htmlFor="doc-role-select" className="sr-only">
                  Filter ID Role
                </label>
                <select
                  id="doc-role-select"
                  value={idRoleFilter}
                  onChange={(e) =>
                    setIdRoleFilter(
                      e.target.value as
                        | 'All'
                        | 'Student'
                        | 'Employee'
                        | 'Faculty'
                        | 'Substitute'
                    )
                  }
                  className="theme-input h-11 rounded-xl px-3.5 text-sm"
                >
                  <option value="All">All Roles</option>
                  <option value="Student">Students</option>
                  <option value="Employee">Employees</option>
                  <option value="Faculty">Faculty</option>
                  <option value="Substitute">Substitutes</option>
                </select>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {category === 'ids' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {idCandidates.map((item, idx) => (
            <article
              key={item.key}
              style={{ animationDelay: `${idx * 25}ms` }}
              className="flex h-full flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 transition-colors hover:border-[rgba(var(--theme-primary-rgb),0.45)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
            >
              <div className="flex items-start gap-3">
                <EntityAvatar
                  entityId={
                    item.payload.kind === 'id-card' ? item.payload.entityId : item.key
                  }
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
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--theme-primary-text)]">
                    {item.role} · {item.code}
                  </p>
                  <h3 className="mt-0.5 truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                    {item.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-[var(--theme-text-subtle)]">
                    {item.detail}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-end border-t border-[var(--theme-border)] pt-3">
                <button
                  type="button"
                  onClick={() => onPrintDocument(item.payload)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[rgba(var(--theme-primary-rgb),0.28)] bg-[rgba(var(--theme-primary-rgb),0.1)] px-3 py-2 text-xs font-semibold text-[var(--theme-primary-text)] transition-colors hover:bg-[rgba(var(--theme-primary-rgb),0.2)]"
                >
                  <IdCard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Preview &amp; Print ID Pass</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {category === 'receipts' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {invoices
            .filter(
              (inv) =>
                !qLower ||
                inv.invoiceNumber.toLowerCase().includes(qLower) ||
                inv.studentName.toLowerCase().includes(qLower)
            )
            .map((inv) => (
              <article
                key={inv.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[var(--theme-text-subtle)]">
                    <span className="font-mono font-semibold text-[var(--theme-primary-text)]">
                      {inv.invoiceNumber}
                    </span>
                    <span className="font-semibold">{inv.status}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-[var(--theme-text)]">
                    {inv.studentName}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--theme-text-subtle)]">{inv.category}</p>
                  <p className="mt-3 font-mono text-xl font-bold text-[var(--theme-text)] tabular-nums">
                    ${inv.amount.toLocaleString()}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onPrintDocument({ kind: 'receipt', invoice: inv })}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[rgba(var(--theme-primary-rgb),0.28)] bg-[rgba(var(--theme-primary-rgb),0.1)] px-3 py-2 text-xs font-semibold text-[var(--theme-primary-text)] hover:bg-[rgba(var(--theme-primary-rgb),0.2)]"
                >
                  <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Print Receipt / PDF</span>
                </button>
              </article>
            ))}
        </div>
      ) : null}

      {category === 'payslips' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {staff
            .filter(
              (m) =>
                !qLower ||
                m.name.toLowerCase().includes(qLower) ||
                m.role.toLowerCase().includes(qLower)
            )
            .map((member) => {
              const pay = getPayrollExtra(member.id, member.monthlySalary);
              const net = Math.max(0, member.monthlySalary + pay.allowance - pay.deduction);
              return (
                <article
                  key={member.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4"
                >
                  <div className="flex items-start gap-3">
                    <EntityAvatar entityId={member.id} name={member.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                        {member.name}
                      </h3>
                      <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                        {member.role} · {member.department}
                      </p>
                      <p className="mt-2 font-mono text-lg font-bold text-[var(--theme-text)] tabular-nums">
                        ${net.toLocaleString()} net
                      </p>
                    </div>
                  </div>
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
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[rgba(var(--theme-primary-rgb),0.28)] bg-[rgba(var(--theme-primary-rgb),0.1)] px-3 py-2 text-xs font-semibold text-[var(--theme-primary-text)] hover:bg-[rgba(var(--theme-primary-rgb),0.2)]"
                  >
                    <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Print Payslip PDF</span>
                  </button>
                </article>
              );
            })}
        </div>
      ) : null}

      {category === 'transcripts' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reports
            .filter(
              (r) =>
                !qLower ||
                r.studentName.toLowerCase().includes(qLower) ||
                r.term.toLowerCase().includes(qLower)
            )
            .map((rep) => {
              const matchedStudent = students.find(
                (s) => s.name.toLowerCase() === rep.studentName.toLowerCase()
              );
              return (
                <article
                  key={rep.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[var(--theme-text-subtle)]">
                      <span>{rep.term}</span>
                      <span className="font-semibold text-[var(--theme-primary-text)]">
                        {rep.status}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-semibold text-[var(--theme-text)]">
                      {rep.studentName}
                    </h3>
                    <p className="mt-2 font-mono text-lg font-bold text-[var(--theme-text)] tabular-nums">
                      {rep.gpa.toFixed(2)} GPA · {rep.averageScore}%
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onPrintDocument({
                        kind: 'transcript',
                        report: rep,
                        student: matchedStudent,
                      })
                    }
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[rgba(var(--theme-primary-rgb),0.28)] bg-[rgba(var(--theme-primary-rgb),0.1)] px-3 py-2 text-xs font-semibold text-[var(--theme-primary-text)] hover:bg-[rgba(var(--theme-primary-rgb),0.2)]"
                  >
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Print Official Transcript</span>
                  </button>
                </article>
              );
            })}
        </div>
      ) : null}

      {category === 'routes' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {routes
            .filter(
              (r) =>
                !qLower ||
                r.routeName.toLowerCase().includes(qLower) ||
                r.driver.toLowerCase().includes(qLower)
            )
            .map((route) => {
              const extra = getRouteExtra(route.id);
              return (
                <article
                  key={route.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[var(--theme-text-subtle)]">
                      <span className="font-mono">{extra.vehicleNumber}</span>
                      <span>{extra.stops.length} stops</span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-semibold text-[var(--theme-text)]">
                      {route.routeName}
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--theme-text-subtle)]">
                      {route.driver} · {route.departureTime}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onPrintDocument({ kind: 'route-manifest', route, extra })
                    }
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[rgba(var(--theme-primary-rgb),0.28)] bg-[rgba(var(--theme-primary-rgb),0.1)] px-3 py-2 text-xs font-semibold text-[var(--theme-primary-text)] hover:bg-[rgba(var(--theme-primary-rgb),0.2)]"
                  >
                    <Bus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Print Route Manifest</span>
                  </button>
                </article>
              );
            })}
        </div>
      ) : null}

      {/* Quick Print Stats Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-3 text-xs text-[var(--theme-text-subtle)]">
        <span className="inline-flex items-center gap-1.5">
          <FileCheck className="h-3.5 w-3.5 text-[var(--theme-primary-text)]" aria-hidden="true" />
          <span>All templates automatically embed your School Logo, Location &amp; Signatory</span>
        </span>
        <span className="inline-flex items-center gap-1 font-mono">
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Browser Print → Save as PDF</span>
        </span>
      </div>
    </div>
  );
}
