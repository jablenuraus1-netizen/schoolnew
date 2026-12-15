export type GradeBand = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type StudentStatus = 'Active' | 'Probation' | 'Graduated';

export type Department = 'STEM' | 'Humanities' | 'Arts' | 'Athletics' | 'Commerce';

export type NoticeAudience = 'All' | 'Grades 1-5' | 'Grades 6-8' | 'Grades 9-12' | 'Faculty';

export type NoticeStatus = 'Live' | 'Upcoming' | 'Urgent';

export type Timeframe = 'Weekly' | 'Monthly' | 'Term';

export type UserRole = 'admin' | 'principal' | 'teacher' | 'clerk' | 'student' | 'parent';

export interface UserAccessProfile {
  uid: string;
  email: string;
  role: UserRole;
  name: string;
  assignedGrades?: GradeBand[];
  assignedSections?: string[];
  assignedSubjects?: string[];
  linkedStudentIds?: string[];
  linkedStaffId?: string;
  status: 'Active' | 'Suspended';
}

export type ViewKey =
  | 'overview'
  | 'admissions'
  | 'students'
  | 'parents'
  | 'academics'
  | 'attendance'
  | 'exams'
  | 'teachers'
  | 'fees'
  | 'accounts'
  | 'reports'
  | 'communication'
  | 'settings'
  | 'faculty'
  | 'assignments'
  | 'courses'
  | 'timetable'
  | 'homework'
  | 'finance'
  | 'hr'
  | 'substitutes'
  | 'leave'
  | 'documents'
  | 'library'
  | 'transport'
  | 'hostel'
  | 'cafeteria'
  | 'inventory'
  | 'medical'
  | 'clubs'
  | 'behavior'
  | 'events'
  | 'announcements'
  | 'gradebook_transcripts'
  | 'fee_ledger_scholarships'
  | 'audit_log_center';
export interface SubjectGrade {
  subject: string;
  department: Department;
  teacher: string;
  score: number;
  letterGrade: string;
}

export interface Student {
  id: string;
  studentCode: string;
  name: string;
  grade: GradeBand;
  section: string;
  homeroom: string;
  status: StudentStatus;
  gpa: number; // 0..5.00 BD scale
  attendanceRate: number;
  presentToday: boolean;
  participationScore: number;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  district: string;
  version: 'Bangla' | 'English';
  subjects: SubjectGrade[];
  counselorNote: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  role: string;
  department: Department;
  email: string;
  phone: string;
  room: string;
  subjects: string[];
  weeklyPeriods: number;
  maxWeeklyPeriods: number;
  adviseeCount: number;
}

export interface SubjectAssignment {
  id: string;
  teacherName: string;
  subject: string;
  gradeLevel: string;
  room: string;
  department: Department;
}

export interface ClassSession {
  id: string;
  courseTitle: string;
  instructor: string;
  room: string;
  timeRange: string;
  gradeLabel: string;
  department: Department;
  status: 'Live' | 'Upcoming' | 'Completed';
}

export interface NoticeItem {
  id: string;
  title: string;
  summary: string;
  audience: NoticeAudience;
  status: NoticeStatus;
  postedBy: string;
  timestamp: string;
  location: string;
}

export interface AttendanceMetric {
  label: string;
  attendance: number;
  engagement: number;
}

export interface DepartmentMetric {
  department: Department;
  enrolledSeats: number;
  averageMastery: number;
  color: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  credits: number;
  department: Department;
  instructor: string;
  enrolledCount: number;
}

export type ExamStatus = 'Scheduled' | 'Grading' | 'Published';

export interface Exam {
  id: string;
  name: string;
  date: string;
  subject: string;
  maxScore: number;
  room: string;
  status: ExamStatus;
}

export interface TimetableSession {
  id: string;
  period: string;
  day: string;
  time: string;
  subject: string;
  teacher: string;
  room: string;
  department: Department;
}

export type InvoiceStatus = 'Paid' | 'Partial' | 'Pending' | 'Overdue';

export interface InvoiceLineItem {
  head: string;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentId?: string;
  studentName: string;
  classGrade?: string;
  sessionYear?: string;
  billingMonth?: string;
  category: string;
  amount: number;
  baseAmount?: number;
  discountAmount?: number;
  scholarshipAmount?: number;
  waiverAmount?: number;
  lateFeeAmount?: number;
  netPayable?: number;
  paidAmount?: number;
  dueAmount?: number;
  dueDate: string;
  status: InvoiceStatus;
  lineItems?: InvoiceLineItem[];
}

export type PaymentMethod = 'Cash' | 'Bank' | 'bKash' | 'Nagad';

export interface FeePayment {
  id: string;
  receiptNumber: string;
  invoiceId: string;
  studentId: string;
  studentName: string;
  amountBDT: number;
  method: PaymentMethod;
  providerStatus: 'Recorded' | 'Pending Verification' | 'Verified';
  referenceNo: string;
  payerAccountMasked: string;
  paidAt: string;
  recordedBy: string;
  notes: string;
  reconciled: boolean;
}

export interface FeeStructure {
  id: string;
  classGrade: string;
  sessionYear: string;
  feeHead: string;
  category: 'Tuition' | 'Admission' | 'Lab' | 'Library' | 'Exam' | 'Transport' | 'Development';
  amountBDT: number;
  frequency: 'Monthly' | 'One-Time' | 'Term' | 'Annual';
  dueDay: number;
  active: boolean;
}

export type ContractType = 'Full-Time' | 'Part-Time' | 'Visiting';

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: string;
  salaryTier: string;
  monthlySalary: number; // in BDT
  contractType: ContractType;
}

export type SubstituteStatus = 'Available' | 'Assigned' | 'On Leave';

export interface SubstituteTeacher {
  id: string;
  name: string;
  phone: string;
  email: string;
  subjects: string[];
  dailyRate: number; // in BDT
  credentials: string;
  status: SubstituteStatus;
  coveringFor: string;
  assignedRoom: string;
}

export type AdmissionStatus = 'Applied' | 'Under Review' | 'Waitlisted' | 'Approved' | 'Enrolled' | 'Rejected';

export interface AdmissionApplication {
  id: string;
  applicationCode?: string;
  applicantName: string;
  gradeApplied: GradeBand;
  onlineOrInPerson?: 'Online' | 'In-Person';
  version?: 'Bangla' | 'English';
  sectionApplied?: string;
  guardianName: string;
  phone?: string;
  email?: string;
  address?: string;
  district?: string;
  previousSchool?: string;
  appliedDate: string;
  admissionFeeAmount?: number;
  admissionFeePaid?: boolean;
  paymentReference?: string;
  receiptNumber?: string;
  reviewNotes?: string;
  reviewedBy?: string;
  status: AdmissionStatus;
  enrolledStudentId?: string;
}

export type BookAvailability = 'Available' | 'Checked Out' | 'Reserved';

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  status: BookAvailability;
}

export type RouteStatus = 'On Route' | 'Boarding' | 'Maintenance';

export interface BusRoute {
  id: string;
  routeName: string;
  driver: string;
  capacity: number;
  assignedStudents: number;
  departureTime: string;
  status: RouteStatus;
}

export interface RouteStop {
  id: string;
  stopName: string;
  eta: string;
  studentsCount: number;
}

export interface TransportRouteExtra {
  vehicleNumber: string;
  driverPhone: string;
  zone: string;
  stops: RouteStop[];
}

export interface PayrollRecordExtra {
  allowance: number; // BDT
  deduction: number; // BDT
  payStatus: 'Processed' | 'Pending';
  lastPaidDate: string;
}

export interface SchoolProfile {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  principalName: string;
  schoolCode: string;
  academicYear: string;
  logoDataUrl?: string;
}

export interface AuditLogEntry {
  id: string;
  actionType: 'CREATE' | 'UPDATE' | 'DELETE' | 'PAYMENT' | 'ADMISSION_APPROVE' | 'DISBURSE_PAYROLL';
  module: string;
  targetId: string;
  summary: string;
  actorName: string;
  actorRole: UserRole;
  actorEmail: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export type PrintDocumentPayload =
  | {
      kind: 'id-card';
      roleLabel: 'Student' | 'Employee' | 'Faculty' | 'Substitute';
      entityId: string;
      guardianPhotoId?: string;
      personName: string;
      codeOrId: string;
      departmentOrGrade: string;
      subtitle: string;
      validThru: string;
      secondaryLine?: string;
      tertiaryLine?: string;
    }
  | {
      kind: 'receipt';
      invoice: Invoice;
    }
  | {
      kind: 'payslip';
      staff: StaffMember;
      allowance: number;
      deduction: number;
      payStatus: 'Processed' | 'Pending';
      payPeriod: string;
    }
  | {
      kind: 'transcript';
      report: ReportCard;
      student?: Student;
    }
  | {
      kind: 'route-manifest';
      route: BusRoute;
      extra: TransportRouteExtra;
    };

export interface DormRoom {
  id: string;
  roomNumber: string;
  building: string;
  capacity: number;
  assignedStudents: number;
  warden: string;
}

export type MealPeriod = 'Breakfast' | 'Lunch';

export interface MealMenu {
  id: string;
  day: string;
  meal: MealPeriod;
  mainDish: string;
  sideItems: string;
  allergens: string;
}

export type InventoryCondition = 'New' | 'Good' | 'Needs Repair';

export interface InventoryItem {
  id: string;
  itemName: string;
  category: string;
  quantity: number;
  location: string;
  condition: InventoryCondition;
}

export type MedicalSeverity = 'Low' | 'Medium' | 'High';

export interface MedicalRecord {
  id: string;
  studentName: string;
  condition: string;
  severity: MedicalSeverity;
  emergencyContact: string;
  notes: string;
}

export interface Club {
  id: string;
  name: string;
  advisor: string;
  meetingDay: string;
  memberCount: number;
  location: string;
}

export type IncidentType = 'Positive' | 'Warning';

export interface IncidentRecord {
  id: string;
  date: string;
  studentName: string;
  type: IncidentType;
  reportedBy: string;
  description: string;
}

export type SchoolEventType = 'Holiday' | 'Sports' | 'Academic';

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  location: string;
  type: SchoolEventType;
  description: string;
}

export type AnnouncementAudience = 'All' | 'Staff' | 'Students';
export type AnnouncementPriority = 'Normal' | 'Urgent';

export interface Announcement {
  id: string;
  title: string;
  message: string;
  audience: AnnouncementAudience;
  priority: AnnouncementPriority;
  postedAt: string;
}

export type HomeworkStatus = 'Open' | 'Graded' | 'Closed';

export interface HomeworkTask {
  id: string;
  title: string;
  subject: string;
  gradeLevel: string;
  dueDate: string;
  assignedBy: string;
  status: HomeworkStatus;
  description: string;
}

export type ReportStatus = 'Draft' | 'Published';

export interface ReportCard {
  id: string;
  studentName: string;
  term: string;
  gpa: number; // 0..5.00
  averageScore: number;
  rank: string;
  status: ReportStatus;
  remarks: string;
}

export type LeaveType = 'Sick' | 'Personal' | 'Professional';
export type LeaveStatus = 'Pending' | 'Approved' | 'Declined';

export interface LeaveRequest {
  id: string;
  staffName: string;
  role: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
}

export type ContactChannel = 'Email' | 'Phone' | 'SMS';

export interface ParentProfile {
  id: string;
  parentName: string;
  relation: string;
  phone: string;
  email: string;
  studentNames: string[];
  preferredChannel: ContactChannel;
}

export type ToastTone = 'success' | 'info' | 'warning' | 'danger';

export interface ToastMessage {
  id: string;
  title: string;
  description: string;
  tone: ToastTone;
}
