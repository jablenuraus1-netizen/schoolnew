import {
  getAllEntityPhotos,
  getAllPayrollExtras,
  getAllRouteExtras,
  saveEntityPhoto,
  savePayrollExtra,
  saveRouteExtra,
  saveSchoolProfile,
} from './mediaStorage';
import type {
  AdmissionApplication,
  Announcement,
  Book,
  BusRoute,
  Club,
  Course,
  DormRoom,
  Exam,
  FacultyMember,
  HomeworkTask,
  IncidentRecord,
  InventoryItem,
  Invoice,
  LeaveRequest,
  MealMenu,
  MedicalRecord,
  NoticeItem,
  ParentProfile,
  PayrollRecordExtra,
  ReportCard,
  SchoolEvent,
  SchoolProfile,
  StaffMember,
  Student,
  SubjectAssignment,
  SubstituteTeacher,
  TimetableSession,
  TransportRouteExtra,
} from '../types/school';

export interface CampusBackupCollections {
  students: Student[];
  faculty: FacultyMember[];
  assignments: SubjectAssignment[];
  notices: NoticeItem[];
  courses: Course[];
  exams: Exam[];
  timetable: TimetableSession[];
  homework: HomeworkTask[];
  reports: ReportCard[];
  invoices: Invoice[];
  staff: StaffMember[];
  substitutes: SubstituteTeacher[];
  admissions: AdmissionApplication[];
  leaveRequests: LeaveRequest[];
  books: Book[];
  routes: BusRoute[];
  dormRooms: DormRoom[];
  menus: MealMenu[];
  inventory: InventoryItem[];
  medicalRecords: MedicalRecord[];
  clubs: Club[];
  incidents: IncidentRecord[];
  events: SchoolEvent[];
  announcements: Announcement[];
  parents: ParentProfile[];
}

export interface CampusBackupSnapshot {
  version: 1;
  appName: string;
  exportedAt: string;
  exportedBy: string;
  label?: string;
  schoolProfile: SchoolProfile;
  collections: CampusBackupCollections;
  extras: {
    entityPhotos: Record<string, string>;
    routeExtras: Record<string, TransportRouteExtra>;
    payrollExtras: Record<string, PayrollRecordExtra>;
  };
}

export interface DriveBackupFile {
  id: string;
  name: string;
  size: number;
  modifiedTime: string;
  webViewLink?: string;
  mimeType?: string;
  exportKind?: 'snapshot' | 'module';
}

export class DriveUnauthorizedError extends Error {
  constructor(message = 'Google Drive session expired. Please sign in again.') {
    super(message);
    this.name = 'DriveUnauthorizedError';
  }
}

const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_BASE = 'https://www.googleapis.com/upload/drive/v3';
const BACKUP_FOLDER_NAME = 'Oakridge Academy Backups';

function safeDriveUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' && parsed.hostname.endsWith('google.com')) {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

async function driveFetch(
  url: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);

  const res = await fetch(url, { ...init, headers });
  if (res.status === 401 || res.status === 403) {
    let detail = '';
    try {
      const json = (await res.json()) as { error?: { message?: string } };
      detail = json.error?.message ?? '';
    } catch {
      // Ignore parse error
    }
    if (res.status === 401) {
      throw new DriveUnauthorizedError(
        detail || 'Google Drive access token expired. Sign in again to continue.'
      );
    }
    throw new Error(detail || 'Google Drive permission denied.');
  }

  if (!res.ok) {
    let detail = `Google Drive request failed (${res.status})`;
    try {
      const json = (await res.json()) as { error?: { message?: string } };
      if (json.error?.message) {
        detail = json.error.message;
      }
    } catch {
      // Ignore parse error
    }
    throw new Error(detail);
  }

  return res;
}

export function buildCampusBackupSnapshot(
  schoolProfile: SchoolProfile,
  collections: CampusBackupCollections,
  exportedBy: string,
  label?: string
): CampusBackupSnapshot {
  return {
    version: 1,
    appName: 'Oakridge Academy Operations',
    exportedAt: new Date().toISOString(),
    exportedBy: exportedBy || 'Campus Administrator',
    label: label?.trim() || undefined,
    schoolProfile,
    collections,
    extras: {
      entityPhotos: getAllEntityPhotos(),
      routeExtras: getAllRouteExtras(),
      payrollExtras: getAllPayrollExtras(),
    },
  };
}

export function applyExtrasFromBackup(extras: CampusBackupSnapshot['extras']): void {
  if (extras.entityPhotos && typeof extras.entityPhotos === 'object') {
    for (const [id, dataUrl] of Object.entries(extras.entityPhotos)) {
      if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
        saveEntityPhoto(id, dataUrl);
      }
    }
  }
  if (extras.routeExtras && typeof extras.routeExtras === 'object') {
    for (const [routeId, routeExtra] of Object.entries(extras.routeExtras)) {
      if (routeExtra && typeof routeExtra === 'object') {
        saveRouteExtra(routeId, routeExtra);
      }
    }
  }
  if (extras.payrollExtras && typeof extras.payrollExtras === 'object') {
    for (const [staffId, payrollExtra] of Object.entries(extras.payrollExtras)) {
      if (payrollExtra && typeof payrollExtra === 'object') {
        savePayrollExtra(staffId, payrollExtra);
      }
    }
  }
}

export function applySchoolProfileFromBackup(profile: SchoolProfile): void {
  if (profile && typeof profile.name === 'string') {
    saveSchoolProfile(profile);
  }
}

async function findOrCreateBackupFolder(accessToken: string): Promise<string> {
  const query = encodeURIComponent(
    `mimeType='application/vnd.google-apps.folder' and name='${BACKUP_FOLDER_NAME}' and trashed=false`
  );
  const searchRes = await driveFetch(
    `${DRIVE_API_BASE}/files?q=${query}&fields=files(id,name)&pageSize=5`,
    accessToken
  );
  const searchJson = (await searchRes.json()) as {
    files?: Array<{ id: string; name: string }>;
  };

  const existing = searchJson.files?.[0];
  if (existing?.id) {
    return existing.id;
  }

  const createRes = await driveFetch(`${DRIVE_API_BASE}/files?fields=id`, accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: BACKUP_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
      appProperties: { oakridgeBackupFolder: 'true' },
    }),
  });
  const created = (await createRes.json()) as { id: string };
  return created.id;
}

export async function listDriveBackups(accessToken: string): Promise<DriveBackupFile[]> {
  const query = encodeURIComponent(
    "(mimeType='application/json' or mimeType='text/csv') and trashed=false and (appProperties has { key='oakridgeBackup' and value='true' } or name contains 'oakridge-backup')"
  );
  const fields = encodeURIComponent(
    'files(id,name,size,modifiedTime,webViewLink,mimeType,appProperties)'
  );
  const res = await driveFetch(
    `${DRIVE_API_BASE}/files?q=${query}&orderBy=modifiedTime desc&fields=${fields}&pageSize=30`,
    accessToken
  );
  const data = (await res.json()) as {
    files?: Array<{
      id: string;
      name: string;
      size?: string;
      modifiedTime?: string;
      webViewLink?: string;
      mimeType?: string;
      appProperties?: Record<string, string>;
    }>;
  };

  return (data.files ?? []).map((file) => ({
    id: file.id,
    name: file.name,
    size: Number(file.size ?? 0),
    modifiedTime: file.modifiedTime ?? '',
    webViewLink: safeDriveUrl(file.webViewLink),
    mimeType: file.mimeType,
    exportKind:
      file.appProperties?.['exportKind'] === 'module' || file.mimeType === 'text/csv'
        ? 'module'
        : 'snapshot',
  }));
}

function escapeCsvCell(value: unknown): string {
  const raw =
    value === null || value === undefined
      ? ''
      : typeof value === 'object'
        ? JSON.stringify(value)
        : String(value);
  const escaped = raw.replace(/"/g, '""');
  return /[",\r\n]/.test(escaped) ? `"${escaped}"` : escaped;
}

function rowsToCsv(rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) {
    return 'id\r\n';
  }
  const headers = Array.from(
    rows.reduce((set, row) => {
      for (const key of Object.keys(row)) {
        set.add(key);
      }
      return set;
    }, new Set<string>())
  );
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(headers.map((h) => escapeCsvCell(row[h])).join(','));
  }
  return lines.join('\r\n');
}

export async function createDriveModuleExport(
  accessToken: string,
  moduleKey: keyof CampusBackupCollections,
  moduleLabel: string,
  rows: Array<Record<string, unknown>>,
  format: 'json' | 'csv',
  schoolCode: string,
  customName?: string
): Promise<DriveBackupFile> {
  const folderId = await findOrCreateBackupFolder(accessToken);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const cleanLabel = customName
    ?.trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const slug = String(moduleKey).toLowerCase();
  const ext = format === 'csv' ? 'csv' : 'json';
  const mimeType = format === 'csv' ? 'text/csv' : 'application/json';
  const fileName = cleanLabel
    ? `oakridge-${slug}-${cleanLabel}-${stamp}.${ext}`
    : `oakridge-${slug}-${stamp}.${ext}`;

  const content =
    format === 'csv'
      ? rowsToCsv(rows)
      : JSON.stringify(
          {
            appName: 'Oakridge Academy Operations',
            module: moduleLabel,
            moduleKey,
            exportedAt: new Date().toISOString(),
            recordCount: rows.length,
            records: rows,
          },
          null,
          2
        );

  const metadata = {
    name: fileName,
    mimeType,
    parents: [folderId],
    description: `Oakridge Academy ${moduleLabel} export (${rows.length} records)`,
    appProperties: {
      oakridgeBackup: 'true',
      exportKind: 'module',
      moduleKey: String(moduleKey),
      schoolCode: schoolCode.slice(0, 40),
    },
  };

  const boundary = `oakridge_export_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const body =
    `--${boundary}\r\n` +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: ${mimeType}; charset=UTF-8\r\n\r\n` +
    `${content}\r\n` +
    `--${boundary}--`;

  const fields = encodeURIComponent(
    'id,name,size,modifiedTime,webViewLink,mimeType,appProperties'
  );
  const res = await driveFetch(
    `${DRIVE_UPLOAD_BASE}/files?uploadType=multipart&fields=${fields}`,
    accessToken,
    {
      method: 'POST',
      headers: {
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  const created = (await res.json()) as {
    id: string;
    name: string;
    size?: string;
    modifiedTime?: string;
    webViewLink?: string;
    mimeType?: string;
  };

  return {
    id: created.id,
    name: created.name,
    size: Number(created.size ?? content.length),
    modifiedTime: created.modifiedTime ?? new Date().toISOString(),
    webViewLink: safeDriveUrl(created.webViewLink),
    mimeType: created.mimeType ?? mimeType,
    exportKind: 'module',
  };
}

export async function createDriveBackup(
  accessToken: string,
  snapshot: CampusBackupSnapshot,
  customName?: string
): Promise<DriveBackupFile> {
  const folderId = await findOrCreateBackupFolder(accessToken);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const cleanLabel = customName
    ?.trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const fileName = cleanLabel
    ? `oakridge-backup-${cleanLabel}-${stamp}.json`
    : `oakridge-backup-${stamp}.json`;

  const metadata = {
    name: fileName,
    mimeType: 'application/json',
    parents: [folderId],
    description: `Oakridge Academy backup (${snapshot.collections.students.length} students, ${snapshot.collections.staff.length} staff)`,
    appProperties: {
      oakridgeBackup: 'true',
      schoolCode: snapshot.schoolProfile.schoolCode.slice(0, 40),
    },
  };

  const boundary = `oakridge_backup_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const body =
    `--${boundary}\r\n` +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    `${JSON.stringify(snapshot, null, 2)}\r\n` +
    `--${boundary}--`;

  const fields = encodeURIComponent('id,name,size,modifiedTime,webViewLink');
  const res = await driveFetch(
    `${DRIVE_UPLOAD_BASE}/files?uploadType=multipart&fields=${fields}`,
    accessToken,
    {
      method: 'POST',
      headers: {
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  const created = (await res.json()) as {
    id: string;
    name: string;
    size?: string;
    modifiedTime?: string;
    webViewLink?: string;
  };

  return {
    id: created.id,
    name: created.name,
    size: Number(created.size ?? body.length),
    modifiedTime: created.modifiedTime ?? new Date().toISOString(),
    webViewLink: safeDriveUrl(created.webViewLink),
  };
}

export async function overwriteDriveBackup(
  accessToken: string,
  fileId: string,
  snapshot: CampusBackupSnapshot
): Promise<DriveBackupFile> {
  const fields = encodeURIComponent('id,name,size,modifiedTime,webViewLink');
  const payload = JSON.stringify(snapshot, null, 2);
  const res = await driveFetch(
    `${DRIVE_UPLOAD_BASE}/files/${encodeURIComponent(fileId)}?uploadType=media&fields=${fields}`,
    accessToken,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: payload,
    }
  );

  const updated = (await res.json()) as {
    id: string;
    name: string;
    size?: string;
    modifiedTime?: string;
    webViewLink?: string;
  };

  return {
    id: updated.id,
    name: updated.name,
    size: Number(updated.size ?? payload.length),
    modifiedTime: updated.modifiedTime ?? new Date().toISOString(),
    webViewLink: safeDriveUrl(updated.webViewLink),
  };
}

const COLLECTION_KEYS: ReadonlyArray<keyof CampusBackupCollections> = [
  'students',
  'faculty',
  'assignments',
  'notices',
  'courses',
  'exams',
  'timetable',
  'homework',
  'reports',
  'invoices',
  'staff',
  'substitutes',
  'admissions',
  'leaveRequests',
  'books',
  'routes',
  'dormRooms',
  'menus',
  'inventory',
  'medicalRecords',
  'clubs',
  'incidents',
  'events',
  'announcements',
  'parents',
];

export async function downloadDriveBackup(
  accessToken: string,
  fileId: string
): Promise<CampusBackupSnapshot> {
  const res = await driveFetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?alt=media`,
    accessToken
  );
  const parsed = (await res.json()) as Partial<CampusBackupSnapshot>;

  if (
    !parsed ||
    parsed.version !== 1 ||
    !parsed.collections ||
    typeof parsed.collections !== 'object' ||
    !Array.isArray(parsed.collections.students)
  ) {
    throw new Error('Selected file is not a valid Oakridge Academy backup snapshot.');
  }

  const rawCollections = parsed.collections as unknown as Record<string, unknown>;
  for (const key of COLLECTION_KEYS) {
    const val = rawCollections[key];
    if (val !== undefined && !Array.isArray(val)) {
      throw new Error(`Backup snapshot contains invalid "${key}" collection data.`);
    }
  }

  return parsed as CampusBackupSnapshot;
}

export async function deleteDriveBackup(
  accessToken: string,
  fileId: string
): Promise<void> {
  await driveFetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}`,
    accessToken,
    { method: 'DELETE' }
  );
}
