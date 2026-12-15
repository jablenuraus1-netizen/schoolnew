# Oakridge Academy Operations — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every unspecified path in `/databases/{database}/documents` rejects all reads and writes.
2. **Workspace Ownership & Verified Identity**: Every user workspace lives under `/users/{userId}`. All subcollection writes require `request.auth != null`, `request.auth.token.email_verified == true`, `request.auth.uid == userId`, and parent existence (`exists(/databases/$(database)/documents/users/$(userId))`).
3. **PII Isolation**: User email is isolated in `/users/{userId}/private/info` and user language preferences in `/users/{userId}/private/preferences` (`isOwner(userId)` only). Student guardian emails/phones, medical records, and HR payroll reside exclusively inside `/users/{userId}/...` subcollections gated by `isOwner(userId)` (or `isAdmin()`), never exposed via blanket `isSignedIn()` reads.
4. **Immutable Ownership & Server Timestamps**: Every document requires `ownerId == request.auth.uid` on create, `incoming().ownerId == existing().ownerId` and `incoming().createdAt == existing().createdAt` on update, and `incoming().createdAt == request.time` / `incoming().updatedAt == request.time`.
5. **Path Hardening & Bounded Payloads**: Every document ID must match `^[a-zA-Z0-9_-]{1,128}$`. Every string and list has explicit upper/lower bounds synced with `firebase-blueprint.json` (grades `1..12`, Bangladesh GPA `0..5.0`).
6. **Terminal State Locking**: Finalized statuses (`Graduated` students, `Paid` invoices, `Published` exams, `Enrolled`/`Rejected` admissions) cannot be mutated by non-admin users once settled unless overridden by `isAdmin()`.
7. **Query Enforcement**: Every `allow list` rule evaluates `isOwner(userId) && resource.data.ownerId == request.auth.uid` so list queries cannot scrape across tenants.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection**: `{ "id": "crs-9", "ownerId": "uid1", ..., "isAdmin": true }` on `/users/uid1/courses/crs-9` -> `PERMISSION_DENIED` (blocked by `keys().hasOnly(...)`).
2. **Cross-Tenant Spoofed `ownerId`**: `{ "id": "crs-9", "ownerId": "victimUid", ... }` written by `attackerUid` -> `PERMISSION_DENIED` (`ownerId == request.auth.uid`).
3. **Unverified Email Spoof**: Request where `token.email == "jablenur.aus1@gmail.com"` and `token.email_verified == false` -> `PERMISSION_DENIED` (`email_verified == true` check).
4. **Privilege Self-Escalation on Profile**: Creating `/users/uid1` with `"role": "superadmin"` -> `PERMISSION_DENIED` (`role in ['dean', 'staff']`).
5. **Cross-User PII Read**: Reading `/users/victimUid/private/info` or `/users/victimUid/medicalRecords/med-1` as `attackerUid` -> `PERMISSION_DENIED`.
6. **Unfiltered List Scraping**: Listing `/users/victimUid/students` without ownership -> `PERMISSION_DENIED` (`isOwner(userId) && resource.data.ownerId == request.auth.uid`).
7. **ID Poisoning**: Creating `/users/uid1/books/bad..id$%` or a 1,500-char doc ID -> `PERMISSION_DENIED` (`isValidId(bookId)`).
8. **Client-Spoofed Timestamp**: Creating `/users/uid1/events/evt-9` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
9. **Immutable Field Mutation**: Updating `ownerId` or `createdAt` on `/users/uid1/invoices/inv-1` -> `PERMISSION_DENIED`.
10. **Terminal State Bypass**: Non-admin updating an invoice already marked `status: "Paid"` -> `PERMISSION_DENIED`.
11. **Array Exhaustion / Type Poisoning**: Creating faculty doc with `subjects: [123]` or `subjects` exceeding 20 elements -> `PERMISSION_DENIED`.
12. **Value Overflow / Denial of Wallet**: Creating announcement with 100KB `message` string -> `PERMISSION_DENIED` (`message.size() <= 800`).
