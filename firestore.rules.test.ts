import assert from 'node:assert/strict';

export interface DirtyDozenCase {
  name: string;
  collectionPath: string;
  docId: string;
  expectedResult: 'PERMISSION_DENIED';
  auth: {
    uid: string;
    email: string;
    emailVerified: boolean;
  } | null;
  payload: Record<string, unknown>;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    name: '1. Shadow Field Injection (isVerified / isAdmin)',
    collectionPath: 'users/uid-dean-1/courses',
    docId: 'crs-shadow',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-dean-1', email: 'dean@oakridge.edu', emailVerified: true },
    payload: {
      id: 'crs-shadow',
      ownerId: 'uid-dean-1',
      code: 'MTH-999',
      title: 'Shadow Calculus',
      credits: 3,
      department: 'STEM',
      instructor: 'Dr. Elena Rostova',
      enrolledCount: 20,
      isVerified: true,
    },
  },
  {
    name: '2. Cross-Tenant Spoofed ownerId',
    collectionPath: 'users/uid-victim/courses',
    docId: 'crs-spoof',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-attacker', email: 'attacker@example.com', emailVerified: true },
    payload: {
      id: 'crs-spoof',
      ownerId: 'uid-victim',
      code: 'SCI-101',
      title: 'Spoofed Course',
      credits: 3,
      department: 'STEM',
      instructor: 'Marcus Vance',
      enrolledCount: 15,
    },
  },
  {
    name: '3. Unverified Email Spoof',
    collectionPath: 'users/uid-spoof/courses',
    docId: 'crs-unverified',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-spoof', email: 'jablenur.aus1@gmail.com', emailVerified: false },
    payload: {
      id: 'crs-unverified',
      ownerId: 'uid-spoof',
      code: 'MTH-101',
      title: 'Unverified Entry',
      credits: 3,
      department: 'STEM',
      instructor: 'Hannah Cho',
      enrolledCount: 10,
    },
  },
  {
    name: '4. Self-Assigned Privileged Role on User Profile',
    collectionPath: 'users',
    docId: 'uid-attacker',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-attacker', email: 'attacker@example.com', emailVerified: true },
    payload: {
      uid: 'uid-attacker',
      displayName: 'Attacker',
      role: 'superadmin',
    },
  },
  {
    name: '5. Cross-User PII Read Attempt',
    collectionPath: 'users/uid-victim/private',
    docId: 'info',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-attacker', email: 'attacker@example.com', emailVerified: true },
    payload: {},
  },
  {
    name: '6. Unauthenticated / Cross-Tenant List Scraping',
    collectionPath: 'users/uid-victim/students',
    docId: 'stu-101',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-attacker', email: 'attacker@example.com', emailVerified: true },
    payload: {},
  },
  {
    name: '7. ID Poisoning with Invalid Characters & Oversized Length',
    collectionPath: 'users/uid-dean-1/books',
    docId: 'bad..id$%/' + 'x'.repeat(200),
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-dean-1', email: 'dean@oakridge.edu', emailVerified: true },
    payload: {
      id: 'bad..id',
      ownerId: 'uid-dean-1',
      title: 'Invalid ID Book',
      author: 'Author Name',
      isbn: '978-0-123456-78-9',
      category: 'STEM',
      status: 'Available',
    },
  },
  {
    name: '8. Client-Spoofed CreatedAt Timestamp',
    collectionPath: 'users/uid-dean-1/events',
    docId: 'evt-backdated',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-dean-1', email: 'dean@oakridge.edu', emailVerified: true },
    payload: {
      id: 'evt-backdated',
      ownerId: 'uid-dean-1',
      title: 'Backdated Event',
      date: '2020-01-01',
      location: 'Hall A',
      type: 'Academic',
      description: 'Attempting forged timestamp',
      createdAt: '2020-01-01T00:00:00Z',
    },
  },
  {
    name: '9. Immutable OwnerId Mutation on Update',
    collectionPath: 'users/uid-dean-1/invoices',
    docId: 'inv-1',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-dean-1', email: 'dean@oakridge.edu', emailVerified: true },
    payload: {
      ownerId: 'uid-other',
      status: 'Pending',
    },
  },
  {
    name: '10. Terminal State Modification (Paid Invoice)',
    collectionPath: 'users/uid-nonadmin/invoices',
    docId: 'inv-paid',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-nonadmin', email: 'staff@oakridge.edu', emailVerified: true },
    payload: {
      status: 'Pending',
      amount: 0,
    },
  },
  {
    name: '11. Array Type Poisoning in Faculty Subjects',
    collectionPath: 'users/uid-dean-1/faculty',
    docId: 'fac-poison',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-dean-1', email: 'dean@oakridge.edu', emailVerified: true },
    payload: {
      id: 'fac-poison',
      ownerId: 'uid-dean-1',
      name: 'Poison Test',
      role: 'Instructor',
      department: 'STEM',
      email: 'poison@oakridge.edu',
      room: 'Room 101',
      subjects: [12345],
      weeklyPeriods: 10,
      maxWeeklyPeriods: 20,
      adviseeCount: 5,
    },
  },
  {
    name: '12. Denial of Wallet Oversized String Payload',
    collectionPath: 'users/uid-dean-1/announcements',
    docId: 'ann-bloat',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-dean-1', email: 'dean@oakridge.edu', emailVerified: true },
    payload: {
      id: 'ann-bloat',
      ownerId: 'uid-dean-1',
      title: 'Oversized Payload',
      message: 'A'.repeat(2000),
      audience: 'All',
      priority: 'Normal',
      postedAt: 'Today',
    },
  },
  {
    name: '13. Cross-User Private Preferences Read Attempt',
    collectionPath: 'users/uid-victim/private',
    docId: 'preferences',
    expectedResult: 'PERMISSION_DENIED',
    auth: { uid: 'uid-attacker', email: 'attacker@example.com', emailVerified: true },
    payload: {},
  },
];

export function verifyDirtyDozenSpecs(): void {
  assert.equal(DIRTY_DOZEN_PAYLOADS.length, 13);
  const idPoisonCase = DIRTY_DOZEN_PAYLOADS[6];
  assert.equal(VALID_ID_REGEX.test(idPoisonCase.docId), false);
}
