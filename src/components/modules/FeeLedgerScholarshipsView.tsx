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

const CARD_STYLE: React.CSSProperties = {
  background: "var(--surface)",
  color: "var(--text)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
  boxShadow: "var(--shadow)",
};

const SUBCARD_STYLE: React.CSSProperties = {
  background: "var(--surface-2)",
  color: "var(--text)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
};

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
    <section
      style={{
        padding: "clamp(0.85rem, 3vw, 1.25rem)",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
        maxWidth: "1280px",
        margin: "0 auto",
        color: "var(--text)",
      }}
    >
      <div
        style={{
          ...CARD_STYLE,
          padding: "1rem 1.25rem",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.85rem",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700, color: "var(--text)" }}>
            {lang === "bn" ? "ফি লেজার ও বৃত্তি" : "Fee Ledger & Waivers"}
          </h2>
          <p style={{ margin: "0.25rem 0 0", fontSize: "0.82rem", color: "var(--text-muted)" }}>
            {lang === "bn"
              ? `রোল: ${role} (Lv ${ROLE_LEVEL[role]}) · ${canApprove ? "ছাড় অনুমোদন সক্রিয়" : "শুধুমাত্র দেখার অনুমতি"}`
              : `Role: ${role} (Lv ${ROLE_LEVEL[role]}) · ${canApprove ? "Waiver approval enabled" : "Read-only view"}`}
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
          <div style={{ ...SUBCARD_STYLE, padding: "0.5rem 0.85rem", minWidth: "110px" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              {lang === "bn" ? "মোট ছাড়" : "Total Waiver"}
            </div>
            <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--accent-text, var(--accent))" }}>
              {totals.waiver}
            </div>
          </div>
          <div style={{ ...SUBCARD_STYLE, padding: "0.5rem 0.85rem", minWidth: "110px" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              {lang === "bn" ? "মোট বকেয়া" : "Total Due"}
            </div>
            <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text)" }}>
              {totals.due}
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))",
          gap: "0.95rem",
        }}
      >
        {records.map((r) => {
          const due = Math.max(0, r.tuition - r.waiver - r.paid);
          const enabled = canApprove && r.waiver < r.tuition;
          return (
            <article
              key={r.id}
              style={{
                ...CARD_STYLE,
                padding: "1rem 1.1rem",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "0.9rem",
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.96rem", color: "var(--text)" }}>{r.studentName}</div>
                <div
                  style={{
                    ...SUBCARD_STYLE,
                    padding: "0.65rem 0.75rem",
                    marginTop: "0.65rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.35rem",
                    fontSize: "0.82rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--text-muted)" }}>{lang === "bn" ? "বৃত্তি/ছাড়" : "Waiver"}</span>
                    <strong>{r.waiver}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--text-muted)" }}>{lang === "bn" ? "বকেয়া" : "Due"}</span>
                    <strong>{due}</strong>
                  </div>
                </div>
              </div>

              <button type="button"
                disabled={!enabled}
                onClick={() => grantExtraWaiver(r.id)}
                style={{ minHeight: "44px", touchAction: "manipulation", padding: "0.48rem 0.8rem",
                  borderRadius: "var(--radius-sm, var(--radius))",
                  border: "1px solid var(--border)",
                  background: enabled ? "var(--accent)" : "var(--surface-2)",
                  color: enabled ? "var(--on-accent, #ffffff)" : "var(--text-muted)",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  cursor: enabled ? "pointer" : "not-allowed",
                  opacity: enabled ? 1 : 0.65, }}>
                {lang === "bn" ? "+৫০০ ছাড় দিন" : "+500 Waiver"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
};
