import express from 'express'
import BackupRouter from './backupRoutes.js'
import authRouter from './router/auth.route.js'
import studentRouter from './router/student.route.js'
import teacherRouter from './router/teacher.route.js'
import classRouter from './router/class.route.js'
import subjectRouter from './router/subject.route.js'
import academicYearRouter from './router/academicYear.route.js'
import termRouter from './router/term.route.js'
import assessmentRouter from './router/assessment.route.js'
import markRouter from './router/mark.route.js'
import attendanceRouter from './router/attendance.route.js'
import reportCardRouter from './router/reportCard.route.js'
import promotionRouter from './router/promotion.route.js'
import gradingSystemRouter from './router/gradingSystem.route.js'
import tradeRouter from './router/trade.route.js'
import userRouter from './router/user.route.js'
import dashboardRouter from './router/dashboard.route.js'
import teacherSubjectRouter from './router/teacherSubject.route.js'
import classroomRouter from './router/classroom.route.js'
import timetableRouter from './router/timetable.route.js'
import fileUploadRouter from './router/fileUpload.route.js'
import analyticsRouter from './router/analytics.route.js'
import teacherPerformanceRouter from './router/teacherPerformance.route.js'
import settingsRouter from './router/settings.route.js'
import notificationRouter from './router/notification.route.js'
import { authenticate } from '../middleware/auth.middleware.js'

const sramsRoutes = express.Router()

// Auth routes
sramsRoutes.use('/auth', authRouter)
// Dashboard routes
sramsRoutes.use('/dashboard', dashboardRouter)
// Entity routes
sramsRoutes.use('/students', studentRouter)
sramsRoutes.use('/teachers', teacherRouter)
sramsRoutes.use('/classes', classRouter)
sramsRoutes.use('/subjects', subjectRouter)
sramsRoutes.use('/academic-years', academicYearRouter)
sramsRoutes.use('/terms', termRouter)
sramsRoutes.use('/assessments', assessmentRouter)
sramsRoutes.use('/marks', markRouter)
sramsRoutes.use('/attendance', attendanceRouter)
sramsRoutes.use('/report-cards', reportCardRouter)
sramsRoutes.use('/promotions', promotionRouter)
sramsRoutes.use('/grading-system', gradingSystemRouter)
sramsRoutes.use('/trades', tradeRouter)
sramsRoutes.use('/users', userRouter)
sramsRoutes.use('/teacher-subjects', teacherSubjectRouter)
sramsRoutes.use('/classrooms', classroomRouter)
sramsRoutes.use('/timetable', timetableRouter)

// Backup routes
sramsRoutes.use('/backups', authenticate, BackupRouter)

// File upload routes
sramsRoutes.use('/upload', fileUploadRouter)
// Analytics routes
sramsRoutes.use('/analytics', analyticsRouter)
sramsRoutes.use('/teacher-performance', teacherPerformanceRouter)

// Settings routes
sramsRoutes.use('/settings', settingsRouter)

// Notification routes
sramsRoutes.use('/notifications', notificationRouter)

export default sramsRoutes
