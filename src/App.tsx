import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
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
import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  getInitialThemeId,
  getThemeById,
} from './data/themes';
import type { ThemeId } from './data/themes';
import { AddStudentModal } from './components/AddStudentModal';
import { PrintDocumentModal } from './components/PrintDocumentModal';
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
import { HomeworkView } from './components/views/HomeworkView';
import { HostelView } from './components/views/HostelView';
import { HRView } from './components/views/HRView';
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
  ensureUserWorkspace,
  fetchModuleDocs,
  fetchSyncedModules,
  persistModuleCreate,
  persistModuleDelete,
  persistModuleUpdate,
  replaceModuleBatch,
} from './lib/erpFirestore';
import type { ErpCollectionName } from './lib/erpFirestore';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase';
import { useSchoolProfile } from './lib/mediaStorage';

const VIEW_TO_COLLECTION: Partial<Record<ViewKey, ErpCollectionName>> = {
  students: 'students',
  attendance: 'students',
  faculty: 'faculty',
  assignments: 'assignments',
  courses: 'courses',
  exams: 'exams',
  timetable: 'timetable',
  homework: 'homework',
  reports: 'reports',
  finance: 'invoices',
  hr: 'staff',
  substitutes: 'substitutes',
  admissions: 'admissions',
  leave: 'leaveRequests',
  library: 'books',
  transport: 'routes',
  hostel: 'dormRooms',
  cafeteria: 'menus',
  inventory: 'inventory',
  medical: 'medicalRecords',
  clubs: 'clubs',
  behavior: 'incidents',
  events: 'events',
  announcements: 'announcements',
  parents: 'parents',
};

export default function App() {
  const [activeView, setActiveView] = useState<ViewKey>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [activeThemeId, setActiveThemeId] = useState<ThemeId>(() => getInitialThemeId());
  const [themePickerOpen, setThemePickerOpen] = useState<boolean>(false);

  const activeTheme = useMemo(() => getThemeById(activeThemeId), [activeThemeId]);

  useEffect(() => {
    applyThemeToDocument(activeTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, activeTheme.id);
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [activeTheme]);

  const [authReady, setAuthReady] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [notices, setNotices] = useState<NoticeItem[]>(CAMPUS_NOTICES);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [faculty, setFaculty] = useState<FacultyMember[]>(FACULTY_MEMBERS);
  const [assignments, setAssignments] = useState<SubjectAssignment[]>(INITIAL_SUBJECT_ASSIGNMENTS);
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

  const [schoolProfile, setSchoolProfile] = useSchoolProfile();
  const [schoolSettingsOpen, setSchoolSettingsOpen] = useState<boolean>(false);
  const [printPayload, setPrintPayload] = useState<PrintDocumentPayload | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toastTimersRef = useRef<Map<string, number>>(new Map());
  const participationTimersRef = useRef<Map<string, number>>(new Map());
  const syncedModulesRef = useRef<Set<string>>(new Set());
  const hydratedModulesRef = useRef<Set<string>>(new Set());

  if (fatalError) {
    throw fatalError;
  }

  const dismissToast = useCallback((id: string): void => {
    const existingTimer = toastTimersRef.current.get(id);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description: string, tone: ToastTone = 'info'): void => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const nextToast: ToastMessage = { id, title, description, tone };
      setToasts((prev) => [...prev.slice(-3), nextToast]);

      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 3500);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const handleAsyncFirestoreFailure = useCallback(
    (err: unknown): void => {
      const errorObj = err instanceof Error ? err : new Error(String(err));
      if (errorObj.message.includes('Quota exceeded')) {
        pushToast(
          'Daily Cloud Quota Reached',
          'Firestore free-tier daily quota was exceeded and resets at midnight Pacific.',
          'warning'
        );
        return;
      }
      setFatalError(errorObj);
    },
    [pushToast]
  );

  const hydrateCollection = useCallback(
    async (uid: string, colName: ErpCollectionName): Promise<void> => {
      if (!syncedModulesRef.current.has(colName) || hydratedModulesRef.current.has(colName)) {
        return;
      }
      hydratedModulesRef.current.add(colName);
      try {
        switch (colName) {
          case 'students':
            setStudents(await fetchModuleDocs<Student>(uid, 'students'));
            break;
          case 'faculty':
            setFaculty(await fetchModuleDocs<FacultyMember>(uid, 'faculty'));
            break;
          case 'assignments':
            setAssignments(await fetchModuleDocs<SubjectAssignment>(uid, 'assignments'));
            break;
          case 'notices':
            setNotices(await fetchModuleDocs<NoticeItem>(uid, 'notices'));
            break;
          case 'courses':
            setCourses(await fetchModuleDocs<Course>(uid, 'courses'));
            break;
          case 'exams':
            setExams(await fetchModuleDocs<Exam>(uid, 'exams'));
            break;
          case 'timetable':
            setTimetable(await fetchModuleDocs<TimetableSession>(uid, 'timetable'));
            break;
          case 'homework':
            setHomework(await fetchModuleDocs<HomeworkTask>(uid, 'homework'));
            break;
          case 'reports':
            setReports(await fetchModuleDocs<ReportCard>(uid, 'reports'));
            break;
          case 'invoices':
            setInvoices(await fetchModuleDocs<Invoice>(uid, 'invoices'));
            break;
          case 'staff':
            setStaff(await fetchModuleDocs<StaffMember>(uid, 'staff'));
            break;
          case 'substitutes':
            setSubstitutes(await fetchModuleDocs<SubstituteTeacher>(uid, 'substitutes'));
            break;
          case 'admissions':
            setAdmissions(await fetchModuleDocs<AdmissionApplication>(uid, 'admissions'));
            break;
          case 'leaveRequests':
            setLeaveRequests(await fetchModuleDocs<LeaveRequest>(uid, 'leaveRequests'));
            break;
          case 'books':
            setBooks(await fetchModuleDocs<Book>(uid, 'books'));
            break;
          case 'routes':
            setRoutes(await fetchModuleDocs<BusRoute>(uid, 'routes'));
            break;
          case 'dormRooms':
            setDormRooms(await fetchModuleDocs<DormRoom>(uid, 'dormRooms'));
            break;
          case 'menus':
            setMenus(await fetchModuleDocs<MealMenu>(uid, 'menus'));
            break;
          case 'inventory':
            setInventory(await fetchModuleDocs<InventoryItem>(uid, 'inventory'));
            break;
          case 'medicalRecords':
            setMedicalRecords(await fetchModuleDocs<MedicalRecord>(uid, 'medicalRecords'));
            break;
          case 'clubs':
            setClubs(await fetchModuleDocs<Club>(uid, 'clubs'));
            break;
          case 'incidents':
            setIncidents(await fetchModuleDocs<IncidentRecord>(uid, 'incidents'));
            break;
          case 'events':
            setEvents(await fetchModuleDocs<SchoolEvent>(uid, 'events'));
            break;
          case 'announcements':
            setAnnouncements(await fetchModuleDocs<Announcement>(uid, 'announcements'));
            break;
          case 'parents':
            setParents(await fetchModuleDocs<ParentProfile>(uid, 'parents'));
            break;
        }
      } catch (err) {
        hydratedModulesRef.current.delete(colName);
        handleAsyncFirestoreFailure(err);
      }
    },
    [handleAsyncFirestoreFailure]
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        syncedModulesRef.current = new Set();
        hydratedModulesRef.current = new Set();
        return;
      }

      void (async () => {
        try {
          await ensureUserWorkspace(nextUser);
          const synced = await fetchSyncedModules(nextUser.uid);
          syncedModulesRef.current = synced;
          hydratedModulesRef.current = new Set();

          await Promise.all([
            hydrateCollection(nextUser.uid, 'students'),
            hydrateCollection(nextUser.uid, 'faculty'),
            hydrateCollection(nextUser.uid, 'notices'),
          ]);
        } catch (err) {
          handleAsyncFirestoreFailure(err);
        }
      })();
    });

    return unsubscribe;
  }, [hydrateCollection, handleAsyncFirestoreFailure]);

  useEffect(() => {
    if (!authReady || !user) {
      return;
    }
    const targetCol = VIEW_TO_COLLECTION[activeView];
    if (targetCol) {
      void hydrateCollection(user.uid, targetCol);
    }
  }, [authReady, user, activeView, hydrateCollection]);

  useEffect(() => {
    const toastTimers = toastTimersRef.current;
    const partTimers = participationTimersRef.current;
    return () => {
      toastTimers.forEach((timerId) => window.clearTimeout(timerId));
      toastTimers.clear();
      partTimers.forEach((timerId) => window.clearTimeout(timerId));
      partTimers.clear();
    };
  }, []);

  const handleSignIn = async (): Promise<void> => {
    try {
      const result = await signInWithGoogle();
      pushToast(
        'Cloud Workspace Connected',
        `Signed in as ${result.user.displayName ?? result.user.email ?? 'Campus Dean'}.`,
        'success'
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to complete Google sign-in.';
      pushToast('Sign-In Cancelled', msg, 'warning');
    }
  };

  const handleSignOut = async (): Promise<void> => {
    if (!user) {
      await handleSignIn();
      return;
    }
    try {
      await signOutUser();
      setNotices(CAMPUS_NOTICES);
      setStudents(INITIAL_STUDENTS);
      setFaculty(FACULTY_MEMBERS);
      setAssignments(INITIAL_SUBJECT_ASSIGNMENTS);
      setCourses(INITIAL_COURSES);
      setExams(INITIAL_EXAMS);
      setTimetable(INITIAL_TIMETABLE);
      setHomework(INITIAL_HOMEWORK);
      setReports(INITIAL_REPORT_CARDS);
      setInvoices(INITIAL_INVOICES);
      setStaff(INITIAL_STAFF_MEMBERS);
      setSubstitutes(INITIAL_SUBSTITUTES);
      setAdmissions(INITIAL_ADMISSIONS);
      setLeaveRequests(INITIAL_LEAVE_REQUESTS);
      setBooks(INITIAL_BOOKS);
      setRoutes(INITIAL_BUS_ROUTES);
      setDormRooms(INITIAL_DORM_ROOMS);
      setMenus(INITIAL_MEAL_MENUS);
      setInventory(INITIAL_INVENTORY);
      setMedicalRecords(INITIAL_MEDICAL_RECORDS);
      setClubs(INITIAL_CLUBS);
      setIncidents(INITIAL_INCIDENTS);
      setEvents(INITIAL_EVENTS);
      setAnnouncements(INITIAL_ANNOUNCEMENTS);
      setParents(INITIAL_PARENTS);
      pushToast('Signed Out', 'Returned to local campus workspace defaults.', 'info');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-out failed.';
      pushToast('Sign-Out Error', msg, 'danger');
    }
  };

  const sidebarCounts: SidebarCounts = useMemo(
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
      admissionsPending: admissions.filter(
        (a) => a.status === 'Applied' || a.status === 'Waitlisted'
      ).length,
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

  const syncCreate = <T extends { id: string }>(
    colName: ErpCollectionName,
    item: T,
    nextAll: T[]
  ): void => {
    if (!user) {
      return;
    }
    void persistModuleCreate(user.uid, colName, item, nextAll, syncedModulesRef.current).catch(
      handleAsyncFirestoreFailure
    );
  };

  const syncUpdate = <T extends { id: string }>(
    colName: ErpCollectionName,
    id: string,
    updates: Record<string, unknown>,
    nextAll: T[]
  ): void => {
    if (!user) {
      return;
    }
    void persistModuleUpdate(user.uid, colName, id, updates, nextAll, syncedModulesRef.current).catch(
      handleAsyncFirestoreFailure
    );
  };

  const syncDelete = <T extends { id: string }>(
    colName: ErpCollectionName,
    id: string,
    remaining: T[]
  ): void => {
    if (!user) {
      return;
    }
    void persistModuleDelete(user.uid, colName, id, remaining, syncedModulesRef.current).catch(
      handleAsyncFirestoreFailure
    );
  };

  const handleTogglePresent = (studentId: string): void => {
    let updatedStudent: Student | null = null;
    const nextList = students.map((student) => {
      if (student.id !== studentId) {
        return student;
      }
      const nextPresent = !student.presentToday;
      const delta = nextPresent ? 1 : -1;
      updatedStudent = {
        ...student,
        presentToday: nextPresent,
        attendanceRate: Math.min(100, Math.max(0, student.attendanceRate + delta)),
      };
      return updatedStudent;
    });
    setStudents(nextList);

    if (updatedStudent) {
      const target: Student = updatedStudent;
      syncUpdate(
        'students',
        studentId,
        {
          presentToday: target.presentToday,
          attendanceRate: target.attendanceRate,
        },
        nextList
      );
    }
  };

  const handleUpdateParticipation = (studentId: string, score: number): void => {
    const clamped = Math.min(100, Math.max(0, score));
    const nextList = students.map((student) =>
      student.id === studentId ? { ...student, participationScore: clamped } : student
    );
    setStudents(nextList);

    if (!user) {
      return;
    }
    const existingTimer = participationTimersRef.current.get(studentId);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
    }
    const uid = user.uid;
    const timer = window.setTimeout(() => {
      participationTimersRef.current.delete(studentId);
      void persistModuleUpdate(
        uid,
        'students',
        studentId,
        { participationScore: clamped },
        nextList,
        syncedModulesRef.current
      ).catch(handleAsyncFirestoreFailure);
    }, 1000);
    participationTimersRef.current.set(studentId, timer);
  };

  const handleResetSampleData = (): void => {
    setStudents(INITIAL_STUDENTS);
    if (user) {
      void replaceModuleBatch(
        user.uid,
        'students',
        INITIAL_STUDENTS,
        syncedModulesRef.current
      ).catch(handleAsyncFirestoreFailure);
    }
    pushToast(
      'Sample Roster Restored',
      'Attendance check-ins and participation scores reset to term defaults.',
      'info'
    );
  };

  return (
    <div className="bg-stage-canvas min-h-screen overflow-x-clip p-0 text-[var(--theme-text)] 2xl:p-4">
      <div className="bento-shell-frame mx-auto flex min-h-screen w-full max-w-[1640px] 2xl:min-h-[calc(100vh-2rem)] 2xl:rounded-[28px]">
        <Sidebar
          activeView={activeView}
          onNavigate={setActiveView}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          counts={sidebarCounts}
          activeTheme={activeTheme}
          schoolProfile={schoolProfile}
          onOpenSchoolSettings={() => setSchoolSettingsOpen(true)}
          onOpenThemes={() => setThemePickerOpen(true)}
          onOpenAddStudent={() => setIsAddStudentOpen(true)}
          userName={user?.displayName ?? null}
          userRoleLabel={user ? user.email ?? 'Dean of Academics' : 'Dean of Academics'}
          isSignedIn={Boolean(user)}
          onOpenSettings={() => setThemePickerOpen(true)}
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
            onSelectStudent={setSelectedStudent}
            onOpenThemes={() => setThemePickerOpen(true)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenAddStudent={() => setIsAddStudentOpen(true)}
            authReady={authReady}
            userEmail={user?.email ?? null}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
          />

          <main className="w-full min-w-0 flex-1 px-4 py-5 sm:px-6">
            <div key={activeView} className="clarvo-view-enter min-w-0">
            {activeView === 'overview' ? (
              <OverviewView
                students={students}
                faculty={faculty}
                notices={notices}
                invoices={invoices}
                staff={staff}
                substitutes={substitutes}
                routes={routes}
                schoolProfile={schoolProfile}
                userName={user?.displayName ?? null}
                onAddNotice={(notice) => {
                  const next = [notice, ...notices];
                  setNotices(next);
                  syncCreate('notices', notice, next);
                  pushToast('Notice Posted', `${notice.title} added to overview.`, 'success');
                }}
                onUpdateNotice={(updated) => {
                  const next = notices.map((n) => (n.id === updated.id ? updated : n));
                  setNotices(next);
                  syncUpdate(
                    'notices',
                    updated.id,
                    {
                      title: updated.title,
                      summary: updated.summary,
                      audience: updated.audience,
                      status: updated.status,
                      postedBy: updated.postedBy,
                      timestamp: updated.timestamp,
                      location: updated.location,
                    },
                    next
                  );
                  pushToast('Notice Updated', `${updated.title} saved.`, 'success');
                }}
                onDeleteNotice={(id, title) => {
                  const next = notices.filter((n) => n.id !== id);
                  setNotices(next);
                  syncDelete('notices', id, next);
                  pushToast('Notice Removed', `${title} deleted.`, 'danger');
                }}
                onSelectStudent={setSelectedStudent}
                onOpenThemes={() => setThemePickerOpen(true)}
                onOpenAddStudent={() => setIsAddStudentOpen(true)}
                onOpenSchoolSettings={() => setSchoolSettingsOpen(true)}
                onPrintDocument={setPrintPayload}
                onNavigate={setActiveView}
              />
            ) : null}

            {activeView === 'students' ? (
              <StudentsView
                students={students}
                onSelectStudent={setSelectedStudent}
                onOpenAddModal={() => setIsAddStudentOpen(true)}
                onPrintDocument={setPrintPayload}
                onUpdateStudent={(updated) => {
                  const next = students.map((s) => (s.id === updated.id ? updated : s));
                  setStudents(next);
                  syncUpdate(
                    'students',
                    updated.id,
                    {
                      name: updated.name,
                      grade: updated.grade,
                      homeroom: updated.homeroom,
                      status: updated.status,
                      guardianName: updated.guardianName,
                      guardianPhone: updated.guardianPhone,
                      guardianEmail: updated.guardianEmail,
                      counselorNote: updated.counselorNote,
                      subjects: updated.subjects,
                    },
                    next
                  );
                  pushToast(
                    'Student Updated',
                    `${updated.name}’s record has been updated.`,
                    'success'
                  );
                }}
                onDeleteStudent={(id, name) => {
                  const next = students.filter((s) => s.id !== id);
                  setStudents(next);
                  syncDelete('students', id, next);
                  if (selectedStudent?.id === id) {
                    setSelectedStudent(null);
                  }
                  pushToast('Student Removed', `${name} removed from directory.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'faculty' ? (
              <FacultyView
                faculty={faculty}
                onPrintDocument={setPrintPayload}
                onAddFaculty={(member) => {
                  const next = [member, ...faculty];
                  setFaculty(next);
                  syncCreate('faculty', member, next);
                  pushToast('Faculty Added', `${member.name} joined ${member.department}.`, 'success');
                }}
                onUpdateFaculty={(updated) => {
                  const next = faculty.map((f) => (f.id === updated.id ? updated : f));
                  setFaculty(next);
                  syncUpdate(
                    'faculty',
                    updated.id,
                    {
                      name: updated.name,
                      role: updated.role,
                      department: updated.department,
                      email: updated.email,
                      room: updated.room,
                      subjects: updated.subjects,
                      weeklyPeriods: updated.weeklyPeriods,
                      maxWeeklyPeriods: updated.maxWeeklyPeriods,
                      adviseeCount: updated.adviseeCount,
                    },
                    next
                  );
                  pushToast('Faculty Updated', `${updated.name}’s schedule updated.`, 'success');
                }}
                onDeleteFaculty={(id, name) => {
                  const next = faculty.filter((f) => f.id !== id);
                  setFaculty(next);
                  syncDelete('faculty', id, next);
                  pushToast('Faculty Removed', `${name} removed from department roster.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'assignments' ? (
              <SubjectAssignmentsView
                assignments={assignments}
                faculty={faculty}
                onAddAssignment={(item) => {
                  const next = [item, ...assignments];
                  setAssignments(next);
                  syncCreate('assignments', item, next);
                  pushToast(
                    'Assignment Linked',
                    `${item.subject} assigned to ${item.teacherName}.`,
                    'success'
                  );
                }}
                onUpdateAssignment={(updated) => {
                  const next = assignments.map((a) => (a.id === updated.id ? updated : a));
                  setAssignments(next);
                  syncUpdate(
                    'assignments',
                    updated.id,
                    {
                      teacherName: updated.teacherName,
                      subject: updated.subject,
                      gradeLevel: updated.gradeLevel,
                      room: updated.room,
                      department: updated.department,
                    },
                    next
                  );
                  pushToast('Assignment Updated', `${updated.subject} saved.`, 'success');
                }}
                onDeleteAssignment={(id, label) => {
                  const next = assignments.filter((a) => a.id !== id);
                  setAssignments(next);
                  syncDelete('assignments', id, next);
                  pushToast('Assignment Removed', `${label} removed.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'attendance' ? (
              <AttendanceView
                students={students}
                onTogglePresent={handleTogglePresent}
                onUpdateParticipation={handleUpdateParticipation}
                onAddRollCallStudent={(student) => {
                  const next = [student, ...students];
                  setStudents(next);
                  syncCreate('students', student, next);
                  pushToast('Roll Call Added', `${student.name} added to daily attendance.`, 'success');
                }}
                onEditAttendanceEntry={(studentId, updates) => {
                  const next = students.map((s) =>
                    s.id === studentId ? { ...s, ...updates } : s
                  );
                  setStudents(next);
                  syncUpdate('students', studentId, updates, next);
                  pushToast('Attendance Updated', 'Check-in status and notes saved.', 'success');
                }}
                onRemoveAttendanceEntry={(studentId, name) => {
                  const next = students.filter((s) => s.id !== studentId);
                  setStudents(next);
                  syncDelete('students', studentId, next);
                  pushToast('Entry Removed', `${name} removed from roll call.`, 'danger');
                }}
                onResetSampleData={handleResetSampleData}
              />
            ) : null}

            {activeView === 'courses' ? (
              <CoursesView
                courses={courses}
                onAddCourse={(course) => {
                  const next = [course, ...courses];
                  setCourses(next);
                  syncCreate('courses', course, next);
                  pushToast('Course Added', `${course.code} · ${course.title} created.`, 'success');
                }}
                onUpdateCourse={(updated) => {
                  const next = courses.map((c) => (c.id === updated.id ? updated : c));
                  setCourses(next);
                  syncUpdate(
                    'courses',
                    updated.id,
                    {
                      code: updated.code,
                      title: updated.title,
                      credits: updated.credits,
                      department: updated.department,
                      instructor: updated.instructor,
                      enrolledCount: updated.enrolledCount,
                    },
                    next
                  );
                  pushToast('Course Updated', `${updated.code} · ${updated.title} saved.`, 'success');
                }}
                onDeleteCourse={(id, title) => {
                  const next = courses.filter((c) => c.id !== id);
                  setCourses(next);
                  syncDelete('courses', id, next);
                  pushToast('Course Deleted', `${title} removed from curriculum.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'exams' ? (
              <ExamsView
                exams={exams}
                onAddExam={(exam) => {
                  const next = [exam, ...exams];
                  setExams(next);
                  syncCreate('exams', exam, next);
                  pushToast('Exam Scheduled', `${exam.name} added to calendar.`, 'success');
                }}
                onUpdateExam={(updated) => {
                  const next = exams.map((e) => (e.id === updated.id ? updated : e));
                  setExams(next);
                  syncUpdate(
                    'exams',
                    updated.id,
                    {
                      name: updated.name,
                      date: updated.date,
                      subject: updated.subject,
                      maxScore: updated.maxScore,
                      room: updated.room,
                      status: updated.status,
                    },
                    next
                  );
                  pushToast('Exam Updated', `${updated.name} saved.`, 'success');
                }}
                onDeleteExam={(id, name) => {
                  const next = exams.filter((e) => e.id !== id);
                  setExams(next);
                  syncDelete('exams', id, next);
                  pushToast('Exam Deleted', `${name} removed from schedule.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'timetable' ? (
              <TimetableView
                sessions={timetable}
                onAddSession={(session) => {
                  const next = [session, ...timetable];
                  setTimetable(next);
                  syncCreate('timetable', session, next);
                  pushToast('Period Added', `${session.subject} scheduled for ${session.day}.`, 'success');
                }}
                onUpdateSession={(updated) => {
                  const next = timetable.map((t) => (t.id === updated.id ? updated : t));
                  setTimetable(next);
                  syncUpdate(
                    'timetable',
                    updated.id,
                    {
                      period: updated.period,
                      day: updated.day,
                      time: updated.time,
                      subject: updated.subject,
                      teacher: updated.teacher,
                      room: updated.room,
                      department: updated.department,
                    },
                    next
                  );
                  pushToast('Period Updated', `${updated.subject} schedule saved.`, 'success');
                }}
                onDeleteSession={(id, subject) => {
                  const next = timetable.filter((t) => t.id !== id);
                  setTimetable(next);
                  syncDelete('timetable', id, next);
                  pushToast('Period Deleted', `${subject} removed from timetable.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'homework' ? (
              <HomeworkView
                tasks={homework}
                onAddTask={(task) => {
                  const next = [task, ...homework];
                  setHomework(next);
                  syncCreate('homework', task, next);
                  pushToast('Assignment Posted', `${task.title} assigned to ${task.gradeLevel}.`, 'success');
                }}
                onUpdateTask={(updated) => {
                  const next = homework.map((h) => (h.id === updated.id ? updated : h));
                  setHomework(next);
                  syncUpdate(
                    'homework',
                    updated.id,
                    {
                      title: updated.title,
                      subject: updated.subject,
                      gradeLevel: updated.gradeLevel,
                      dueDate: updated.dueDate,
                      assignedBy: updated.assignedBy,
                      status: updated.status,
                      description: updated.description,
                    },
                    next
                  );
                  pushToast('Assignment Updated', `${updated.title} saved.`, 'success');
                }}
                onDeleteTask={(id, title) => {
                  const next = homework.filter((h) => h.id !== id);
                  setHomework(next);
                  syncDelete('homework', id, next);
                  pushToast('Assignment Removed', `${title} deleted.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'reports' ? (
              <ReportsView
                reports={reports}
                students={students}
                onPrintDocument={setPrintPayload}
                onAddReport={(rep) => {
                  const next = [rep, ...reports];
                  setReports(next);
                  syncCreate('reports', rep, next);
                  pushToast('Transcript Created', `Report card created for ${rep.studentName}.`, 'success');
                }}
                onUpdateReport={(updated) => {
                  const next = reports.map((r) => (r.id === updated.id ? updated : r));
                  setReports(next);
                  syncUpdate(
                    'reports',
                    updated.id,
                    {
                      studentName: updated.studentName,
                      term: updated.term,
                      gpa: updated.gpa,
                      averageScore: updated.averageScore,
                      rank: updated.rank,
                      status: updated.status,
                      remarks: updated.remarks,
                    },
                    next
                  );
                  pushToast('Transcript Updated', `${updated.studentName} report card saved.`, 'success');
                }}
                onDeleteReport={(id, studentName) => {
                  const next = reports.filter((r) => r.id !== id);
                  setReports(next);
                  syncDelete('reports', id, next);
                  pushToast('Transcript Deleted', `Report card for ${studentName} removed.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'finance' ? (
              <FeesView
                invoices={invoices}
                onPrintDocument={setPrintPayload}
                onAddInvoice={(inv) => {
                  const next = [inv, ...invoices];
                  setInvoices(next);
                  syncCreate('invoices', inv, next);
                  pushToast('Invoice Created', `${inv.invoiceNumber} issued to ${inv.studentName}.`, 'success');
                }}
                onUpdateInvoice={(updated) => {
                  const next = invoices.map((i) => (i.id === updated.id ? updated : i));
                  setInvoices(next);
                  syncUpdate(
                    'invoices',
                    updated.id,
                    {
                      invoiceNumber: updated.invoiceNumber,
                      studentName: updated.studentName,
                      category: updated.category,
                      amount: updated.amount,
                      dueDate: updated.dueDate,
                      status: updated.status,
                    },
                    next
                  );
                  pushToast('Invoice Updated', `${updated.invoiceNumber} saved.`, 'success');
                }}
                onDeleteInvoice={(id, invoiceNumber) => {
                  const next = invoices.filter((i) => i.id !== id);
                  setInvoices(next);
                  syncDelete('invoices', id, next);
                  pushToast('Invoice Deleted', `${invoiceNumber} removed from ledger.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'hr' ? (
              <HRView
                staff={staff}
                substituteCount={substitutes.length}
                onPrintDocument={setPrintPayload}
                onNavigate={setActiveView}
                onAddStaff={(member) => {
                  const next = [member, ...staff];
                  setStaff(next);
                  syncCreate('staff', member, next);
                  pushToast('Staff Added', `${member.name} added to payroll.`, 'success');
                }}
                onUpdateStaff={(updated) => {
                  const next = staff.map((s) => (s.id === updated.id ? updated : s));
                  setStaff(next);
                  syncUpdate(
                    'staff',
                    updated.id,
                    {
                      name: updated.name,
                      role: updated.role,
                      department: updated.department,
                      salaryTier: updated.salaryTier,
                      monthlySalary: updated.monthlySalary,
                      contractType: updated.contractType,
                    },
                    next
                  );
                  pushToast('Staff Updated', `${updated.name} saved.`, 'success');
                }}
                onDeleteStaff={(id, name) => {
                  const next = staff.filter((s) => s.id !== id);
                  setStaff(next);
                  syncDelete('staff', id, next);
                  pushToast('Staff Removed', `${name} removed from HR ledger.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'substitutes' ? (
              <SubstitutesView
                substitutes={substitutes}
                onPrintDocument={setPrintPayload}
                onAddSubstitute={(sub) => {
                  const next = [sub, ...substitutes];
                  setSubstitutes(next);
                  syncCreate('substitutes', sub, next);
                  pushToast('Substitute Added', `${sub.name} added to substitute pool.`, 'success');
                }}
                onUpdateSubstitute={(updated) => {
                  const next = substitutes.map((s) => (s.id === updated.id ? updated : s));
                  setSubstitutes(next);
                  syncUpdate(
                    'substitutes',
                    updated.id,
                    {
                      name: updated.name,
                      phone: updated.phone,
                      email: updated.email,
                      subjects: updated.subjects,
                      dailyRate: updated.dailyRate,
                      credentials: updated.credentials,
                      status: updated.status,
                      coveringFor: updated.coveringFor,
                      assignedRoom: updated.assignedRoom,
                    },
                    next
                  );
                  pushToast('Substitute Updated', `${updated.name} record saved.`, 'success');
                }}
                onDeleteSubstitute={(id, name) => {
                  const next = substitutes.filter((s) => s.id !== id);
                  setSubstitutes(next);
                  syncDelete('substitutes', id, next);
                  pushToast('Substitute Removed', `${name} removed from substitute pool.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'documents' ? (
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
                onPrintDocument={setPrintPayload}
              />
            ) : null}

            {activeView === 'admissions' ? (
              <AdmissionsView
                admissions={admissions}
                onAddAdmission={(app) => {
                  const next = [app, ...admissions];
                  setAdmissions(next);
                  syncCreate('admissions', app, next);
                  pushToast(
                    'Application Added',
                    `${app.applicantName} logged for Grade ${app.gradeApplied}.`,
                    'success'
                  );
                }}
                onUpdateAdmission={(updated) => {
                  const next = admissions.map((a) => (a.id === updated.id ? updated : a));
                  setAdmissions(next);
                  syncUpdate(
                    'admissions',
                    updated.id,
                    {
                      applicantName: updated.applicantName,
                      gradeApplied: updated.gradeApplied,
                      guardianName: updated.guardianName,
                      appliedDate: updated.appliedDate,
                      status: updated.status,
                    },
                    next
                  );
                  pushToast(
                    'Application Updated',
                    `${updated.applicantName} status: ${updated.status}.`,
                    'success'
                  );
                }}
                onDeleteAdmission={(id, name) => {
                  const next = admissions.filter((a) => a.id !== id);
                  setAdmissions(next);
                  syncDelete('admissions', id, next);
                  pushToast('Application Deleted', `${name} removed from admissions.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'leave' ? (
              <LeaveView
                requests={leaveRequests}
                onAddRequest={(req) => {
                  const next = [req, ...leaveRequests];
                  setLeaveRequests(next);
                  syncCreate('leaveRequests', req, next);
                  pushToast('Leave Submitted', `Time-off request logged for ${req.staffName}.`, 'success');
                }}
                onUpdateRequest={(updated) => {
                  const next = leaveRequests.map((l) => (l.id === updated.id ? updated : l));
                  setLeaveRequests(next);
                  syncUpdate(
                    'leaveRequests',
                    updated.id,
                    {
                      staffName: updated.staffName,
                      role: updated.role,
                      leaveType: updated.leaveType,
                      startDate: updated.startDate,
                      endDate: updated.endDate,
                      reason: updated.reason,
                      status: updated.status,
                    },
                    next
                  );
                  pushToast(
                    'Leave Updated',
                    `${updated.staffName} request marked ${updated.status}.`,
                    'success'
                  );
                }}
                onDeleteRequest={(id, staffName) => {
                  const next = leaveRequests.filter((l) => l.id !== id);
                  setLeaveRequests(next);
                  syncDelete('leaveRequests', id, next);
                  pushToast('Leave Removed', `Request for ${staffName} deleted.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'library' ? (
              <LibraryView
                books={books}
                onAddBook={(book) => {
                  const next = [book, ...books];
                  setBooks(next);
                  syncCreate('books', book, next);
                  pushToast('Book Cataloged', `${book.title} added to library.`, 'success');
                }}
                onUpdateBook={(updated) => {
                  const next = books.map((b) => (b.id === updated.id ? updated : b));
                  setBooks(next);
                  syncUpdate(
                    'books',
                    updated.id,
                    {
                      title: updated.title,
                      author: updated.author,
                      isbn: updated.isbn,
                      category: updated.category,
                      status: updated.status,
                    },
                    next
                  );
                  pushToast('Book Updated', `${updated.title} saved.`, 'success');
                }}
                onDeleteBook={(id, title) => {
                  const next = books.filter((b) => b.id !== id);
                  setBooks(next);
                  syncDelete('books', id, next);
                  pushToast('Book Removed', `${title} removed from catalog.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'transport' ? (
              <TransportView
                routes={routes}
                onPrintDocument={setPrintPayload}
                onAddRoute={(route) => {
                  const next = [route, ...routes];
                  setRoutes(next);
                  syncCreate('routes', route, next);
                  pushToast('Route Added', `${route.routeName} added to fleet.`, 'success');
                }}
                onUpdateRoute={(updated) => {
                  const next = routes.map((r) => (r.id === updated.id ? updated : r));
                  setRoutes(next);
                  syncUpdate(
                    'routes',
                    updated.id,
                    {
                      routeName: updated.routeName,
                      driver: updated.driver,
                      capacity: updated.capacity,
                      assignedStudents: updated.assignedStudents,
                      departureTime: updated.departureTime,
                      status: updated.status,
                    },
                    next
                  );
                  pushToast('Route Updated', `${updated.routeName} saved.`, 'success');
                }}
                onDeleteRoute={(id, routeName) => {
                  const next = routes.filter((r) => r.id !== id);
                  setRoutes(next);
                  syncDelete('routes', id, next);
                  pushToast('Route Removed', `${routeName} removed from schedule.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'hostel' ? (
              <HostelView
                dormRooms={dormRooms}
                onAddDormRoom={(room) => {
                  const next = [room, ...dormRooms];
                  setDormRooms(next);
                  syncCreate('dormRooms', room, next);
                  pushToast('Room Added', `${room.roomNumber} registered.`, 'success');
                }}
                onUpdateDormRoom={(updated) => {
                  const next = dormRooms.map((d) => (d.id === updated.id ? updated : d));
                  setDormRooms(next);
                  syncUpdate(
                    'dormRooms',
                    updated.id,
                    {
                      roomNumber: updated.roomNumber,
                      building: updated.building,
                      capacity: updated.capacity,
                      assignedStudents: updated.assignedStudents,
                      warden: updated.warden,
                    },
                    next
                  );
                  pushToast('Room Updated', `${updated.roomNumber} saved.`, 'success');
                }}
                onDeleteDormRoom={(id, roomNumber) => {
                  const next = dormRooms.filter((d) => d.id !== id);
                  setDormRooms(next);
                  syncDelete('dormRooms', id, next);
                  pushToast('Room Removed', `${roomNumber} removed from housing.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'cafeteria' ? (
              <CafeteriaView
                menus={menus}
                onAddMenu={(menu) => {
                  const next = [menu, ...menus];
                  setMenus(next);
                  syncCreate('menus', menu, next);
                  pushToast('Menu Added', `${menu.mainDish} added for ${menu.day}.`, 'success');
                }}
                onUpdateMenu={(updated) => {
                  const next = menus.map((m) => (m.id === updated.id ? updated : m));
                  setMenus(next);
                  syncUpdate(
                    'menus',
                    updated.id,
                    {
                      day: updated.day,
                      meal: updated.meal,
                      mainDish: updated.mainDish,
                      sideItems: updated.sideItems,
                      allergens: updated.allergens,
                    },
                    next
                  );
                  pushToast('Menu Updated', `${updated.mainDish} saved.`, 'success');
                }}
                onDeleteMenu={(id, dish) => {
                  const next = menus.filter((m) => m.id !== id);
                  setMenus(next);
                  syncDelete('menus', id, next);
                  pushToast('Menu Deleted', `${dish} removed from dining plan.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'inventory' ? (
              <InventoryView
                items={inventory}
                onAddItem={(item) => {
                  const next = [item, ...inventory];
                  setInventory(next);
                  syncCreate('inventory', item, next);
                  pushToast('Asset Added', `${item.itemName} registered in ${item.location}.`, 'success');
                }}
                onUpdateItem={(updated) => {
                  const next = inventory.map((i) => (i.id === updated.id ? updated : i));
                  setInventory(next);
                  syncUpdate(
                    'inventory',
                    updated.id,
                    {
                      itemName: updated.itemName,
                      category: updated.category,
                      quantity: updated.quantity,
                      location: updated.location,
                      condition: updated.condition,
                    },
                    next
                  );
                  pushToast('Asset Updated', `${updated.itemName} saved.`, 'success');
                }}
                onDeleteItem={(id, itemName) => {
                  const next = inventory.filter((i) => i.id !== id);
                  setInventory(next);
                  syncDelete('inventory', id, next);
                  pushToast('Asset Removed', `${itemName} removed from inventory.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'medical' ? (
              <MedicalView
                records={medicalRecords}
                onAddRecord={(record) => {
                  const next = [record, ...medicalRecords];
                  setMedicalRecords(next);
                  syncCreate('medicalRecords', record, next);
                  pushToast('Medical Record Added', `Health plan filed for ${record.studentName}.`, 'success');
                }}
                onUpdateRecord={(updated) => {
                  const next = medicalRecords.map((r) => (r.id === updated.id ? updated : r));
                  setMedicalRecords(next);
                  syncUpdate(
                    'medicalRecords',
                    updated.id,
                    {
                      studentName: updated.studentName,
                      condition: updated.condition,
                      severity: updated.severity,
                      emergencyContact: updated.emergencyContact,
                      notes: updated.notes,
                    },
                    next
                  );
                  pushToast('Medical Record Updated', `${updated.studentName} record saved.`, 'success');
                }}
                onDeleteRecord={(id, studentName) => {
                  const next = medicalRecords.filter((r) => r.id !== id);
                  setMedicalRecords(next);
                  syncDelete('medicalRecords', id, next);
                  pushToast('Medical Record Deleted', `Record for ${studentName} removed.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'clubs' ? (
              <ClubsView
                clubs={clubs}
                onAddClub={(club) => {
                  const next = [club, ...clubs];
                  setClubs(next);
                  syncCreate('clubs', club, next);
                  pushToast('Club Created', `${club.name} added to activities.`, 'success');
                }}
                onUpdateClub={(updated) => {
                  const next = clubs.map((c) => (c.id === updated.id ? updated : c));
                  setClubs(next);
                  syncUpdate(
                    'clubs',
                    updated.id,
                    {
                      name: updated.name,
                      advisor: updated.advisor,
                      meetingDay: updated.meetingDay,
                      memberCount: updated.memberCount,
                      location: updated.location,
                    },
                    next
                  );
                  pushToast('Club Updated', `${updated.name} saved.`, 'success');
                }}
                onDeleteClub={(id, name) => {
                  const next = clubs.filter((c) => c.id !== id);
                  setClubs(next);
                  syncDelete('clubs', id, next);
                  pushToast('Club Removed', `${name} removed from directory.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'behavior' ? (
              <BehaviorView
                incidents={incidents}
                onAddIncident={(incident) => {
                  const next = [incident, ...incidents];
                  setIncidents(next);
                  syncCreate('incidents', incident, next);
                  pushToast(
                    'Conduct Logged',
                    `Record filed for ${incident.studentName}.`,
                    'success'
                  );
                }}
                onUpdateIncident={(updated) => {
                  const next = incidents.map((i) => (i.id === updated.id ? updated : i));
                  setIncidents(next);
                  syncUpdate(
                    'incidents',
                    updated.id,
                    {
                      date: updated.date,
                      studentName: updated.studentName,
                      type: updated.type,
                      reportedBy: updated.reportedBy,
                      description: updated.description,
                    },
                    next
                  );
                  pushToast(
                    'Record Updated',
                    `Conduct entry for ${updated.studentName} saved.`,
                    'success'
                  );
                }}
                onDeleteIncident={(id, studentName) => {
                  const next = incidents.filter((i) => i.id !== id);
                  setIncidents(next);
                  syncDelete('incidents', id, next);
                  pushToast(
                    'Record Deleted',
                    `Conduct entry for ${studentName} removed.`,
                    'danger'
                  );
                }}
              />
            ) : null}

            {activeView === 'events' ? (
              <EventsView
                events={events}
                onAddEvent={(evt) => {
                  const next = [evt, ...events];
                  setEvents(next);
                  syncCreate('events', evt, next);
                  pushToast('Event Added', `${evt.title} scheduled for ${evt.date}.`, 'success');
                }}
                onUpdateEvent={(updated) => {
                  const next = events.map((e) => (e.id === updated.id ? updated : e));
                  setEvents(next);
                  syncUpdate(
                    'events',
                    updated.id,
                    {
                      title: updated.title,
                      date: updated.date,
                      location: updated.location,
                      type: updated.type,
                      description: updated.description,
                    },
                    next
                  );
                  pushToast('Event Updated', `${updated.title} saved.`, 'success');
                }}
                onDeleteEvent={(id, title) => {
                  const next = events.filter((e) => e.id !== id);
                  setEvents(next);
                  syncDelete('events', id, next);
                  pushToast('Event Deleted', `${title} removed from calendar.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'announcements' ? (
              <AnnouncementsView
                announcements={announcements}
                onAddAnnouncement={(ann) => {
                  const next = [ann, ...announcements];
                  setAnnouncements(next);
                  syncCreate('announcements', ann, next);
                  pushToast('Broadcast Published', `${ann.title} sent to ${ann.audience}.`, 'success');
                }}
                onUpdateAnnouncement={(updated) => {
                  const next = announcements.map((a) => (a.id === updated.id ? updated : a));
                  setAnnouncements(next);
                  syncUpdate(
                    'announcements',
                    updated.id,
                    {
                      title: updated.title,
                      message: updated.message,
                      audience: updated.audience,
                      priority: updated.priority,
                      postedAt: updated.postedAt,
                    },
                    next
                  );
                  pushToast('Broadcast Updated', `${updated.title} saved.`, 'success');
                }}
                onDeleteAnnouncement={(id, title) => {
                  const next = announcements.filter((a) => a.id !== id);
                  setAnnouncements(next);
                  syncDelete('announcements', id, next);
                  pushToast('Broadcast Deleted', `${title} removed.`, 'danger');
                }}
              />
            ) : null}

            {activeView === 'parents' ? (
              <ParentsView
                parents={parents}
                students={students}
                onAddParent={(parent) => {
                  const next = [parent, ...parents];
                  setParents(next);
                  syncCreate('parents', parent, next);
                  pushToast('Parent Added', `${parent.parentName} added to directory.`, 'success');
                }}
                onUpdateParent={(updated) => {
                  const next = parents.map((p) => (p.id === updated.id ? updated : p));
                  setParents(next);
                  syncUpdate(
                    'parents',
                    updated.id,
                    {
                      parentName: updated.parentName,
                      relation: updated.relation,
                      phone: updated.phone,
                      email: updated.email,
                      studentNames: updated.studentNames,
                      preferredChannel: updated.preferredChannel,
                    },
                    next
                  );
                  pushToast('Parent Updated', `${updated.parentName} saved.`, 'success');
                }}
                onDeleteParent={(id, parentName) => {
                  const next = parents.filter((p) => p.id !== id);
                  setParents(next);
                  syncDelete('parents', id, next);
                  pushToast('Parent Removed', `${parentName} removed from directory.`, 'danger');
                }}
              />
            ) : null}
            </div>
          </main>
        </div>
      </div>

      <StudentDrawerModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
        onPrintDocument={setPrintPayload}
      />

      <AddStudentModal
        open={isAddStudentOpen}
        onClose={() => setIsAddStudentOpen(false)}
        onAddStudent={(newStudent) => {
          const next = [newStudent, ...students];
          setStudents(next);
          syncCreate('students', newStudent, next);
          pushToast(
            'Student Enrolled',
            `${newStudent.name} added to Grade ${newStudent.grade} (${newStudent.homeroom}).`,
            'success'
          );
        }}
      />

      <ThemePickerModal
        open={themePickerOpen}
        activeThemeId={activeThemeId}
        onSelectTheme={(nextThemeId) => {
          setActiveThemeId(nextThemeId);
          const next = getThemeById(nextThemeId);
          pushToast(
            `Theme: ${next.name}`,
            `${next.mode === 'dark' ? 'Dark' : 'Light'} palette applied (${next.primaryName} & ${next.secondaryName}).`,
            'info'
          );
        }}
        onClose={() => setThemePickerOpen(false)}
      />

      <SchoolProfileModal
        open={schoolSettingsOpen}
        profile={schoolProfile}
        onClose={() => setSchoolSettingsOpen(false)}
        onSave={(nextProfile) => {
          setSchoolProfile(nextProfile);
          setSchoolSettingsOpen(false);
          pushToast(
            'School Profile Saved',
            `${nextProfile.name} branding and campus details updated.`,
            'success'
          );
        }}
      />

      <PrintDocumentModal
        payload={printPayload}
        schoolProfile={schoolProfile}
        onClose={() => setPrintPayload(null)}
      />

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
