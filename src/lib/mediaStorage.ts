import { useEffect, useState } from 'react';
import type {
  PayrollRecordExtra,
  SchoolProfile,
  TransportRouteExtra,
} from '../types/school';

const PHOTOS_KEY = 'oakridge_entity_photos_v1';
const PROFILE_KEY = 'oakridge_school_profile_v1';
const ROUTE_EXTRAS_KEY = 'oakridge_route_extras_v1';
const PAYROLL_EXTRAS_KEY = 'oakridge_payroll_extras_v1';
const MEDIA_EVENT = 'oakridge-media-updated';

export const DEFAULT_SCHOOL_PROFILE: SchoolProfile = {
  name: 'GemRus Academy',
  tagline: 'Bangladesh National & English Version School ERP',
  address: 'Plot 12, Gulshan Avenue, Dhaka-1212, Bangladesh',
  phone: '+880 2-9885566',
  email: 'registrar@gemrus.edu.bd',
  website: 'gemrus.edu.bd',
  principalName: 'Dr. Mahbub Alam',
  schoolCode: 'GEM-BD-2026',
  academicYear: '2026–2027',
  logoDataUrl: '',
};

const DEFAULT_ROUTE_EXTRAS: Record<string, TransportRouteExtra> = {
  'bus-1': {
    vehicleNumber: 'DHAKA-METRO-GA-11-404',
    driverPhone: '+880 1711-224404',
    zone: 'Uttara – Banani Corridor',
    stops: [
      { id: 'st-1', stopName: 'Uttara Sector 7 Moor', eta: '07:15 AM', studentsCount: 14 },
      { id: 'st-2', stopName: 'Airport Road Kurmitola', eta: '07:30 AM', studentsCount: 12 },
      { id: 'st-3', stopName: 'GemRus Gulshan North Gate', eta: '07:48 AM', studentsCount: 12 },
    ],
  },
  'bus-2': {
    vehicleNumber: 'DHAKA-METRO-GA-11-407',
    driverPhone: '+880 1712-335407',
    zone: 'Dhanmondi – Farmgate Route',
    stops: [
      { id: 'st-4', stopName: 'Dhanmondi 27 Square', eta: '07:25 AM', studentsCount: 11 },
      { id: 'st-5', stopName: 'Bijoy Sarani Link', eta: '07:42 AM', studentsCount: 13 },
      { id: 'st-6', stopName: 'GemRus Main Gate', eta: '08:00 AM', studentsCount: 10 },
    ],
  },
  'bus-3': {
    vehicleNumber: 'DHAKA-METRO-GA-11-411',
    driverPhone: '+880 1814-446411',
    zone: 'Mirpur – Mohakhali Route',
    stops: [
      { id: 'st-7', stopName: 'Mirpur 10 Roundabout', eta: '07:20 AM', studentsCount: 10 },
      { id: 'st-8', stopName: 'Mohakhali Wireless Gate', eta: '07:50 AM', studentsCount: 11 },
    ],
  },
  'bus-4': {
    vehicleNumber: 'DHAKA-METRO-GA-11-415',
    driverPhone: '+880 1915-557415',
    zone: 'Bashundhara – Baridhara Express',
    stops: [
      { id: 'st-9', stopName: 'Bashundhara Gate Block C', eta: '07:40 AM', studentsCount: 0 },
      { id: 'st-10', stopName: 'Baridhara Depot Bay B', eta: '08:15 AM', studentsCount: 0 },
    ],
  },
};

const DEFAULT_PAYROLL_EXTRAS: Record<string, PayrollRecordExtra> = {
  'stf-1': {
    allowance: 650,
    deduction: 920,
    payStatus: 'Processed',
    lastPaidDate: '2026-12-01',
  },
  'stf-2': {
    allowance: 450,
    deduction: 740,
    payStatus: 'Processed',
    lastPaidDate: '2026-12-01',
  },
  'stf-3': {
    allowance: 400,
    deduction: 680,
    payStatus: 'Processed',
    lastPaidDate: '2026-12-01',
  },
  'stf-4': {
    allowance: 250,
    deduction: 510,
    payStatus: 'Pending',
    lastPaidDate: '2026-11-01',
  },
  'stf-5': {
    allowance: 300,
    deduction: 360,
    payStatus: 'Pending',
    lastPaidDate: '2026-11-01',
  },
};

function notifyMediaUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MEDIA_EVENT));
  }
}

function readJsonMap<T>(storageKey: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonMap<T>(storageKey: string, value: T): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(value));
    notifyMediaUpdated();
  } catch {
    // Ignore private mode / quota errors
  }
}

export function getAllEntityPhotos(): Record<string, string> {
  return readJsonMap<Record<string, string>>(PHOTOS_KEY, {});
}

export function getEntityPhoto(entityId: string): string | undefined {
  const map = getAllEntityPhotos();
  return map[entityId];
}

export function saveEntityPhoto(entityId: string, dataUrl: string): void {
  const map = getAllEntityPhotos();
  if (!dataUrl) {
    delete map[entityId];
  } else {
    map[entityId] = dataUrl;
  }
  writeJsonMap(PHOTOS_KEY, map);
}

export function removeEntityPhoto(entityId: string): void {
  const map = getAllEntityPhotos();
  if (entityId in map) {
    delete map[entityId];
    writeJsonMap(PHOTOS_KEY, map);
  }
}

export function getSchoolProfile(): SchoolProfile {
  const saved = readJsonMap<Partial<SchoolProfile>>(PROFILE_KEY, {});
  return {
    ...DEFAULT_SCHOOL_PROFILE,
    ...saved,
  };
}

export function saveSchoolProfile(profile: SchoolProfile): void {
  writeJsonMap(PROFILE_KEY, profile);
}

export function getAllRouteExtras(): Record<string, TransportRouteExtra> {
  return {
    ...DEFAULT_ROUTE_EXTRAS,
    ...readJsonMap<Record<string, TransportRouteExtra>>(ROUTE_EXTRAS_KEY, {}),
  };
}

export function getRouteExtra(routeId: string): TransportRouteExtra {
  const all = getAllRouteExtras();
  return (
    all[routeId] ?? {
      vehicleNumber: 'DHAKA-METRO-GA-NEW',
      driverPhone: '+880 1711-000199',
      zone: 'Campus Feeder Corridor',
      stops: [
        { id: `st-${routeId}-1`, stopName: 'Main Pickup Hub', eta: '07:30 AM', studentsCount: 15 },
        { id: `st-${routeId}-2`, stopName: 'GemRus Academy Gate', eta: '07:55 AM', studentsCount: 0 },
      ],
    }
  );
}

export function saveRouteExtra(routeId: string, extra: TransportRouteExtra): void {
  const current = readJsonMap<Record<string, TransportRouteExtra>>(ROUTE_EXTRAS_KEY, {});
  current[routeId] = extra;
  writeJsonMap(ROUTE_EXTRAS_KEY, current);
}

export function getAllPayrollExtras(): Record<string, PayrollRecordExtra> {
  return {
    ...DEFAULT_PAYROLL_EXTRAS,
    ...readJsonMap<Record<string, PayrollRecordExtra>>(PAYROLL_EXTRAS_KEY, {}),
  };
}

export function getPayrollExtra(staffId: string, baseSalary: number): PayrollRecordExtra {
  const all = getAllPayrollExtras();
  if (all[staffId]) {
    return all[staffId];
  }
  return {
    allowance: Math.round(baseSalary * 0.08),
    deduction: Math.round(baseSalary * 0.12),
    payStatus: 'Pending',
    lastPaidDate: '2026-12-01',
  };
}

export function savePayrollExtra(staffId: string, extra: PayrollRecordExtra): void {
  const current = readJsonMap<Record<string, PayrollRecordExtra>>(PAYROLL_EXTRAS_KEY, {});
  current[staffId] = extra;
  writeJsonMap(PAYROLL_EXTRAS_KEY, current);
}

export function useMediaSyncTick(): number {
  const [tick, setTick] = useState<number>(0);

  useEffect(() => {
    const handler = (): void => {
      setTick((prev) => prev + 1);
    };
    window.addEventListener(MEDIA_EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(MEDIA_EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  return tick;
}

export function useEntityPhotos(): Record<string, string> {
  const tick = useMediaSyncTick();
  void tick;
  return getAllEntityPhotos();
}

export function useSchoolProfile(): [SchoolProfile, (next: SchoolProfile) => void] {
  const tick = useMediaSyncTick();
  void tick;
  const profile = getSchoolProfile();
  return [profile, saveSchoolProfile];
}

export async function compressImageFile(file: File, maxDimension = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height, 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const preferPng = file.type === 'image/png';
        const dataUrl = preferPng
          ? canvas.toDataURL('image/png')
          : canvas.toDataURL('image/jpeg', 0.84);
        resolve(dataUrl);
      };
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  });
}

export function guardianPhotoKey(studentId: string): string {
  return `guardian-${studentId}`;
}
