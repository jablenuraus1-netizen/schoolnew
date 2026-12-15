import type {
  AdmissionApplication,
  Announcement,
  Book,
  BusRoute,
  Club,
  Course,
  DepartmentMetric,
  DormRoom,
  Exam,
  FacultyMember,
  FeePayment,
  FeeStructure,
  HomeworkTask,
  IncidentRecord,
  InventoryItem,
  Invoice,
  LeaveRequest,
  MealMenu,
  MedicalRecord,
  NoticeItem,
  ParentProfile,
  ReportCard,
  SchoolEvent,
  StaffMember,
  Student,
  SubjectAssignment,
  SubstituteTeacher,
  TimetableSession,
  Timeframe,
  AttendanceMetric,
  AuditLogEntry,
} from '../types/school';

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'std-01',
    studentCode: 'GEM-2026-101',
    name: 'Tanvir Ahmed',
    grade: 10,
    section: 'A',
    homeroom: 'Room 302',
    status: 'Active',
    gpa: 4.85,
    attendanceRate: 96.5,
    presentToday: true,
    participationScore: 92,
    guardianName: 'Rafiqul Ahmed',
    guardianPhone: '+880 1712-345678',
    guardianEmail: 'rafiqul.ahmed@gemrusfamilies.edu.bd',
    district: 'Dhaka',
    version: 'English',
    subjects: [
      { subject: 'Bangla First Paper', department: 'Humanities', teacher: 'Farhana Sultana', score: 88, letterGrade: 'A+' },
      { subject: 'English First Paper', department: 'Humanities', teacher: 'Nazmul Huda', score: 92, letterGrade: 'A+' },
      { subject: 'Mathematics', department: 'STEM', teacher: 'Dr. Anisur Rahman', score: 95, letterGrade: 'A+' },
      { subject: 'Physics', department: 'STEM', teacher: 'Prof. Kamrul Islam', score: 90, letterGrade: 'A+' },
    ],
    counselorNote: 'Exceptional analytical aptitude; candidate for STEM Olympiad team.',
  },
  {
    id: 'std-02',
    studentCode: 'GEM-2026-102',
    name: 'Sumaiya Akter',
    grade: 10,
    section: 'A',
    homeroom: 'Room 302',
    status: 'Active',
    gpa: 5.00,
    attendanceRate: 98.2,
    presentToday: true,
    participationScore: 96,
    guardianName: 'Abdul Jabbar',
    guardianPhone: '+880 1819-876543',
    guardianEmail: 'jabbar.fam@gmail.com',
    district: 'Gazipur',
    version: 'Bangla',
    subjects: [
      { subject: 'Bangla First Paper', department: 'Humanities', teacher: 'Farhana Sultana', score: 94, letterGrade: 'A+' },
      { subject: 'English First Paper', department: 'Humanities', teacher: 'Nazmul Huda', score: 91, letterGrade: 'A+' },
      { subject: 'Mathematics', department: 'STEM', teacher: 'Dr. Anisur Rahman', score: 98, letterGrade: 'A+' },
      { subject: 'Chemistry', department: 'STEM', teacher: 'Dr. Taslima Nasrin', score: 92, letterGrade: 'A+' },
    ],
    counselorNote: 'Consistent top scorer in General Science and Mathematics.',
  },
  {
    id: 'std-03',
    studentCode: 'GEM-2026-103',
    name: 'Mushfiqur Rahman',
    grade: 9,
    section: 'B',
    homeroom: 'Room 204',
    status: 'Active',
    gpa: 4.25,
    attendanceRate: 92.0,
    presentToday: true,
    participationScore: 84,
    guardianName: 'Moklesur Rahman',
    guardianPhone: '+880 1911-223344',
    guardianEmail: 'moklesur@yahoo.com',
    district: 'Chattogram',
    version: 'English',
    subjects: [
      { subject: 'Mathematics', department: 'STEM', teacher: 'Dr. Anisur Rahman', score: 82, letterGrade: 'A' },
      { subject: 'General Science', department: 'STEM', teacher: 'Dr. Taslima Nasrin', score: 85, letterGrade: 'A' },
      { subject: 'Bangladesh & Global Studies', department: 'Humanities', teacher: 'Farhana Sultana', score: 80, letterGrade: 'A-' },
    ],
    counselorNote: 'Active in intra-school debate club; showing steady academic improvement.',
  },
  {
    id: 'std-04',
    studentCode: 'GEM-2026-104',
    name: 'Nusrat Jahan',
    grade: 11,
    section: 'Science',
    homeroom: 'Science Lab 1',
    status: 'Active',
    gpa: 4.90,
    attendanceRate: 97.4,
    presentToday: true,
    participationScore: 94,
    guardianName: 'Shahidul Islam',
    guardianPhone: '+880 1552-667788',
    guardianEmail: 'shahidul.islam@gmail.com',
    district: 'Sylhet',
    version: 'English',
    subjects: [
      { subject: 'Physics', department: 'STEM', teacher: 'Prof. Kamrul Islam', score: 94, letterGrade: 'A+' },
      { subject: 'Chemistry', department: 'STEM', teacher: 'Dr. Taslima Nasrin', score: 90, letterGrade: 'A+' },
      { subject: 'Higher Mathematics', department: 'STEM', teacher: 'Dr. Anisur Rahman', score: 96, letterGrade: 'A+' },
    ],
    counselorNote: 'HSC candidate with strong focus on BUET admission test prep.',
  },
];

export const FACULTY_MEMBERS: FacultyMember[] = [
  {
    id: 'fac-01',
    name: 'Dr. Anisur Rahman',
    role: 'Senior Professor, Mathematics',
    department: 'STEM',
    email: 'anisur.rahman@gemrus.edu.bd',
    phone: '+880 1711-100200',
    room: 'Room B-201',
    subjects: ['Higher Mathematics', 'Algebra II', 'Calculus'],
    weeklyPeriods: 20,
    maxWeeklyPeriods: 24,
    adviseeCount: 18,
  },
  {
    id: 'fac-02',
    name: 'Prof. Kamrul Islam',
    role: 'Department Head, Physics',
    department: 'STEM',
    email: 'kamrul.islam@gemrus.edu.bd',
    phone: '+880 1812-300400',
    room: 'Lab S-102',
    subjects: ['Physics First Paper', 'Physics Second Paper', 'Mechanics'],
    weeklyPeriods: 22,
    maxWeeklyPeriods: 24,
    adviseeCount: 20,
  },
  {
    id: 'fac-03',
    name: 'Farhana Sultana',
    role: 'Senior Teacher, Bangla & Literature',
    department: 'Humanities',
    email: 'farhana.sultana@gemrus.edu.bd',
    phone: '+880 1913-500600',
    room: 'Room H-104',
    subjects: ['Bangla First Paper', 'Bangla Second Paper', 'Bangladesh & Global Studies'],
    weeklyPeriods: 18,
    maxWeeklyPeriods: 22,
    adviseeCount: 15,
  },
  {
    id: 'fac-04',
    name: 'Nazmul Huda',
    role: 'English Faculty & Debate Coordinator',
    department: 'Humanities',
    email: 'nazmul.huda@gemrus.edu.bd',
    phone: '+880 1550-700800',
    room: 'Room H-205',
    subjects: ['English First Paper', 'English Second Paper', 'Public Speaking'],
    weeklyPeriods: 19,
    maxWeeklyPeriods: 22,
    adviseeCount: 16,
  },
  {
    id: 'fac-05',
    name: 'Dr. Taslima Nasrin',
    role: 'Chemistry Faculty & Lab Director',
    department: 'STEM',
    email: 'taslima.nasrin@gemrus.edu.bd',
    phone: '+880 1715-900100',
    room: 'Lab Chem-01',
    subjects: ['Chemistry First & Second Paper', 'General Science'],
    weeklyPeriods: 21,
    maxWeeklyPeriods: 24,
    adviseeCount: 18,
  },
];

export const INITIAL_TIMETABLE: TimetableSession[] = [
  {
    id: 'tt-1',
    period: 'Period 1',
    day: 'Sunday',
    time: '08:30 – 09:15',
    subject: 'Higher Mathematics',
    teacher: 'Dr. Anisur Rahman',
    room: 'Room B-201',
    department: 'STEM',
  },
  {
    id: 'tt-2',
    period: 'Period 2',
    day: 'Sunday',
    time: '09:20 – 10:05',
    subject: 'Physics First Paper',
    teacher: 'Prof. Kamrul Islam',
    room: 'Lab S-102',
    department: 'STEM',
  },
  {
    id: 'tt-3',
    period: 'Period 3',
    day: 'Sunday',
    time: '10:25 – 11:10',
    subject: 'Bangla First Paper',
    teacher: 'Farhana Sultana',
    room: 'Room H-104',
    department: 'Humanities',
  },
  {
    id: 'tt-4',
    period: 'Period 4',
    day: 'Sunday',
    time: '11:15 – 12:00',
    subject: 'English First Paper',
    teacher: 'Nazmul Huda',
    room: 'Room H-205',
    department: 'Humanities',
  },
];

export const CAMPUS_NOTICES: NoticeItem[] = [
  {
    id: 'not-1',
    title: 'Annual Sports Competition 2026 Registration',
    summary: 'House captains should submit athletics participant rosters to the physical education department by Thursday.',
    audience: 'All',
    status: 'Live',
    postedBy: 'Sports Directorate',
    timestamp: 'Today · 09:00 AM',
    location: 'GemRus Stadium',
  },
  {
    id: 'not-2',
    title: 'HSC Pre-Test Examination Schedule Notice',
    summary: 'Detailed seating arrangement and admit card distribution schedule published for Grade 12 students.',
    audience: 'Grades 9-12',
    status: 'Urgent',
    postedBy: 'Controller of Examinations',
    timestamp: 'Today · 08:15 AM',
    location: 'Academic Building B',
  },
];

export const ATTENDANCE_TRENDS: Record<Timeframe, AttendanceMetric[]> = {
  Weekly: [
    { label: 'Sun', attendance: 97.2, engagement: 91.5 },
    { label: 'Mon', attendance: 96.8, engagement: 90.2 },
    { label: 'Tue', attendance: 95.4, engagement: 88.9 },
    { label: 'Wed', attendance: 97.5, engagement: 92.4 },
    { label: 'Thu', attendance: 94.8, engagement: 87.6 },
  ],
  Monthly: [
    { label: 'Wk 1', attendance: 96.2, engagement: 89.5 },
    { label: 'Wk 2', attendance: 97.1, engagement: 91.2 },
    { label: 'Wk 3', attendance: 96.5, engagement: 90.4 },
    { label: 'Wk 4', attendance: 95.9, engagement: 89.1 },
  ],
  Term: [
    { label: 'Jan', attendance: 97.8, engagement: 92.1 },
    { label: 'Feb', attendance: 96.5, engagement: 90.4 },
    { label: 'Mar', attendance: 95.2, engagement: 89.0 },
    { label: 'Apr', attendance: 96.8, engagement: 91.5 },
  ],
};

export const DEPARTMENT_METRICS: DepartmentMetric[] = [
  { department: 'STEM', enrolledSeats: 580, averageMastery: 92, color: '#00f0ff' },
  { department: 'Humanities', enrolledSeats: 460, averageMastery: 89, color: '#8b5cf6' },
  { department: 'Commerce', enrolledSeats: 320, averageMastery: 90, color: '#10b981' },
  { department: 'Arts', enrolledSeats: 180, averageMastery: 94, color: '#f59e0b' },
];

export const INITIAL_COURSES: Course[] = [
  { id: 'crs-1', code: 'MTH-101', title: 'Higher Mathematics XI-XII', credits: 4, department: 'STEM', instructor: 'Dr. Anisur Rahman', enrolledCount: 78 },
  { id: 'crs-2', code: 'PHY-102', title: 'Physics Advanced Mechanics', credits: 4, department: 'STEM', instructor: 'Prof. Kamrul Islam', enrolledCount: 72 },
  { id: 'crs-3', code: 'BNG-201', title: 'Bangla Sahitya & Grammar', credits: 3, department: 'Humanities', instructor: 'Farhana Sultana', enrolledCount: 110 },
  { id: 'crs-4', code: 'ENG-202', title: 'Advanced English Composition', credits: 3, department: 'Humanities', instructor: 'Nazmul Huda', enrolledCount: 105 },
];

export const INITIAL_EXAMS: Exam[] = [
  { id: 'exm-1', name: 'Term Final Examination 2026', date: '2026-12-20', subject: 'Higher Mathematics', maxScore: 100, room: 'Exam Hall 1', status: 'Scheduled' },
  { id: 'exm-2', name: 'Physics Practical Assessment', date: '2026-12-15', subject: 'Physics First Paper', maxScore: 50, room: 'Lab S-102', status: 'Grading' },
];

export const INITIAL_FEE_STRUCTURES: FeeStructure[] = [
  { id: 'fs-1', classGrade: 'Grade 10', sessionYear: '2026-2027', feeHead: 'Monthly Tuition Fee', category: 'Tuition', amountBDT: 4500, frequency: 'Monthly', dueDay: 10, active: true },
  { id: 'fs-2', classGrade: 'Grade 10', sessionYear: '2026-2027', feeHead: 'Laboratory Maintenance Fee', category: 'Lab', amountBDT: 1200, frequency: 'Term', dueDay: 15, active: true },
  { id: 'fs-3', classGrade: 'Grade 10', sessionYear: '2026-2027', feeHead: 'Library & Digital Resource', category: 'Library', amountBDT: 800, frequency: 'Annual', dueDay: 10, active: true },
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2026-001',
    studentId: 'std-01',
    studentName: 'Tanvir Ahmed',
    classGrade: 'Grade 10',
    sessionYear: '2026-2027',
    billingMonth: 'December 2026',
    category: 'Tuition & Lab Fee',
    amount: 5200,
    baseAmount: 5700,
    discountAmount: 0,
    scholarshipAmount: 500,
    waiverAmount: 0,
    lateFeeAmount: 0,
    netPayable: 5200,
    paidAmount: 5200,
    dueAmount: 0,
    dueDate: '2026-12-10',
    status: 'Paid',
    lineItems: [
      { head: 'Monthly Tuition Fee', amount: 4500 },
      { head: 'Laboratory Maintenance Fee', amount: 1200 },
      { head: 'Merit Scholarship Waiver', amount: -500 },
    ],
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2026-002',
    studentId: 'std-02',
    studentName: 'Sumaiya Akter',
    classGrade: 'Grade 10',
    sessionYear: '2026-2027',
    billingMonth: 'December 2026',
    category: 'Tuition & Lab Fee',
    amount: 5000,
    baseAmount: 5700,
    discountAmount: 0,
    scholarshipAmount: 700,
    waiverAmount: 0,
    lateFeeAmount: 0,
    netPayable: 5000,
    paidAmount: 0,
    dueAmount: 5000,
    dueDate: '2026-12-20',
    status: 'Pending',
    lineItems: [
      { head: 'Monthly Tuition Fee', amount: 4500 },
      { head: 'Laboratory Maintenance Fee', amount: 1200 },
      { head: 'Board Scholar Waiver', amount: -700 },
    ],
  },
];

export const INITIAL_FEE_PAYMENTS: FeePayment[] = [
  {
    id: 'pay-1',
    receiptNumber: 'RCP-2026-9001',
    invoiceId: 'inv-1',
    studentId: 'std-01',
    studentName: 'Tanvir Ahmed',
    amountBDT: 5200,
    method: 'bKash',
    providerStatus: 'Verified',
    referenceNo: 'BKASH98237465',
    payerAccountMasked: '01712****78',
    paidAt: '2026-12-05 10:30 AM',
    recordedBy: 'Accounts Clerk (Nazrul)',
    notes: 'Verified via bKash merchant gateway API callback.',
    reconciled: true,
  },
];

export const INITIAL_STAFF_MEMBERS: StaffMember[] = [
  { id: 'stf-1', name: 'Dr. Anisur Rahman', role: 'Senior Professor', department: 'STEM', salaryTier: 'Tier L4', monthlySalary: 65000, contractType: 'Full-Time' },
  { id: 'stf-2', name: 'Farhana Sultana', role: 'Senior Teacher', department: 'Humanities', salaryTier: 'Tier L3', monthlySalary: 52000, contractType: 'Full-Time' },
  { id: 'stf-3', name: 'Monir Hossain', role: 'Accounts Officer', department: 'Administration', salaryTier: 'Tier M2', monthlySalary: 38000, contractType: 'Full-Time' },
];

export const INITIAL_SUBSTITUTES: SubstituteTeacher[] = [
  {
    id: 'sub-1',
    name: 'Rafiq Uddin',
    phone: '+880 1713-998877',
    email: 'rafiq.sub@gemrus.edu.bd',
    subjects: ['Mathematics', 'Physics'],
    dailyRate: 1500,
    credentials: 'M.Sc. in Applied Math · Dhaka University',
    status: 'Available',
    coveringFor: 'On Standby',
    assignedRoom: 'Unassigned',
  },
];

export const INITIAL_ADMISSIONS: AdmissionApplication[] = [
  {
    id: 'adm-1',
    applicationCode: 'GEM-APP-2026-01',
    applicantName: 'Fahim Faisal',
    gradeApplied: 9,
    onlineOrInPerson: 'Online',
    version: 'English',
    sectionApplied: 'Section A',
    guardianName: 'Monirul Faisal',
    phone: '+880 1711-554433',
    email: 'monirul@gmail.com',
    address: 'House 42, Road 11, Banani, Dhaka',
    district: 'Dhaka',
    previousSchool: 'Scholastica Junior Campus',
    appliedDate: '2026-12-08',
    admissionFeeAmount: 1500,
    admissionFeePaid: true,
    paymentReference: 'NAGAD837264',
    receiptNumber: 'RCP-ADM-01',
    reviewNotes: 'Entrance test cleared with 88% score.',
    reviewedBy: 'Principal Office',
    status: 'Approved',
  },
  {
    id: 'adm-2',
    applicationCode: 'GEM-APP-2026-02',
    applicantName: 'Sadia Afrin',
    gradeApplied: 6,
    onlineOrInPerson: 'In-Person',
    version: 'Bangla',
    sectionApplied: 'Section B',
    guardianName: 'Golam Mostafa',
    phone: '+880 1812-992211',
    email: 'mostafa.g@yahoo.com',
    address: 'Station Road, Joydebpur, Gazipur',
    district: 'Gazipur',
    previousSchool: 'Gazipur Govt Girls High School',
    appliedDate: '2026-12-10',
    admissionFeeAmount: 1500,
    admissionFeePaid: false,
    paymentReference: '',
    receiptNumber: '',
    reviewNotes: 'Pending document verification.',
    reviewedBy: 'Admissions Desk',
    status: 'Under Review',
  },
];

export const INITIAL_BOOKS: Book[] = [
  { id: 'bk-1', title: 'Uchhatar Gonit (Higher Math XI-XII)', author: 'NCTB Curriculum Board', isbn: '978-984-33-0012-1', category: 'Mathematics', status: 'Available' },
  { id: 'bk-2', title: 'Podartho Biggan (Physics 1st Paper)', author: 'Dr. Shahjahan Tapan', isbn: '978-984-40-5521-4', category: 'Physics', status: 'Checked Out' },
];

export const INITIAL_BUS_ROUTES: BusRoute[] = [
  { id: 'bus-1', routeName: 'Uttara – Banani Express', driver: 'Belayet Hossain', capacity: 45, assignedStudents: 38, departureTime: '07:15 AM', status: 'On Route' },
  { id: 'bus-2', routeName: 'Dhanmondi – Motijheel Loop', driver: 'Siraj Miah', capacity: 40, assignedStudents: 32, departureTime: '07:30 AM', status: 'Boarding' },
];

export const INITIAL_DORM_ROOMS: DormRoom[] = [
  { id: 'drm-1', roomNumber: 'Padma Block 102', building: 'Boys Residential Hall', capacity: 4, assignedStudents: 4, warden: 'Prof. Kamrul Islam' },
  { id: 'drm-2', roomNumber: 'Meghna Block 204', building: 'Girls Residential Hall', capacity: 4, assignedStudents: 3, warden: 'Farhana Sultana' },
];

export const INITIAL_MEAL_MENUS: MealMenu[] = [
  { id: 'mel-1', day: 'Sunday', meal: 'Breakfast', mainDish: 'Khichuri & Egg Curry', sideItems: 'Tea / Mineral Water', allergens: 'Eggs, Lentils' },
  { id: 'mel-2', day: 'Sunday', meal: 'Lunch', mainDish: 'Steamed Rice & Rui Fish Curry', sideItems: 'Dal, Salad, Yogurt', allergens: 'Fish, Dairy' },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'invt-1', itemName: 'Core i5 Computer Lab Workstations', category: 'Technology', quantity: 35, location: 'ICT Lab 2', condition: 'New' },
  { id: 'invt-2', itemName: 'Physics Optical Benches & Lasers', category: 'Lab Equipment', quantity: 18, location: 'Lab S-102', condition: 'Good' },
];

export const INITIAL_MEDICAL_RECORDS: MedicalRecord[] = [
  { id: 'med-1', studentName: 'Tanvir Ahmed', condition: 'Asthma Inhaler Required', severity: 'Medium', emergencyContact: '+880 1712-345678', notes: 'Inhaler stored in campus medical center office.' },
];

export const INITIAL_CLUBS: Club[] = [
  { id: 'clb-1', name: 'GemRus Science & Robotics Club', advisor: 'Dr. Anisur Rahman', meetingDay: 'Thursday · 03:00 PM', memberCount: 42, location: 'Lab B-201' },
  { id: 'clb-2', name: 'Bangla & English Debate Society', advisor: 'Nazmul Huda', meetingDay: 'Wednesday · 03:30 PM', memberCount: 36, location: 'Auditorium Hall' },
];

export const INITIAL_INCIDENTS: IncidentRecord[] = [
  { id: 'inc-1', date: '2026-12-11', studentName: 'Mushfiqur Rahman', type: 'Positive', reportedBy: 'Nazmul Huda', description: 'Won 1st prize in inter-school parliamentary debate.' },
];

export const INITIAL_EVENTS: SchoolEvent[] = [
  { id: 'evt-1', title: 'Annual Cultural Fest & Victory Day Celebration', date: '2026-12-16', location: 'GemRus Main Auditorium', type: 'Academic', description: 'Commemorating Victory Day with patriotic songs, drama, and debate finals.' },
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  { id: 'ann-1', title: 'Campus Wi-Fi Upgrade Notice', message: 'High-speed fiber connectivity upgraded across all academic buildings and dormitories.', audience: 'All', priority: 'Normal', postedAt: 'Today · 10:00 AM' },
];

export const INITIAL_PARENTS: ParentProfile[] = [
  { id: 'par-1', parentName: 'Rafiqul Ahmed', relation: 'Father', phone: '+880 1712-345678', email: 'rafiqul.ahmed@gemrusfamilies.edu.bd', studentNames: ['Tanvir Ahmed'], preferredChannel: 'SMS' },
  { id: 'par-2', parentName: 'Abdul Jabbar', relation: 'Father', phone: '+880 1819-876543', email: 'jabbar.fam@gmail.com', studentNames: ['Sumaiya Akter'], preferredChannel: 'Phone' },
];

export const INITIAL_SUBJECT_ASSIGNMENTS: SubjectAssignment[] = [
  { id: 'asg-1', teacherName: 'Dr. Anisur Rahman', subject: 'Higher Mathematics', gradeLevel: 'Grade 10', room: 'Room B-201', department: 'STEM' },
  { id: 'asg-2', teacherName: 'Farhana Sultana', subject: 'Bangla First Paper', gradeLevel: 'Grade 10', room: 'Room H-104', department: 'Humanities' },
];

export const INITIAL_HOMEWORK: HomeworkTask[] = [
  { id: 'hw-1', title: 'Matrix & Determinants Problem Set 4', subject: 'Higher Mathematics', gradeLevel: 'Grade 10', dueDate: '2026-12-18', assignedBy: 'Dr. Anisur Rahman', status: 'Open', description: 'Solve problems 1 through 15 on page 142.' },
];

export const INITIAL_REPORT_CARDS: ReportCard[] = [
  { id: 'rep-1', studentName: 'Tanvir Ahmed', term: 'First Term 2026', gpa: 4.85, averageScore: 91, rank: 'Top 3%', status: 'Published', remarks: 'Outstanding diligence and consistent academic excellence.' },
  { id: 'rep-2', studentName: 'Sumaiya Akter', term: 'First Term 2026', gpa: 5.00, averageScore: 96, rank: 'Top 1%', status: 'Published', remarks: 'Flawless academic performance across all STEM subjects.' },
];

export const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  { id: 'lv-1', staffName: 'Farhana Sultana', role: 'Senior Teacher', leaveType: 'Personal', startDate: '2026-12-22', endDate: '2026-12-23', reason: 'Family medical checkup.', status: 'Approved' },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  { id: 'adt-1', actionType: 'PAYMENT', module: 'Fees & Payments', targetId: 'pay-1', summary: 'Recorded bKash payment of ৳5,200 for Tanvir Ahmed (INV-2026-001)', actorName: 'Nazrul Islam (Accounts)', actorRole: 'clerk', actorEmail: 'accounts@gemrus.edu.bd', timestamp: '2026-12-05 10:30 AM', metadata: { method: 'bKash', referenceNo: 'BKASH98237465' } },
  { id: 'adt-2', actionType: 'ADMISSION_APPROVE', module: 'Admissions', targetId: 'adm-1', summary: 'Approved admission application for Fahim Faisal (Grade 9)', actorName: 'Dr. Mahbubur Rahman', actorRole: 'principal', actorEmail: 'principal@gemrus.edu.bd', timestamp: '2026-12-08 02:15 PM' },
];
