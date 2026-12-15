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

export const AuditLogCenterView: React.FC<AuditLogCenterViewProps> = ({
  role,
  lang = "en",
  events = DEFAULT_EVENTS,
}) => {
  const allowed = hasMinLevel(role, "principal");

  if (!allowed) {
    return (
      <section style={{ padding: "1rem", fontSize: "0.85rem" }}>
        {lang === "bn"
          ? `অডিট লগ দেখতে কমপক্ষে Principal (Lv 70) প্রয়োজন। বর্তমান রোল: ${role} (Lv ${ROLE_LEVEL[role]})।`
          : `Audit log requires Principal (Lv 70) or higher. Current role: ${role} (Lv ${ROLE_LEVEL[role]}).`}
      </section>
    );
  }

  return (
    <section style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>
        {lang === "bn" ? "অডিট ও কার্যক্রম লগ" : "Audit & Activity Log"}
      </h2>
      <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "0.85rem" }}>
        {events.map((ev) => (
          <li key={ev.id}>
            <strong>[{ev.actorRole} · Lv {ROLE_LEVEL[ev.actorRole]}]</strong>{" "}
            {lang === "bn" ? ev.summaryBn : ev.summaryEn} <span>({ev.timestamp})</span>
          </li>
        ))}
      </ul>
    </section>
  );
};
