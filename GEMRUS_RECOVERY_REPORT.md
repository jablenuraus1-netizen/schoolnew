# GemRus ERP Recovery & Audit Report

- **Timestamp**: 2026-12-15T01:48:00-08:00
- **App Name**: GemRus Academy (Bangladesh School Management ERP · `GEM-BD-2026`)
- **Build & Static Verification Status**:
  - `npx tsc --noEmit`: **0 errors** (exit code `0`)
  - `npx eslint .`: **0 errors** (exit code `0`)
  - `npm run build` (`vite build`): **Succeeded** (`dist/index.html`, `dist/assets/*.css`, `dist/assets/*.js`)
  - Translation key parity (`src/i18n/translations.ts`): **244 / 244 keys matched** between `en` and `bn` with zero missing or empty entries.

## Task 1 — Bangla (`bn-BD`) Language Option & Typography
- **Reachable Language Switchers (`EN` / `বাংলা`)**:
  - Header bar (`src/components/TopBar.tsx`), Theme & Preferences modal (`src/components/ThemePickerModal.tsx`), and Mobile Navigation Drawer (`src/components/Sidebar.tsx`).
- **Persistence**:
  - `localStorage` (`gemrus_language_v1`, default `'en'`) synchronized with Firestore (`/users/{uid}/private/preferences` via `src/lib/erpFirestore.ts`) and `<html lang="en|bn">`.
- **Regional Formatting & Typography**:
  - **Font Stack**: Loaded `Noto Sans Bengali` alongside `Plus Jakarta Sans`, `Fraunces`, and `JetBrains Mono` in `index.html`; `html[lang="bn"]` rules in `src/styles/tokens.css` apply `Noto Sans Bengali`, relaxed line-heights (`1.72` / `1.42`), and `letter-spacing: 0 !important` overrides on all `tracking-*` classes so joined Bengali conjuncts never clip.
  - **bn-BD Standards**: BDT (`৳`), `Asia/Dhaka` localized dates, revised Bangla Academy Bengali calendar (`বঙ্গাব্দ`), Bangla numerals (`০-৯`), Bangladesh districts (`BD_DISTRICTS`), Grades 1–12 (`১ম–১২শ শ্রেণি`), academic session (`শিক্ষাবর্ষ ২০২৬–২০২৭`), and `5.00` GPA scale (`জিপিএ ৫.০০`).
  - **Full Module & Printable Coverage**: Localized shell, modals (`AddStudentModal`, `StudentDrawerModal`, `EntityFormModal`, `DeleteConfirmModal`, `SchoolProfileModal`, `GoogleDriveBackupModal`, `ThemePickerModal`, `PrintDocumentModal`), `ErrorBoundary`, CSV/JSON backup labels, all 10 Recharts visualizations in `src/components/charts/AdvancedCharts.tsx`, and all 27 module views (`src/components/views/*`).

## Task 2 — Android (`320px` & `375px`) UI Audit & Fixes
- **Zero Horizontal Overflow**: `html, body, #root` enforce `max-width: 100%; overflow-x: clip`, cards/charts include `min-w-0` and `wrap-anywhere`, TopBar action clusters wrap safely (`flex-wrap`) at 320px, and mobile drawer caps width to `min(19rem, calc(100vw - 1rem))`.
- **Touch Targets & Keyboard Safety**: Mobile buttons, selects, and action controls enforce `min-h-[48px]` (with `h-12 w-12` on icon/stepper buttons), mobile form inputs/selects use `16px` (`text-base sm:text-sm`) with `scroll-margin-bottom: 112px` to prevent iOS/Android auto-zoom and software keyboard occlusion, and dialogs cap height to `max-h-[90dvh]` with `env(safe-area-inset-bottom)` padding.
- **Responsive Charts & Controls**: `VolcanicChartWrapper` keeps `LIVE/PAUSED`, `Shuffle`, `Pause/Resume`, and `Save` visible and wrapping with `48px` mobile touch targets; Recharts Y-axes specify explicit numeric widths and `margin={{ left: 0 }}`.
- **Limitation (Headless Browser)**: `chromium`, `google-chrome`, and `playwright` binaries are not installed in this container (`command -v` returned missing), so automated headless DOM viewport screenshots could not be captured here.
