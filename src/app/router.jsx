import { createBrowserRouter } from 'react-router-dom'
import App from './App'
import NotFoundPage from '../pages/NotFoundPage'
import HomePage from '../pages/HomePage'
import LoginPage from '../features/auth/pages/LoginPage'
import RegisterPage from '../features/auth/pages/RegisterPage'
import ForgotPasswordPage from '../features/auth/pages/ForgotPasswordPage'
import ResetPasswordPage from '../features/auth/pages/ResetPasswordPage'
import ProtectedRoute from '../features/auth/components/ProtectedRoute'
import StudentLayout from '../components/layout/StudentLayout'
import StudentDashboardPage from '../features/student/dashboard/pages/StudentDashboardPage'
import StudentProfilePage from '../features/student/profile/pages/StudentProfilePage'
import SkillsPage from '../features/student/skills/pages/SkillsPage'
import ProjectsPage from '../features/student/projects-evidence/pages/ProjectsPage'
import { InternshipListPage, InternshipDetailsPage, SkillGapMatcherPage } from '../features/student/opportunities/pages/OpportunitiesPages'
import LandingPage from '../pages/LandingPage'
import { LearningRoadmapPage, ApplicationsTrackerPage, SavedInternshipsPage, SettingsPage } from '../features/student/opportunities/pages/WorkspacePages'
import RecruiterLayout from '../components/layout/RecruiterLayout'
import RecruiterDashboardPage from '../features/recruiter/pages/RecruiterDashboardPage'
import CandidatePipelinePage from '../features/recruiter/pages/CandidatePipelinePage'
import ManageInternshipsPage from '../features/recruiter/pages/ManageInternshipsPage'
import CompanyAdminPage from '../features/company/pages/CompanyAdminPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    errorElement: <NotFoundPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'welcome', element: <LandingPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <StudentLayout />,
            children: [
              { path: 'dashboard', element: <StudentDashboardPage /> },
              { path: 'student/profile', element: <StudentProfilePage /> },
              { path: 'student/skills', element: <SkillsPage /> },
              { path: 'student/projects', element: <ProjectsPage /> },
              { path: 'student/internships', element: <InternshipListPage /> },
              { path: 'student/internships/:id', element: <InternshipDetailsPage /> },
              { path: 'student/skill-gap-matcher', element: <SkillGapMatcherPage /> },
              { path: 'student/learning-roadmap', element: <LearningRoadmapPage /> },
              { path: 'student/applications-tracker', element: <ApplicationsTrackerPage /> },
              { path: 'student/saved-internships', element: <SavedInternshipsPage /> },
              { path: 'student/settings', element: <SettingsPage /> },
            ],
          },
          {
            element: <RecruiterLayout />,
            children: [
              { path: 'recruiter/dashboard', element: <RecruiterDashboardPage /> },
              { path: 'recruiter/candidates', element: <CandidatePipelinePage /> },
              { path: 'recruiter/internships', element: <ManageInternshipsPage /> },
              { path: 'company/dashboard', element: <CompanyAdminPage /> },
            ],
          },
        ],
      },
    ],
  },
])