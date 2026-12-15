import React, { useState } from "react";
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

export const GradebookTranscriptsView: React.FC<GradebookTranscriptsViewProps> = ({
  role,
  lang = "en",
}) => {
  const [entries, setEntries] = useState<GradeEntry[]>(INITIAL_GRADES);
  const canEdit = hasMinLevel(role, "teacher");

  const updateScore = (id: string, nextScore: number) => {
    if (!canEdit) return;
    const clamped = Math.max(0, Math.min(100, Number.isNaN(nextScore) ? 0 : nextScore));
    setEntries((prev) => prev.map((item) => (item.id === id ? { ...item, score: clamped } : item)));
  };

  return (
    <section style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <div>
        <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>
          {lang === "bn" ? "নম্বরপত্র ও ট্রান্সক্রিপ্ট" : "Gradebook & Transcripts"}
        </h2>
        <p style={{ margin: "0.2rem 0 0", fontSize: "0.8rem", opacity: 0.8 }}>
          {lang === "bn"
            ? `রোল: ${role} (Lv ${ROLE_LEVEL[role]}) — ${canEdit ? "সম্পাদনা সক্রিয়" : "শুধুমাত্র দেখার অনুমতি"}`
            : `Role: ${role} (Lv ${ROLE_LEVEL[role]}) — ${canEdit ? "Edit enabled" : "Read-only view"}`}
        </p>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.3)" }}>
              {lang === "bn" ? "শিক্ষার্থী" : "Student"}
            </th>
            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.3)" }}>
              {lang === "bn" ? "বিষয়" : "Subject"}
            </th>
            <th style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.3)" }}>
              {lang === "bn" ? "নম্বর" : "Score"}
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((row) => (
            <tr key={row.id}>
              <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.15)" }}>{row.studentName}</td>
              <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.15)" }}>{row.subject}</td>
              <td style={{ padding: "0.5rem", borderBottom: "1px solid rgba(148,163,184,0.15)" }}>
                <input
                  type="number"
                  min={0}
                  max={100}
                  disabled={!canEdit}
                  value={row.score}
                  onChange={(e) => updateScore(row.id, Number(e.target.value))}
                  style={{ width: "4.5rem", padding: "0.2rem 0.35rem" }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};
