import React, { useMemo, useState } from "react";
import { hasMinLevel, ROLE_LEVEL, type SchoolRole } from "../../types/permissions";

export interface FeeRecord {
  id: string;
  studentName: string;
  tuition: number;
  waiver: number;
  paid: number;
}

export interface FeeLedgerScholarshipsViewProps {
  role: SchoolRole;
  lang?: "en" | "bn";
}

const INITIAL_FEES: FeeRecord[] = [
  { id: "f1", studentName: "Arafat Hossain", tuition: 8000, waiver: 1000, paid: 5000 },
  { id: "f2", studentName: "Nusrat Jahan", tuition: 8000, waiver: 2000, paid: 6000 },
  { id: "f3", studentName: "Tanvir Ahmed", tuition: 8000, waiver: 0, paid: 4000 },
];

export const FeeLedgerScholarshipsView: React.FC<FeeLedgerScholarshipsViewProps> = ({
  role,
  lang = "en",
}) => {
  const [records, setRecords] = useState<FeeRecord[]>(INITIAL_FEES);
  const canApprove = hasMinLevel(role, "principal");

  const totals = useMemo(() => {
    return records.reduce(
      (acc, r) => {
        const netDue = Math.max(0, r.tuition - r.waiver - r.paid);
        acc.tuition += r.tuition;
        acc.waiver += r.waiver;
        acc.paid += r.paid;
        acc.due += netDue;
        return acc;
      },
      { tuition: 0, waiver: 0, paid: 0, due: 0 }
    );
  }, [records]);

  const grantExtraWaiver = (id: string) => {
    if (!canApprove) return;
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, waiver: Math.min(r.tuition, r.waiver + 500) } : r))
    );
  };

  return (
    <section style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <div>
        <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>
          {lang === "bn" ? "ফি লেজার ও বৃত্তি" : "Fee Ledger & Waivers"}
        </h2>
        <p style={{ margin: "0.2rem 0 0", fontSize: "0.8rem", opacity: 0.8 }}>
          {lang === "bn"
            ? `রোল: ${role} (Lv ${ROLE_LEVEL[role]}) — মোট বকেয়া: ৳${totals.due}`
            : `Role: ${role} (Lv ${ROLE_LEVEL[role]}) — Total Due: $${totals.due}`}
        </p>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.3)" }}>
              {lang === "bn" ? "শিক্ষার্থী" : "Student"}
            </th>
            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.3)" }}>
              {lang === "bn" ? "বৃত্তি/ছাড়" : "Waiver"}
            </th>
            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.3)" }}>
              {lang === "bn" ? "বকেয়া" : "Due"}
            </th>
            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.3)" }}>
              {lang === "bn" ? "পদক্ষেপ" : "Action"}
            </th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => {
            const due = Math.max(0, r.tuition - r.waiver - r.paid);
            return (
              <tr key={r.id}>
                <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.15)" }}>{r.studentName}</td>
                <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.15)" }}>{r.waiver}</td>
                <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.15)" }}>{due}</td>
                <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.15)" }}>
                  <button type="button" disabled={!canApprove} onClick={() => grantExtraWaiver(r.id)}>
                    {lang === "bn" ? "+৫০০ ছাড়" : "+500 Waiver"}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
};
