import React, { useMemo, useState } from "react";
import { hasMinLevel, ROLE_LEVEL, type SchoolRole } from "../../types/permissions";

export interface GradeEntry {
  id: string;
  studentName: string;
  subject: string;
  score: number;
}

export interface GradebookTranscriptsViewProps {
  role: SchoolRole;
  lang?: "en" | "bn";
}

const INITIAL_GRADES: GradeEntry[] = [
  { id: "g1", studentName: "Arafat Hossain", subject: "Mathematics", score: 88 },
  { id: "g2", studentName: "Nusrat Jahan", subject: "Bangla & Literature", score: 92 },
  { id: "g3", studentName: "Tanvir Ahmed", subject: "General Science", score: 79 },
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

function getLetterGrade(score: number): string {
  if (score >= 80) return "A+";
  if (score >= 70) return "A";
  if (score >= 60) return "A-";
  if (score >= 50) return "B";
  if (score >= 40) return "C";
  return "F";
}

export const GradebookTranscriptsView: React.FC<GradebookTranscriptsViewProps> = ({
  role,
  lang = "en",
}) => {
  const [entries, setEntries] = useState<GradeEntry[]>(INITIAL_GRADES);
  const canEdit = hasMinLevel(role, "teacher");

  const averageScore = useMemo(() => {
    if (entries.length === 0) return 0;
    const total = entries.reduce((sum, item) => sum + item.score, 0);
    return Math.round((total / entries.length) * 10) / 10;
  }, [entries]);

  const updateScore = (id: string, nextScore: number) => {
    if (!canEdit) return;
    const clamped = Math.max(0, Math.min(100, Number.isNaN(nextScore) ? 0 : nextScore));
    setEntries((prev) => prev.map((item) => (item.id === id ? { ...item, score: clamped } : item)));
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
            {lang === "bn" ? "নম্বরপত্র ও ট্রান্সক্রিপ্ট" : "Gradebook & Transcripts"}
          </h2>
          <p style={{ margin: "0.25rem 0 0", fontSize: "0.82rem", color: "var(--text-muted)" }}>
            {lang === "bn"
              ? `রোল: ${role} (Lv ${ROLE_LEVEL[role]}) · ${canEdit ? "সম্পাদনা সক্রিয়" : "শুধুমাত্র দেখার অনুমতি"}`
              : `Role: ${role} (Lv ${ROLE_LEVEL[role]}) · ${canEdit ? "Edit enabled" : "Read-only view"}`}
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
          <div style={{ ...SUBCARD_STYLE, padding: "0.5rem 0.85rem", minWidth: "110px" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              {lang === "bn" ? "গড় নম্বর" : "Class Average"}
            </div>
            <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--accent-text, var(--accent))" }}>
              {averageScore}%
            </div>
          </div>
          <div style={{ ...SUBCARD_STYLE, padding: "0.5rem 0.85rem", minWidth: "110px" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              {lang === "bn" ? "মোট রেকর্ড" : "Records"}
            </div>
            <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text)" }}>
              {entries.length}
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
        {entries.map((row) => (
          <article
            key={row.id}
            style={{
              ...CARD_STYLE,
              padding: "1rem 1.1rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "0.9rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.96rem", color: "var(--text)" }}>{row.studentName}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>{row.subject}</div>
              </div>
              <span
                style={{
                  padding: "0.2rem 0.6rem",
                  borderRadius: "999px",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  background: "var(--accent-soft, var(--surface-2))",
                  color: "var(--accent-text, var(--accent))",
                  border: "1px solid var(--border)",
                }}
              >
                {getLetterGrade(row.score)}
              </span>
            </div>

            <div
              style={{
                ...SUBCARD_STYLE,
                padding: "0.6rem 0.75rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.5rem",
              }}
            >
              <label htmlFor={`score-${row.id}`} style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)" }}>
                {lang === "bn" ? "নম্বর (০–১০০)" : "Score (0–100)"}
              </label>
              <input
                id={`score-${row.id}`}
                type="number"
                min={0}
                max={100}
                disabled={!canEdit}
                value={row.score}
                onChange={(e) => updateScore(row.id, Number(e.target.value))}
                style={{
                  width: "4.75rem",
                  padding: "0.3rem 0.45rem",
                  borderRadius: "var(--radius-sm, var(--radius))",
                  border: "1px solid var(--border)",
                  background: "var(--surface)",
                  color: "var(--text)",
                  fontWeight: 600,
                }}
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
