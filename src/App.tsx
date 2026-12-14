import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { AddStudentModal } from './components/AddStudentModal';
import { GoogleDriveBackupModal } from './components/GoogleDriveBackupModal';
import { PrintDocumentModal } from './components/PrintDocumentModal';
import { RightPresenceRail } from './components/RightPresenceRail';
import { SchoolProfileModal } from './components/SchoolProfileModal';
import { Sidebar } from './components/Sidebar';
import type { SidebarCounts } from './components/Sidebar';
import { StudentDrawerModal } from './components/StudentDrawerModal';
import { ThemePickerModal } from './components/ThemePickerModal';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import { AdmissionsView } from './components/views/AdmissionsView';
import { AnnouncementsView } from './components/views/AnnouncementsView';
import { AttendanceView } from './components/views/AttendanceView';
import { BehaviorView } from './components/views/BehaviorView';
import { CafeteriaView } from './components/views/CafeteriaView';
import { ClubsView } from './components/views/ClubsView';
import { CoursesView } from './components/views/CoursesView';
import { DocumentsView } from './components/views/DocumentsView';
import { EventsView } from './components/views/EventsView';
import { ExamsView } from './components/views/ExamsView';
import { FacultyView } from './components/views/FacultyView';
import { FeesView } from './components/views/FeesView';
import { HRView } from './components/views/HRView';
import { HomeworkView } from './components/views/HomeworkView';
import { HostelView } from './components/views/HostelView';
import { InventoryView } from './components/views/InventoryView';
import { LeaveView } from './components/views/LeaveView';
import { LibraryView } from './components/views/LibraryView';
import { MedicalView } from './components/views/MedicalView';
import { OverviewView } from './components/views/OverviewView';
import { ParentsView } from './components/views/ParentsView';
import { ReportsView } from './components/views/ReportsView';
import { StudentsView } from './components/views/StudentsView';
import { SubjectAssignmentsView } from './components/views/SubjectAssignmentsView';
import { SubstitutesView } from './components/views/SubstitutesView';
import { TimetableView } from './components/views/TimetableView';
import { TransportView } from './components/views/TransportView';
import {
  CAMPUS_NOTICES,
  FACULTY_MEMBERS,
  INITIAL_ADMISSIONS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_BOOKS,
  INITIAL_BUS_ROUTES,
  INITIAL_CLUBS,
  INITIAL_COURSES,
  INITIAL_DORM_ROOMS,
  INITIAL_EVENTS,
  INITIAL_EXAMS,
  INITIAL_HOMEWORK,
  INITIAL_INCIDENTS,
  INITIAL_INVENTORY,
  INITIAL_INVOICES,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_MEAL_MENUS,
  INITIAL_MEDICAL_RECORDS,
  INITIAL_PARENTS,
  INITIAL_REPORT_CARDS,
  INITIAL_STAFF_MEMBERS,
  INITIAL_STUDENTS,
  INITIAL_SUBJECT_ASSIGNMENTS,
  INITIAL_SUBSTITUTES,
  INITIAL_TIMETABLE,
} from './data/mockSchoolData';
import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  getInitialThemeId,
  getThemeById,
} from './data/themes';
import type { ThemeId } from './data/themes';
import {
  ensureUserWorkspace,
  fetchModuleDocs,
  fetchSyncedModules,
  persistModuleCreate,
  persistModuleDelete,
  persistModuleUpdate,
  replaceModuleBatch,
} from './lib/erpFirestore';
import type { ErpCollectionName } from './lib/erpFirestore';
import {
  auth,
  clearDriveAccessToken,
  signInWithGoogle,
  signOutUser,
  subscribeDriveAccessToken,
} from './lib/firebase';
import {
  applyExtrasFromBackup,
  applySchoolProfileFromBackup,
} from './lib/googleDriveBackup';
import type {
  CampusBackupCollections,
  CampusBackupSnapshot,
} from './lib/googleDriveBackup';
import { useSchoolProfile } from './lib/mediaStorage';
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
  PrintDocumentPayload,
  ReportCard,
  SchoolEvent,
  StaffMember,
  Student,
  SubjectAssignment,
  SubstituteTeacher,
  TimetableSession,
  ToastMessage,
  ToastTone,
  ViewKey,
} from './types/school';

export default function App() {
  const [activeView, setActiveView] = useState<ViewKey>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [themeId, setThemeId] = useState<ThemeId>(() => getInitialThemeId());
  const [themeModalOpen, setThemeModalOpen] = useState<boolean>(false);
  const [addStudentOpen, setAddStudentOpen] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [schoolProfile, saveSchoolProfile] = useSchoolProfile();
  const [schoolSettingsOpen, setSchoolSettingsOpen] = useState<boolean>(false);
  const [driveBackupOpen, setDriveBackupOpen] = useState<boolean>(false);
  const [driveConnected, setDriveConnected] = useState<boolean>(false);
  const [printPayload, setPrintPayload] = useState<PrintDocumentPayload | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Auth & Firestore sync state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [syncLoading, setSyncLoading] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncedModulesRef = useRef<Set<string>>(new Set());

  // 27-Module Campus State
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [faculty, setFaculty] = useState<FacultyMember[]>(FACULTY_MEMBERS);
  const [assignments, setAssignments] = useState<SubjectAssignment[]>(INITIAL_SUBJECT_ASSIGNMENTS);
  const [notices, setNotices] = useState<NoticeItem[]>(CAMPUS_NOTICES);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [exams, setExams] = useState<Exam[]>(INITIAL_EXAMS);
  const [timetable, setTimetable] = useState<TimetableSession[]>(INITIAL_TIMETABLE);
  const [homework, setHomework] = useState<HomeworkTask[]>(INITIAL_HOMEWORK);
  const [reports, setReports] = useState<ReportCard[]>(INITIAL_REPORT_CARDS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF_MEMBERS);
  const [substitutes, setSubstitutes] = useState<SubstituteTeacher[]>(INITIAL_SUBSTITUTES);
  const [admissions, setAdmissions] = useState<AdmissionApplication[]>(INITIAL_ADMISSIONS);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [routes, setRoutes] = useState<BusRoute[]>(INITIAL_BUS_ROUTES);
  const [dormRooms, setDormRooms] = useState<DormRoom[]>(INITIAL_DORM_ROOMS);
  const [menus, setMenus] = useState<MealMenu[]>(INITIAL_MEAL_MENUS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>(INITIAL_MEDICAL_RECORDS);
  const [clubs, setClubs] = useState<Club[]>(INITIAL_CLUBS);
  const [incidents, setIncidents] = useState<IncidentRecord[]>(INITIAL_INCIDENTS);
  const [events, setEvents] = useState<SchoolEvent[]>(INITIAL_EVENTS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [parents, setParents] = useState<ParentProfile[]>(INITIAL_PARENTS);

  const activeTheme = useMemo(() => getThemeById(themeId), [themeId]);

  useEffect(() => {
    applyThemeToDocument(activeTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, activeTheme.id);
    } catch {
      // Ignore storage errors
    }
  }, [activeTheme]);

  const pushToast = useCallback((title: string, description: string, tone: ToastTone = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    return subscribeDriveAccessToken((token) => {
      setDriveConnected(Boolean(token));
    });
  }, []);

  const hydrateFromFirestore = useCallback(async (currentUser: User) => {
    setSyncLoading(true);
    setSyncError(null);
    try {
      await ensureUserWorkspace(currentUser);
      const synced = await fetchSyncedModules(currentUser.uid);
      syncedModulesRef.current = synced;

      const loaders: Array<Promise<void>> = [];
      const loadIfSynced = <T extends { id: string }>(
        key: ErpCollectionName,
        setter: (rows: T[]) => void
      ) => {
        if (synced.has(key)) {
          loaders.push(
            fetchModuleDocs<T>(currentUser.uid, key).then((rows) => {
              if (rows.length > 0) setter(rows);
            })
          );
        }
      };

      loadIfSynced<Student>('students', setStudents);
      loadIfSynced<FacultyMember>('faculty', setFaculty);
      loadIfSynced<SubjectAssignment>('assignments', setAssignments);
      loadIfSynced<NoticeItem>('notices', setNotices);
      loadIfSynced<Course>('courses', setCourses);
      loadIfSynced<Exam>('exams', setExams);
      loadIfSynced<TimetableSession>('timetable', setTimetable);
      loadIfSynced<HomeworkTask>('homework', setHomework);
      loadIfSynced<ReportCard>('reports', setReports);
      loadIfSynced<Invoice>('invoices', setInvoices);
      loadIfSynced<StaffMember>('staff', setStaff);
      loadIfSynced<SubstituteTeacher>('substitutes', setSubstitutes);
      loadIfSynced<AdmissionApplication>('admissions', setAdmissions);
      loadIfSynced<LeaveRequest>('leaveRequests', setLeaveRequests);
      loadIfSynced<Book>('books', setBooks);
      loadIfSynced<BusRoute>('routes', setRoutes);
      loadIfSynced<DormRoom>('dormRooms', setDormRooms);
      loadIfSynced<MealMenu>('menus', setMenus);
      loadIfSynced<InventoryItem>('inventory', setInventory);
      loadIfSynced<MedicalRecord>('medicalRecords', setMedicalRecords);
      loadIfSynced<Club>('clubs', setClubs);
      loadIfSynced<IncidentRecord>('incidents', setIncidents);
      loadIfSynced<SchoolEvent>('events', setEvents);
      loadIfSynced<Announcement>('announcements', setAnnouncements);
      loadIfSynced<ParentProfile>('parents', setParents);

      await Promise.all(loaders);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to synchronize cloud campus records.';
      setSyncError(msg);
      console.warn('Firestore hydration skipped:', err);
    } finally {
      setSyncLoading(false);
    }
  }, []);

  // Hydrate Firestore collections when signed in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        clearDriveAccessToken();
        syncedModulesRef.current.clear();
        setSyncError(null);
        setSyncLoading(false);
        return;
      }
      void hydrateFromFirestore(currentUser);
    });
    return () => unsub();
  }, [hydrateFromFirestore]);

  const handleSignIn = async () => {
    try {
      const cred = await signInWithGoogle();
      pushToast('Signed In', `Connected as ${cred.user.displayName ?? cred.user.email}`, 'success');
    } catch {
      pushToast('Sign In Cancelled', 'Continuing in local studio session.', 'info');
    }
  };

  const handleSignOut = async () => {
    if (!user) {
      await handleSignIn();
      return;
    }
    try {
      await signOutUser();
      pushToast('Signed Out', 'Switched to local campus session.', 'info');
    } catch {
      pushToast('Error', 'Could not sign out cleanly.', 'danger');
    }
  };

  // Generic CRUD wiring helper with optional Firestore sync
  const makeCrud = <T extends { id: string }>(
    collectionKey: ErpCollectionName,
    items: T[],
    setItems: React.Dispatch<React.SetStateAction<T[]>>,
    entityLabel: string
  ) => ({
    add: (item: T) => {
      const next = [item, ...items];
      setItems(next);
      if (user) {
        void persistModuleCreate(user.uid, collectionKey, item, next, syncedModulesRef.current);
      }
      pushToast(`${entityLabel} Added`, 'Record added to active workspace.', 'success');
    },
    update: (item: T) => {
      const next = items.map((x) => (x.id === item.id ? item : x));
      setItems(next);
      if (user) {
        void persistModuleUpdate(
          user.uid,
          collectionKey,
          item.id,
          item as unknown as Record<string, unknown>,
          next,
          syncedModulesRef.current
        );
      }
      pushToast(`${entityLabel} Updated`, 'Changes saved.', 'info');
    },
    remove: (id: string, label: string) => {
      const next = items.filter((x) => x.id !== id);
      setItems(next);
      if (user) {
        void persistModuleDelete(user.uid, collectionKey, id, next, syncedModulesRef.current);
      }
      pushToast(`${entityLabel} Removed`, `Deleted ${label}.`, 'warning');
    },
  });

  const studentCrud = makeCrud('students', students, setStudents, 'Student');
  const facultyCrud = makeCrud('faculty', faculty, setFaculty, 'Faculty Member');
  const assignmentCrud = makeCrud('assignments', assignments, setAssignments, 'Subject Assignment');
  const noticeCrud = makeCrud('notices', notices, setNotices, 'Campus Notice');
  const courseCrud = makeCrud('courses', courses, setCourses, 'Course');
  const examCrud = makeCrud('exams', exams, setExams, 'Exam');
  const timetableCrud = makeCrud('timetable', timetable, setTimetable, 'Timetable Slot');
  const homeworkCrud = makeCrud('homework', homework, setHomework, 'Assignment');
  const reportCrud = makeCrud('reports', reports, setReports, 'Report Card');
  const invoiceCrud = makeCrud('invoices', invoices, setInvoices, 'Invoice');
  const staffCrud = makeCrud('staff', staff, setStaff, 'Staff Record');
  const subCrud = makeCrud('substitutes', substitutes, setSubstitutes, 'Substitute');
  const admissionCrud = makeCrud('admissions', admissions, setAdmissions, 'Application');
  const leaveCrud = makeCrud('leaveRequests', leaveRequests, setLeaveRequests, 'Leave Request');
  const bookCrud = makeCrud('books', books, setBooks, 'Library Book');
  const routeCrud = makeCrud('routes', routes, setRoutes, 'Bus Route');
  const dormCrud = makeCrud('dormRooms', dormRooms, setDormRooms, 'Dorm Room');
  const menuCrud = makeCrud('menus', menus, setMenus, 'Cafeteria Menu');
  const inventoryCrud = makeCrud('inventory', inventory, setInventory, 'Asset');
  const medicalCrud = makeCrud('medicalRecords', medicalRecords, setMedicalRecords, 'Medical Record');
  const clubCrud = makeCrud('clubs', clubs, setClubs, 'Club');
  const incidentCrud = makeCrud('incidents', incidents, setIncidents, 'Behavior Log');
  const eventCrud = makeCrud('events', events, setEvents, 'Event');
  const announcementCrud = makeCrud('announcements', announcements, setAnnouncements, 'Announcement');
  const parentCrud = makeCrud('parents', parents, setParents, 'Parent Profile');

  const counts: SidebarCounts = useMemo(
    () => ({
      students: students.length,
      faculty: faculty.length,
      assignments: assignments.length,
      absent: students.filter((s) => !s.presentToday).length,
      courses: courses.length,
      exams: exams.length,
      timetable: timetable.length,
      homework: homework.length,
      reports: reports.length,
      invoicesPending: invoices.filter((i) => i.status !== 'Paid').length,
      staff: staff.length,
      substitutes: substitutes.length,
      admissionsPending: admissions.filter((a) => a.status === 'Applied' || a.status === 'Waitlisted')
        .length,
      leavePending: leaveRequests.filter((l) => l.status === 'Pending').length,
      books: books.length,
      routes: routes.length,
      dormRooms: dormRooms.length,
      menus: menus.length,
      inventory: inventory.length,
      medical: medicalRecords.length,
      clubs: clubs.length,
      incidents: incidents.length,
      events: events.length,
      announcements: announcements.length,
      parents: parents.length,
    }),
    [
      students,
      faculty,
      assignments,
      courses,
      exams,
      timetable,
      homework,
      reports,
      invoices,
      staff,
      substitutes,
      admissions,
      leaveRequests,
      books,
      routes,
      dormRooms,
      menus,
      inventory,
      medicalRecords,
      clubs,
      incidents,
      events,
      announcements,
      parents,
    ]
  );

  const handleTogglePresent = (studentId: string) => {
    const next = students.map((s) =>
      s.id === studentId ? { ...s, presentToday: !s.presentToday } : s
    );
    setStudents(next);
    const updated = next.find((s) => s.id === studentId);
    if (updated && user) {
      void persistModuleUpdate(
        user.uid,
        'students',
        studentId,
        { presentToday: updated.presentToday },
        next,
        syncedModulesRef.current
      );
    }
  };

  const handleUpdateParticipation = (studentId: string, score: number) => {
    const next = students.map((s) =>
      s.id === studentId ? { ...s, participationScore: score } : s
    );
    setStudents(next);
    if (user) {
      void persistModuleUpdate(
        user.uid,
        'students',
        studentId,
        { participationScore: score },
        next,
        syncedModulesRef.current
      );
    }
  };

  const handleEditAttendanceEntry = (
    studentId: string,
    updates: {
      presentToday: boolean;
      attendanceRate: number;
      participationScore: number;
      counselorNote: string;
    }
  ) => {
    const next = students.map((s) => (s.id === studentId ? { ...s, ...updates } : s));
    setStudents(next);
    if (user) {
      void persistModuleUpdate(
        user.uid,
        'students',
        studentId,
        updates,
        next,
        syncedModulesRef.current
      );
    }
    pushToast('Roll Call Updated', 'Attendance & participation saved.', 'info');
  };

  const handleResetAttendanceSample = () => {
    setStudents(INITIAL_STUDENTS);
    if (user) {
      void replaceModuleBatch(
        user.uid,
        'students',
        INITIAL_STUDENTS,
        syncedModulesRef.current
      );
    }
    pushToast('Roster Restored', 'Student roll call reset to default sample.', 'info');
  };

  const backupCollections = useMemo<CampusBackupCollections>(
    () => ({
      students,
      faculty,
      assignments,
      notices,
      courses,
      exams,
      timetable,
      homework,
      reports,
      invoices,
      staff,
      substitutes,
      admissions,
      leaveRequests,
      books,
      routes,
      dormRooms,
      menus,
      inventory,
      medicalRecords,
      clubs,
      incidents,
      events,
      announcements,
      parents,
    }),
    [
      students,
      faculty,
      assignments,
      notices,
      courses,
      exams,
      timetable,
      homework,
      reports,
      invoices,
      staff,
      substitutes,
      admissions,
      leaveRequests,
      books,
      routes,
      dormRooms,
      menus,
      inventory,
      medicalRecords,
      clubs,
      incidents,
      events,
      announcements,
      parents,
    ]
  );

  const handleRestoreBackupSnapshot = useCallback(
    (snapshot: CampusBackupSnapshot) => {
      const c = snapshot.collections;
      if (Array.isArray(c.students)) setStudents(c.students);
      if (Array.isArray(c.faculty)) setFaculty(c.faculty);
      if (Array.isArray(c.assignments)) setAssignments(c.assignments);
      if (Array.isArray(c.notices)) setNotices(c.notices);
      if (Array.isArray(c.courses)) setCourses(c.courses);
      if (Array.isArray(c.exams)) setExams(c.exams);
      if (Array.isArray(c.timetable)) setTimetable(c.timetable);
      if (Array.isArray(c.homework)) setHomework(c.homework);
      if (Array.isArray(c.reports)) setReports(c.reports);
      if (Array.isArray(c.invoices)) setInvoices(c.invoices);
      if (Array.isArray(c.staff)) setStaff(c.staff);
      if (Array.isArray(c.substitutes)) setSubstitutes(c.substitutes);
      if (Array.isArray(c.admissions)) setAdmissions(c.admissions);
      if (Array.isArray(c.leaveRequests)) setLeaveRequests(c.leaveRequests);
      if (Array.isArray(c.books)) setBooks(c.books);
      if (Array.isArray(c.routes)) setRoutes(c.routes);
      if (Array.isArray(c.dormRooms)) setDormRooms(c.dormRooms);
      if (Array.isArray(c.menus)) setMenus(c.menus);
      if (Array.isArray(c.inventory)) setInventory(c.inventory);
      if (Array.isArray(c.medicalRecords)) setMedicalRecords(c.medicalRecords);
      if (Array.isArray(c.clubs)) setClubs(c.clubs);
      if (Array.isArray(c.incidents)) setIncidents(c.incidents);
      if (Array.isArray(c.events)) setEvents(c.events);
      if (Array.isArray(c.announcements)) setAnnouncements(c.announcements);
      if (Array.isArray(c.parents)) setParents(c.parents);

      if (snapshot.schoolProfile) {
        applySchoolProfileFromBackup(snapshot.schoolProfile);
      }
      if (snapshot.extras) {
        applyExtrasFromBackup(snapshot.extras);
      }

      if (user) {
        const entries: Array<[ErpCollectionName, Array<{ id: string }>]> = [
          ['students', c.students],
          ['faculty', c.faculty],
          ['assignments', c.assignments],
          ['notices', c.notices],
          ['courses', c.courses],
          ['exams', c.exams],
          ['timetable', c.timetable],
          ['homework', c.homework],
          ['reports', c.reports],
          ['invoices', c.invoices],
          ['staff', c.staff],
          ['substitutes', c.substitutes],
          ['admissions', c.admissions],
          ['leaveRequests', c.leaveRequests],
          ['books', c.books],
          ['routes', c.routes],
          ['dormRooms', c.dormRooms],
          ['menus', c.menus],
          ['inventory', c.inventory],
          ['medicalRecords', c.medicalRecords],
          ['clubs', c.clubs],
          ['incidents', c.incidents],
          ['events', c.events],
          ['announcements', c.announcements],
          ['parents', c.parents],
        ];
        for (const [key, rows] of entries) {
          if (Array.isArray(rows) && syncedModulesRef.current.has(key)) {
            void replaceModuleBatch(user.uid, key, rows, syncedModulesRef.current);
          }
        }
      }
    },
    [user]
  );

  return (
    <div className="ui-page-shell min-h-screen bg-[var(--theme-stage)] p-0 sm:p-2.5 lg:p-3">
      <div className="ui-page-shell mx-auto flex min-h-[calc(100vh-1.5rem)] max-w-[1640px] rounded-none border-0 bg-[var(--theme-canvas)] shadow-2xl sm:rounded-3xl sm:border sm:border-[var(--theme-border)]">
        <Sidebar
          activeView={activeView}
          onNavigate={setActiveView}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          counts={counts}
          activeTheme={activeTheme}
          schoolProfile={schoolProfile}
          onOpenSchoolSettings={() => setSchoolSettingsOpen(true)}
          onOpenThemes={() => setThemeModalOpen(true)}
          onOpenAddStudent={() => setAddStudentOpen(true)}
          onOpenDriveBackup={() => setDriveBackupOpen(true)}
          driveConnected={driveConnected}
          userName={user?.displayName ?? null}
          isSignedIn={Boolean(user)}
          onOpenSettings={() => setThemeModalOpen(true)}
          onSignOut={() => void handleSignOut()}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            activeView={activeView}
            activeTheme={activeTheme}
            schoolName={schoolProfile.name}
            userName={user?.displayName ?? null}
            students={students}
            unreadCount={announcements.length}
            onNavigate={setActiveView}
            onSelectStudent={(stu) => setSelectedStudent(stu)}
            onOpenThemes={() => setThemeModalOpen(true)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenAddStudent={() => setAddStudentOpen(true)}
            onOpenDriveBackup={() => setDriveBackupOpen(true)}
            driveConnected={driveConnected}
            authReady={authReady}
            userEmail={user?.email ?? null}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
          />

          <main className="flex-1 min-w-0">
            {syncError && user ? (
              <div
                role="alert"
                className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-amber-500/35 bg-amber-500/12 px-4 py-2.5 text-[12px] text-[var(--text)] sm:mx-6 md:mx-8"
              >
                <span className="flex min-w-0 items-center gap-2 wrap-anywhere">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
                  <span>Cloud sync paused: {syncError}. Local records remain active.</span>
                </span>
                <button
                  type="button"
                  disabled={syncLoading}
                  onClick={() => void hydrateFromFirestore(user)}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-semibold text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{syncLoading ? 'Retrying...' : 'Retry Sync'}</span>
                </button>
              </div>
            ) : null}

            {activeView === 'overview' && (
              <OverviewView
                students={students}
                faculty={faculty}
                notices={notices}
                invoices={invoices}
                staff={staff}
                substitutes={substitutes}
                routes={routes}
                courses={courses}
                admissions={admissions}
                timetable={timetable}
                exams={exams}
                homework={homework}
                syncLoading={syncLoading}
                schoolProfile={schoolProfile}
                userName={user?.displayName ?? null}
                onAddNotice={noticeCrud.add}
                onUpdateNotice={noticeCrud.update}
                onDeleteNotice={noticeCrud.remove}
                onSelectStudent={(stu) => setSelectedStudent(stu)}
                onOpenThemes={() => setThemeModalOpen(true)}
                onOpenAddStudent={() => setAddStudentOpen(true)}
                onOpenSchoolSettings={() => setSchoolSettingsOpen(true)}
                onOpenDriveBackup={() => setDriveBackupOpen(true)}
                driveConnected={driveConnected}
                onPrintDocument={(payload) => setPrintPayload(payload)}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'students' && (
              <StudentsView
                students={students}
                onSelectStudent={(stu) => setSelectedStudent(stu)}
                onOpenAddModal={() => setAddStudentOpen(true)}
                onUpdateStudent={studentCrud.update}
                onDeleteStudent={studentCrud.remove}
                onPrintDocument={(payload) => setPrintPayload(payload)}
              />
            )}

            {activeView === 'faculty' && (
              <FacultyView
                faculty={faculty}
                onAddFaculty={facultyCrud.add}
                onUpdateFaculty={facultyCrud.update}
                onDeleteFaculty={facultyCrud.remove}
                onPrintDocument={(payload) => setPrintPayload(payload)}
              />
            )}

            {activeView === 'assignments' && (
              <SubjectAssignmentsView
                assignments={assignments}
                faculty={faculty}
                onAddAssignment={assignmentCrud.add}
                onUpdateAssignment={assignmentCrud.update}
                onDeleteAssignment={assignmentCrud.remove}
              />
            )}

            {activeView === 'attendance' && (
              <AttendanceView
                students={students}
                onTogglePresent={handleTogglePresent}
                onUpdateParticipation={handleUpdateParticipation}
                onAddRollCallStudent={studentCrud.add}
                onEditAttendanceEntry={handleEditAttendanceEntry}
                onRemoveAttendanceEntry={studentCrud.remove}
                onResetSampleData={handleResetAttendanceSample}
              />
            )}

            {activeView === 'courses' && (
              <CoursesView
                courses={courses}
                onAddCourse={courseCrud.add}
                onUpdateCourse={courseCrud.update}
                onDeleteCourse={courseCrud.remove}
              />
            )}

            {activeView === 'exams' && (
              <ExamsView
                exams={exams}
                onAddExam={examCrud.add}
                onUpdateExam={examCrud.update}
                onDeleteExam={examCrud.remove}
              />
            )}

            {activeView === 'timetable' && (
              <TimetableView
                sessions={timetable}
                onAddSession={timetableCrud.add}
                onUpdateSession={timetableCrud.update}
                onDeleteSession={timetableCrud.remove}
              />
            )}

            {activeView === 'homework' && (
              <HomeworkView
                tasks={homework}
                onAddTask={homeworkCrud.add}
                onUpdateTask={homeworkCrud.update}
                onDeleteTask={homeworkCrud.remove}
              />
            )}

            {activeView === 'reports' && (
              <ReportsView
                reports={reports}
                students={students}
                onAddReport={reportCrud.add}
                onUpdateReport={reportCrud.update}
                onDeleteReport={reportCrud.remove}
                onPrintDocument={(payload) => setPrintPayload(payload)}
              />
            )}

            {activeView === 'finance' && (
              <FeesView
                invoices={invoices}
                onAddInvoice={invoiceCrud.add}
                onUpdateInvoice={invoiceCrud.update}
                onDeleteInvoice={invoiceCrud.remove}
                onPrintDocument={(payload) => setPrintPayload(payload)}
              />
            )}

            {activeView === 'hr' && (
              <HRView
                staff={staff}
                substituteCount={substitutes.length}
                onAddStaff={staffCrud.add}
                onUpdateStaff={staffCrud.update}
                onDeleteStaff={staffCrud.remove}
                onPrintDocument={(payload) => setPrintPayload(payload)}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'substitutes' && (
              <SubstitutesView
                substitutes={substitutes}
                onAddSubstitute={subCrud.add}
                onUpdateSubstitute={subCrud.update}
                onDeleteSubstitute={subCrud.remove}
                onPrintDocument={(payload) => setPrintPayload(payload)}
              />
            )}

            {activeView === 'admissions' && (
              <AdmissionsView
                admissions={admissions}
                onAddAdmission={admissionCrud.add}
                onUpdateAdmission={admissionCrud.update}
                onDeleteAdmission={admissionCrud.remove}
              />
            )}

            {activeView === 'leave' && (
              <LeaveView
                requests={leaveRequests}
                onAddRequest={leaveCrud.add}
                onUpdateRequest={leaveCrud.update}
                onDeleteRequest={leaveCrud.remove}
              />
            )}

            {activeView === 'documents' && (
              <DocumentsView
                schoolProfile={schoolProfile}
                students={students}
                staff={staff}
                faculty={faculty}
                substitutes={substitutes}
                invoices={invoices}
                reports={reports}
                routes={routes}
                onOpenSchoolSettings={() => setSchoolSettingsOpen(true)}
                onPrintDocument={(payload) => setPrintPayload(payload)}
              />
            )}

            {activeView === 'library' && (
              <LibraryView
                books={books}
                onAddBook={bookCrud.add}
                onUpdateBook={bookCrud.update}
                onDeleteBook={bookCrud.remove}
              />
            )}

            {activeView === 'transport' && (
              <TransportView
                routes={routes}
                onAddRoute={routeCrud.add}
                onUpdateRoute={routeCrud.update}
                onDeleteRoute={routeCrud.remove}
                onPrintDocument={(payload) => setPrintPayload(payload)}
              />
            )}

            {activeView === 'hostel' && (
              <HostelView
                dormRooms={dormRooms}
                onAddDormRoom={dormCrud.add}
                onUpdateDormRoom={dormCrud.update}
                onDeleteDormRoom={dormCrud.remove}
              />
            )}

            {activeView === 'cafeteria' && (
              <CafeteriaView
                menus={menus}
                onAddMenu={menuCrud.add}
                onUpdateMenu={menuCrud.update}
                onDeleteMenu={menuCrud.remove}
              />
            )}

            {activeView === 'inventory' && (
              <InventoryView
                items={inventory}
                onAddItem={inventoryCrud.add}
                onUpdateItem={inventoryCrud.update}
                onDeleteItem={inventoryCrud.remove}
              />
            )}

            {activeView === 'medical' && (
              <MedicalView
                records={medicalRecords}
                onAddRecord={medicalCrud.add}
                onUpdateRecord={medicalCrud.update}
                onDeleteRecord={medicalCrud.remove}
              />
            )}

            {activeView === 'clubs' && (
              <ClubsView
                clubs={clubs}
                onAddClub={clubCrud.add}
                onUpdateClub={clubCrud.update}
                onDeleteClub={clubCrud.remove}
              />
            )}

            {activeView === 'behavior' && (
              <BehaviorView
                incidents={incidents}
                onAddIncident={incidentCrud.add}
                onUpdateIncident={incidentCrud.update}
                onDeleteIncident={incidentCrud.remove}
              />
            )}

            {activeView === 'events' && (
              <EventsView
                events={events}
                onAddEvent={eventCrud.add}
                onUpdateEvent={eventCrud.update}
                onDeleteEvent={eventCrud.remove}
              />
            )}

            {activeView === 'announcements' && (
              <AnnouncementsView
                announcements={announcements}
                onAddAnnouncement={announcementCrud.add}
                onUpdateAnnouncement={announcementCrud.update}
                onDeleteAnnouncement={announcementCrud.remove}
              />
            )}

            {activeView === 'parents' && (
              <ParentsView
                parents={parents}
                students={students}
                onAddParent={parentCrud.add}
                onUpdateParent={parentCrud.update}
                onDeleteParent={parentCrud.remove}
              />
            )}
          </main>
        </div>

        <RightPresenceRail
          faculty={faculty}
          parents={parents}
          activeTheme={activeTheme}
          userName={user?.displayName ?? null}
          isSignedIn={Boolean(user)}
          onNavigate={setActiveView}
          onAuthAction={() => void handleSignOut()}
        />
      </div>

      <AddStudentModal
        open={addStudentOpen}
        onClose={() => setAddStudentOpen(false)}
        onAddStudent={(stu) => studentCrud.add(stu)}
      />

      <StudentDrawerModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
        onPrintDocument={(payload) => setPrintPayload(payload)}
      />

      <ThemePickerModal
        open={themeModalOpen}
        activeThemeId={themeId}
        onSelectTheme={(id) => {
          setThemeId(id);
          pushToast('Theme Applied', `Switched to ${getThemeById(id).name}.`, 'info');
        }}
        onClose={() => setThemeModalOpen(false)}
      />

      <SchoolProfileModal
        open={schoolSettingsOpen}
        profile={schoolProfile}
        onClose={() => setSchoolSettingsOpen(false)}
        onSave={(next) => {
          saveSchoolProfile(next);
          pushToast('Campus Profile Saved', `${next.name} details updated.`, 'success');
        }}
      />

      <PrintDocumentModal
        payload={printPayload}
        schoolProfile={schoolProfile}
        onClose={() => setPrintPayload(null)}
      />

      <GoogleDriveBackupModal
        open={driveBackupOpen}
        userEmail={user?.email ?? null}
        userName={user?.displayName ?? null}
        schoolProfile={schoolProfile}
        collections={backupCollections}
        onRestoreSnapshot={handleRestoreBackupSnapshot}
        onNotify={pushToast}
        onClose={() => setDriveBackupOpen(false)}
      />

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
