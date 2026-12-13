export type GradeBand = 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type StudentStatus = 'Active' | 'Probation' | 'Graduated';

export type Department = 'STEM' | 'Humanities' | 'Arts' | 'Athletics';

export type NoticeAudience = 'All' | 'Grades 6-8' | 'Grades 9-12' | 'Faculty';

export type NoticeStatus = 'Live' | 'Upcoming' | 'Urgent';

export type Timeframe = 'Weekly' | 'Monthly' | 'Term';

export type ViewKey =
  | 'overview'
  | 'students'
  | 'faculty'
  | 'assignments'
  | 'attendance'
  | 'courses'
  | 'exams'
  | 'timetable'
  | 'homework'
  | 'reports'
  | 'finance'
  | 'hr'
  | 'substitutes'
  | 'admissions'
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
  | 'parents';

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
  homeroom: string;
  status: StudentStatus;
  gpa: number;
  attendanceRate: number;
  presentToday: boolean;
  participationScore: number;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  subjects: SubjectGrade[];
  counselorNote: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  role: string;
  department: Department;
  email: string;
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

export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentName: string;
  category: string;
  amount: number;
  dueDate: string;
  status: InvoiceStatus;
}

export type ContractType = 'Full-Time' | 'Part-Time' | 'Visiting';

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: string;
  salaryTier: string;
  monthlySalary: number;
  contractType: ContractType;
}

export type SubstituteStatus = 'Available' | 'Assigned' | 'On Leave';

export interface SubstituteTeacher {
  id: string;
  name: string;
  phone: string;
  email: string;
  subjects: string[];
  dailyRate: number;
  credentials: string;
  status: SubstituteStatus;
  coveringFor: string;
  assignedRoom: string;
}

export type AdmissionStatus = 'Applied' | 'Waitlisted' | 'Enrolled' | 'Rejected';

export interface AdmissionApplication {
  id: string;
  applicantName: string;
  gradeApplied: GradeBand;
  guardianName: string;
  appliedDate: string;
  status: AdmissionStatus;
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
  allowance: number;
  deduction: number;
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
  gpa: number;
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
