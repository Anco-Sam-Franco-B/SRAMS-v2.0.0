import { Routes, Route, Navigate } from "react-router";
import AuthGuard from "./guards/AuthGuard";
import RoleGuard from "./guards/RoleGuard";
import GuestGuard from "./guards/GuestGuard";
import AppLayout from "./components/layout/AppLayout";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import VerifyEmailPage from "./pages/auth/VerifyEmailPage";
import Verify2FAPage from "./pages/auth/Verify2FAPage";
import StudentPinLogin from "./pages/auth/StudentPinLogin";
import NotFoundPage from "./pages/NotFoundPage";
import VisitorPendingPage from "./pages/VisitorPendingPage";

import StudentsPage from "./pages/shared/StudentsPage";
import TeachersPage from "./pages/shared/TeachersPage";

import DashboardPage from "./pages/admin/DashboardPage";
import UsersPage from "./pages/admin/UsersPage";
import TradesPage from "./pages/admin/TradesPage";
import ClassesPage from "./pages/admin/ClassesPage";
import ClassroomsPage from "./pages/admin/ClassroomsPage";
import AcademicYearsPage from "./pages/admin/AcademicYearsPage";
import TermsPage from "./pages/admin/TermsPage";
import SubjectsPage from "./pages/admin/SubjectsPage";
import AssessmentsPage from "./pages/admin/AssessmentsPage";
import MarksPage from "./pages/admin/MarksPage";
import AttendancePage from "./pages/admin/AttendancePage";
import ReportCardsPage from "./pages/admin/ReportCardsPage";
import PromotionsPage from "./pages/admin/PromotionsPage";
import GradingSystemPage from "./pages/admin/GradingSystemPage";
import TimetablePage from "./pages/admin/TimetablePage";
import AnalyticsPage from "./pages/admin/AnalyticsPage";
import TeacherPerformancePage from "./pages/admin/TeacherPerformancePage";
import BackupsPage from "./pages/admin/BackupsPage";
import SettingsPage from "./pages/admin/SettingsPage";

import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import TeacherProfilePage from "./pages/teacher/TeacherProfilePage";
import MyAssignmentsPage from "./pages/teacher/MyAssignmentsPage";
import TeacherTimetablePage from "./pages/teacher/TeacherTimetablePage";
import TeacherMarksPage from "./pages/teacher/TeacherMarksPage";
import TeacherAssessmentsPage from "./pages/teacher/TeacherAssessmentsPage";

import StudentDashboardPage from "./pages/student/StudentDashboard";
import MyMarksPage from "./pages/student/MyMarksPage";
import MyAttendancePage from "./pages/student/MyAttendancePage";
import MyReportCardPage from "./pages/student/MyReportCardPage";
import MyTimetablePage from "./pages/student/MyTimetablePage";
import StudentProfilePage from "./pages/student/StudentProfilePage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestGuard><LoginPage /></GuestGuard>} />
      <Route path="/register" element={<GuestGuard><RegisterPage /></GuestGuard>} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/verify-2fa" element={<Verify2FAPage />} />
      <Route path="/student-login" element={<GuestGuard><StudentPinLogin /></GuestGuard>} />
      <Route path="/pending" element={<AuthGuard><VisitorPendingPage /></AuthGuard>} />

      <Route path="/admin" element={<AuthGuard><RoleGuard allowedRoles={["Admin"]}><AppLayout /></RoleGuard></AuthGuard>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="teachers" element={<TeachersPage />} />
        <Route path="classes" element={<ClassesPage />} />
        <Route path="subjects" element={<SubjectsPage />} />
        <Route path="trades" element={<TradesPage />} />
        <Route path="academic-years" element={<AcademicYearsPage />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="assessments" element={<AssessmentsPage />} />
        <Route path="marks" element={<MarksPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="report-cards" element={<ReportCardsPage />} />
        <Route path="promotions" element={<PromotionsPage />} />
        <Route path="grading" element={<GradingSystemPage />} />
        <Route path="timetable" element={<TimetablePage />} />
        <Route path="classrooms" element={<ClassroomsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="teacher-performance" element={<TeacherPerformancePage />} />
        <Route path="backups" element={<BackupsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="/teacher" element={<AuthGuard><RoleGuard allowedRoles={["Teacher", "Class Teacher"]}><AppLayout /></RoleGuard></AuthGuard>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<TeacherDashboard />} />
        <Route path="profile" element={<TeacherProfilePage />} />
        <Route path="assignments" element={<MyAssignmentsPage />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="assessments" element={<TeacherAssessmentsPage />} />
        <Route path="marks" element={<TeacherMarksPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="report-cards" element={<ReportCardsPage />} />
        <Route path="timetable" element={<TeacherTimetablePage />} />
      </Route>

      <Route path="/student" element={<AuthGuard><RoleGuard allowedRoles={["Student"]}><AppLayout /></RoleGuard></AuthGuard>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboardPage />} />
        <Route path="marks" element={<MyMarksPage />} />
        <Route path="attendance" element={<MyAttendancePage />} />
        <Route path="report-card" element={<MyReportCardPage />} />
        <Route path="timetable" element={<MyTimetablePage />} />
        <Route path="profile" element={<StudentProfilePage />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
