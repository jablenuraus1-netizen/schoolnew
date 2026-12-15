import React from "react";
import { hasMinLevel, ROLE_LEVEL, type SchoolRole } from "../../types/permissions";

export interface AuditEventItem {
  id: string;
  actorRole: SchoolRole;
  summaryEn: string;
  summaryBn: string;
  timestamp: string;
}

export interface AuditLogCenterViewProps {
  role: SchoolRole;
  lang?: "en" | "bn";
  events?: AuditEventItem[];
}

const DEFAULT_EVENTS: AuditEventItem[] = [
  {
    id: "a1",
    actorRole: "admin",
    summaryEn: "Role hierarchy & sidebar permission badge verified",
    summaryBn: "রোল হায়ারার্কি ও সাইডবার অনুমতি ব্যাজ যাচাই করা হয়েছে",
    timestamp: "Today",
  },
  {
    id: "a2",
    actorRole: "principal",
    summaryEn: "Reviewed pending term approvals and fee waivers",
    summaryBn: "অমীমাংসিত টার্ম অনুমোদন ও ফি ছাড় পর্যালোচনা করা হয়েছে",
    timestamp: "Today",
  },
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

export const AuditLogCenterView: React.FC<AuditLogCenterViewProps> = ({
  role,
  lang = "en",
  events = DEFAULT_EVENTS,
}) => {
  const allowed = hasMinLevel(role, "principal");

  if (!allowed) {
    return (
      <section style={{ padding: "clamp(0.85rem, 3vw, 1.25rem)", maxWidth: "1280px", margin: "0 auto" }}>
        <div
          style={{
            ...CARD_STYLE,
            padding: "1rem 1.25rem",
            fontSize: "0.88rem",
            color: "var(--text)",
          }}
        >
          {lang === "bn"
            ? `অডিট লগ দেখতে কমপক্ষে Principal (Lv 70) প্রয়োজন। বর্তমান রোল: ${role} (Lv ${ROLE_LEVEL[role]})।`
            : `Audit log requires Principal (Lv 70) or higher. Current role: ${role} (Lv ${ROLE_LEVEL[role]}).`}
        </div>
      </section>
    );
  }

  return (
    <section
      style={{
        padding: "clamp(0.85rem, 3vw, 1.25rem)",
        display: "flex",
        flexDirection: "column",
        gap: "0.95rem",
        maxWidth: "1280px",
        margin: "0 auto",
        color: "var(--text)",
      }}
    >
      <div style={{ ...CARD_STYLE, padding: "1rem 1.25rem" }}>
        <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700, color: "var(--text)" }}>
          {lang === "bn" ? "অডিট ও কার্যক্রম লগ" : "Audit & Activity Log"}
        </h2>
        <p style={{ margin: "0.25rem 0 0", fontSize: "0.82rem", color: "var(--text-muted)" }}>
          {lang === "bn"
            ? `মোট ${events.length}টি কার্যক্রম রেকর্ড রয়েছে`
            : `${events.length} recorded activity events`}
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
        {events.map((ev) => (
          <article
            key={ev.id}
            style={{
              ...CARD_STYLE,
              padding: "0.9rem 1.15rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.6rem",
              fontSize: "0.86rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
              <span
                style={{
                  ...SUBCARD_STYLE,
                  padding: "0.2rem 0.55rem",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "var(--accent-text, var(--accent))",
                }}
              >
                {ev.actorRole} · Lv {ROLE_LEVEL[ev.actorRole]}
              </span>
              <span style={{ color: "var(--text)" }}>{lang === "bn" ? ev.summaryBn : ev.summaryEn}</span>
            </div>
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{ev.timestamp}</span>
          </article>
        ))}
      </div>
    </section>
  );
};
