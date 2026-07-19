export const API_BASE_URL = "/api/v1";

export const ROLES = {
  ADMIN: "Admin",
  TEACHER: "Teacher",
  CLASS_TEACHER: "Class Teacher",
  STUDENT: "Student",
  VISITOR: "Visitor",
};

export const ROLE_COLORS = {
  Admin: "bg-purple-100 text-purple-700",
  Teacher: "bg-blue-100 text-blue-700",
  "Class Teacher": "bg-indigo-100 text-indigo-700",
  Student: "bg-emerald-100 text-emerald-700",
  Visitor: "bg-amber-100 text-amber-700",
};

export const ATTENDANCE_STATUS = [
  "PRESENT", "ABSENT", "LATE", "EXCUSED", "UNEXCUSED",
  "EARLY_LEAVE", "HALF_DAY", "SICK", "ON_LEAVE", "SUSPENDED", "NOT_MARKED",
];

export const ATTENDANCE_COLORS = {
  PRESENT: "bg-emerald-100 text-emerald-700",
  ABSENT: "bg-red-100 text-red-700",
  LATE: "bg-amber-100 text-amber-700",
  EXCUSED: "bg-sky-100 text-sky-700",
  UNEXCUSED: "bg-orange-100 text-orange-700",
  EARLY_LEAVE: "bg-yellow-100 text-yellow-700",
  HALF_DAY: "bg-teal-100 text-teal-700",
  SICK: "bg-rose-100 text-rose-700",
  ON_LEAVE: "bg-violet-100 text-violet-700",
  SUSPENDED: "bg-slate-200 text-slate-700",
  NOT_MARKED: "bg-slate-100 text-slate-500",
};

export const MARK_STATUS = {
  draft: { label: "Draft", color: "bg-slate-100 text-slate-600" },
  submitted: { label: "Submitted", color: "bg-blue-100 text-blue-700" },
  verified: { label: "Verified", color: "bg-amber-100 text-amber-700" },
  dos_approved: { label: "DOS Approved", color: "bg-indigo-100 text-indigo-700" },
  head_approved: { label: "Head Approved", color: "bg-purple-100 text-purple-700" },
  locked: { label: "Locked", color: "bg-emerald-100 text-emerald-700" },
};

export const DAYS_OF_WEEK = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
];

export const TEACHER_RATINGS = [
  "Excellent", "Very Good", "Good", "Average", "Poor", "Needs Improvement",
];

export const GRADE_DIVISION = {
  A: "Division 1", "A-": "Division 1",
  "B+": "Division 2", B: "Division 2", "B-": "Division 2",
  "C+": "Division 3", C: "Division 3", "C-": "Division 3",
  "D+": "Division 4", D: "Division 4", "D-": "Division 4",
  E: "Division 4",
};

export const SIDEBAR_NAV = {
  Admin: [
    { label: "Dashboard", href: "/admin/dashboard", icon: "LayoutDashboard" },
    { label: "Students", href: "/admin/students", icon: "Users" },
    { label: "Teachers", href: "/admin/teachers", icon: "GraduationCap" },
    { label: "Classes", href: "/admin/classes", icon: "BookOpen" },
    { label: "Subjects", href: "/admin/subjects", icon: "Library" },
    { label: "Trades", href: "/admin/trades", icon: "Briefcase" },
    { label: "Academic Years", href: "/admin/academic-years", icon: "Calendar" },
    { label: "Terms", href: "/admin/terms", icon: "CalendarDays" },
    { label: "Assessments", href: "/admin/assessments", icon: "ClipboardList" },
    { label: "Marks", href: "/admin/marks", icon: "FileText" },
    { label: "Attendance", href: "/admin/attendance", icon: "CheckSquare" },
    { label: "Report Cards", href: "/admin/report-cards", icon: "Award" },
    { label: "Promotions", href: "/admin/promotions", icon: "TrendingUp" },
    { label: "Grading", href: "/admin/grading", icon: "BarChart3" },
    { label: "Timetable", href: "/admin/timetable", icon: "Clock" },
    { label: "Classrooms", href: "/admin/classrooms", icon: "Building" },
    { label: "Users", href: "/admin/users", icon: "UserCog" },
    { label: "Analytics", href: "/admin/analytics", icon: "PieChart" },
    { label: "Teacher Perf.", href: "/admin/teacher-performance", icon: "Star" },
    { label: "Backups", href: "/admin/backups", icon: "Database" },
    { label: "Settings", href: "/admin/settings", icon: "Settings" },
  ],
  Teacher: [
    { label: "Dashboard", href: "/teacher/dashboard", icon: "LayoutDashboard" },
    { label: "My Profile", href: "/teacher/profile", icon: "User" },
    { label: "My Assignments", href: "/teacher/assignments", icon: "BookMarked" },
    { label: "Students", href: "/teacher/students", icon: "Users" },
    { label: "Assessments", href: "/teacher/assessments", icon: "ClipboardList" },
    { label: "Marks", href: "/teacher/marks", icon: "FileText" },
    { label: "Attendance", href: "/teacher/attendance", icon: "CheckSquare" },
    { label: "Report Cards", href: "/teacher/report-cards", icon: "Award" },
    { label: "Timetable", href: "/teacher/timetable", icon: "Clock" },
  ],
  Student: [
    { label: "Dashboard", href: "/student/dashboard", icon: "LayoutDashboard" },
    { label: "My Marks", href: "/student/marks", icon: "FileText" },
    { label: "My Attendance", href: "/student/attendance", icon: "CheckSquare" },
    { label: "Report Card", href: "/student/report-card", icon: "Award" },
    { label: "Timetable", href: "/student/timetable", icon: "Clock" },
    { label: "My Profile", href: "/student/profile", icon: "User" },
  ],
};
