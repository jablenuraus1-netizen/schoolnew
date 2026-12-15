import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from './firebase';

export type ErpCollectionName =
  | 'students'
  | 'faculty'
  | 'assignments'
  | 'notices'
  | 'courses'
  | 'exams'
  | 'timetable'
  | 'homework'
  | 'reports'
  | 'invoices'
  | 'staff'
  | 'substitutes'
  | 'admissions'
  | 'leaveRequests'
  | 'books'
  | 'routes'
  | 'dormRooms'
  | 'menus'
  | 'inventory'
  | 'medicalRecords'
  | 'clubs'
  | 'incidents'
  | 'events'
  | 'announcements'
  | 'parents';

const MAX_STR_LENGTH: Record<string, number> = {
  id: 128,
  studentCode: 40,
  name: 120,
  homeroom: 60,
  guardianName: 120,
  guardianPhone: 40,
  guardianEmail: 254,
  counselorNote: 600,
  role: 120,
  email: 254,
  room: 60,
  teacherName: 120,
  subject: 120,
  gradeLevel: 40,
  title: 160,
  summary: 600,
  postedBy: 120,
  timestamp: 60,
  location: 120,
  code: 24,
  instructor: 120,
  date: 40,
  period: 40,
  day: 30,
  time: 50,
  teacher: 120,
  dueDate: 40,
  assignedBy: 120,
  description: 600,
  studentName: 120,
  term: 60,
  rank: 40,
  remarks: 600,
  invoiceNumber: 40,
  category: 120,
  salaryTier: 80,
  applicantName: 120,
  appliedDate: 40,
  staffName: 120,
  startDate: 40,
  endDate: 40,
  reason: 400,
  author: 120,
  isbn: 40,
  routeName: 140,
  driver: 120,
  departureTime: 40,
  roomNumber: 60,
  building: 120,
  warden: 120,
  mainDish: 140,
  sideItems: 240,
  allergens: 160,
  itemName: 140,
  condition: 140,
  emergencyContact: 160,
  notes: 600,
  advisor: 120,
  meetingDay: 80,
  reportedBy: 120,
  message: 800,
  postedAt: 80,
  parentName: 120,
  relation: 60,
  phone: 40,
  credentials: 180,
  coveringFor: 120,
  assignedRoom: 60,
};

export function sanitizeId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned.length > 0 ? cleaned : `rec-${Date.now()}`;
}

function sanitizeRecordFields<T extends object>(record: T): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) {
    if (key === 'ownerId' || key === 'createdAt' || key === 'updatedAt') {
      continue;
    }
    if (typeof value === 'string') {
      const maxLen = MAX_STR_LENGTH[key] ?? 400;
      output[key] = value.slice(0, maxLen);
    } else if (Array.isArray(value)) {
      if (value.every((entry) => typeof entry === 'string')) {
        output[key] = value
          .slice(0, 20)
          .map((entry) => entry.slice(0, 100));
      } else {
        output[key] = value.slice(0, 20);
      }
    } else {
      output[key] = value;
    }
  }
  return output;
}

export type AppLanguage = 'en' | 'bn';

export async function ensureUserWorkspace(user: User): Promise<void> {
  const userPath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/info`;

  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    const displayName = (user.displayName ?? 'Campus Dean').slice(0, 120) || 'Campus Dean';
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        role: 'dean',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  try {
    const privateRef = doc(db, 'users', user.uid, 'private', 'info');
    const privSnap = await getDoc(privateRef);
    const email = (user.email ?? 'dean@oakridge.edu').slice(0, 254);
    if (!privSnap.exists()) {
      await setDoc(privateRef, {
        uid: user.uid,
        email,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }
}

export async function fetchUserLanguagePreference(
  uid: string
): Promise<AppLanguage | null> {
  const prefPath = `users/${uid}/private/preferences`;
  try {
    const prefRef = doc(db, 'users', uid, 'private', 'preferences');
    const snap = await getDoc(prefRef);
    if (!snap.exists()) {
      return null;
    }
    const lang = snap.data()?.['language'];
    return lang === 'bn' || lang === 'en' ? lang : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, prefPath);
  }
}

export async function saveUserLanguagePreference(
  uid: string,
  language: AppLanguage
): Promise<void> {
  const prefPath = `users/${uid}/private/preferences`;
  try {
    const prefRef = doc(db, 'users', uid, 'private', 'preferences');
    const snap = await getDoc(prefRef);
    if (snap.exists()) {
      await updateDoc(prefRef, {
        language,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(prefRef, {
        uid,
        language,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, prefPath);
  }
}

export async function fetchSyncedModules(uid: string): Promise<Set<string>> {
  const path = `users/${uid}/modules`;
  try {
    const q = query(
      collection(db, 'users', uid, 'modules'),
      where('ownerId', '==', uid),
      limit(30)
    );
    const snapshot = await getDocs(q);
    const synced = new Set<string>();
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data['synced'] === true && typeof data['moduleKey'] === 'string') {
        synced.add(data['moduleKey']);
      }
    });
    return synced;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchModuleDocs<T extends { id: string }>(
  uid: string,
  collectionName: ErpCollectionName
): Promise<T[]> {
  const path = `users/${uid}/${collectionName}`;
  try {
    const q = query(
      collection(db, 'users', uid, collectionName),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snapshot = await getDocs(q);
    const rows: T[] = [];
    snapshot.forEach((docSnap) => {
      const raw = docSnap.data();
      const cleaned: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(raw)) {
        if (key !== 'ownerId' && key !== 'createdAt' && key !== 'updatedAt') {
          cleaned[key] = value;
        }
      }
      if (typeof cleaned['id'] !== 'string') {
        cleaned['id'] = docSnap.id;
      }
      rows.push(cleaned as T);
    });
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

async function seedModuleBatch<T extends { id: string }>(
  uid: string,
  collectionName: ErpCollectionName,
  items: T[],
  syncedSet: Set<string>
): Promise<void> {
  const path = `users/${uid}/${collectionName}`;
  try {
    const batch = writeBatch(db);
    for (const item of items.slice(0, 25)) {
      const docId = sanitizeId(item.id);
      const ref = doc(db, 'users', uid, collectionName, docId);
      batch.set(ref, {
        ...sanitizeRecordFields(item),
        id: docId,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    const markerRef = doc(db, 'users', uid, 'modules', collectionName);
    batch.set(markerRef, {
      ownerId: uid,
      moduleKey: collectionName,
      synced: true,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    syncedSet.add(collectionName);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function persistModuleCreate<T extends { id: string }>(
  uid: string,
  collectionName: ErpCollectionName,
  item: T,
  nextAllItems: T[],
  syncedSet: Set<string>
): Promise<void> {
  if (!syncedSet.has(collectionName)) {
    await seedModuleBatch(uid, collectionName, nextAllItems, syncedSet);
    return;
  }

  const docId = sanitizeId(item.id);
  const path = `users/${uid}/${collectionName}/${docId}`;
  try {
    await setDoc(doc(db, 'users', uid, collectionName, docId), {
      ...sanitizeRecordFields(item),
      id: docId,
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function persistModuleUpdate<T extends { id: string }>(
  uid: string,
  collectionName: ErpCollectionName,
  itemId: string,
  updates: Record<string, unknown>,
  nextAllItems: T[],
  syncedSet: Set<string>
): Promise<void> {
  if (!syncedSet.has(collectionName)) {
    await seedModuleBatch(uid, collectionName, nextAllItems, syncedSet);
    return;
  }

  const docId = sanitizeId(itemId);
  const path = `users/${uid}/${collectionName}/${docId}`;
  try {
    const sanitized = sanitizeRecordFields(updates);
    delete sanitized['id'];
    await updateDoc(doc(db, 'users', uid, collectionName, docId), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function persistModuleDelete<T extends { id: string }>(
  uid: string,
  collectionName: ErpCollectionName,
  itemId: string,
  remainingItems: T[],
  syncedSet: Set<string>
): Promise<void> {
  if (!syncedSet.has(collectionName)) {
    await seedModuleBatch(uid, collectionName, remainingItems, syncedSet);
    return;
  }

  const docId = sanitizeId(itemId);
  const path = `users/${uid}/${collectionName}/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, collectionName, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function replaceModuleBatch<T extends { id: string }>(
  uid: string,
  collectionName: ErpCollectionName,
  items: T[],
  syncedSet: Set<string>
): Promise<void> {
  const path = `users/${uid}/${collectionName}`;
  try {
    const existingSnap = await getDocs(
      query(
        collection(db, 'users', uid, collectionName),
        where('ownerId', '==', uid),
        limit(100)
      )
    );
    const keepIds = new Set(items.map((item) => sanitizeId(item.id)));
    const batch = writeBatch(db);
    existingSnap.forEach((docSnap) => {
      if (!keepIds.has(docSnap.id)) {
        batch.delete(docSnap.ref);
      }
    });
    for (const item of items.slice(0, 25)) {
      const docId = sanitizeId(item.id);
      batch.set(doc(db, 'users', uid, collectionName, docId), {
        ...sanitizeRecordFields(item),
        id: docId,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'users', uid, 'modules', collectionName), {
      ownerId: uid,
      moduleKey: collectionName,
      synced: true,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    syncedSet.add(collectionName);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
