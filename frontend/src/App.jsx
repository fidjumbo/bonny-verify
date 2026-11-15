import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import JobsPage from "./pages/JobsPage.jsx";
import JobDetailPage from "./pages/JobDetailPage.jsx";
import MyApplicationsPage from "./pages/MyApplicationsPage.jsx";
import OpportunitiesPage from "./pages/OpportunitiesPage.jsx";
import CreateOpportunityPage from "./pages/CreateOpportunityPage.jsx";
import OpportunityDetailPage from "./pages/OpportunityDetailPage.jsx";
import BooksPage from "./pages/BooksPage.jsx";
import CreateBookPage from "./pages/CreateBookPage.jsx";
import BookDetailPage from "./pages/BookDetailPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import NotificationsPage from "./pages/NotificationsPage.jsx";
import ComplaintsPage from "./pages/ComplaintsPage.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import VerifyEmailPage from "./pages/VerifyEmailPage.jsx";
import EditProfilePage from "./pages/EditProfilePage.jsx";
import ChairmanRoute from "./components/ChairmanRoute.jsx";
import JobOfficeManagersPage from "./pages/JobOfficeManagersPage.jsx";
import JobOfficeDashboard from "./pages/JobOfficeDashboard.jsx";
import JobApplicationPage from "./pages/JobApplicationPage.jsx";
import NormalUserRoute from "./components/NormalUserRoute.jsx";
import JobOfficeRoute from "./components/JobOfficeRoute.jsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx";
import ResetPasswordPage from "./pages/ResetPasswordPage.jsx";
import SupportPage from "./pages/SupportPage.jsx";
import AdminSupportPage from "./pages/AdminSupportPage.jsx";
import AdminUsersPage from "./pages/AdminUsersPage.jsx";
import AdminChairmanPage from "./pages/AdminChairmanPage.jsx";
import PlatformAdminRoute from "./components/PlatformAdminRoute.jsx";
import MyBooksPage from "./pages/MyBooksPage.jsx";
import AdminBookReviewPage from "./pages/AdminBookReviewPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route element={<NormalUserRoute />}>
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/jobs/:id" element={<JobDetailPage />} />
            <Route
              path="/jobs/my-applications"
              element={<MyApplicationsPage />}
            />
          </Route>
          <Route
            path="/jobs/job-office/apply"
            element={<JobApplicationPage />}
          />
          <Route path="/opportunities" element={<OpportunitiesPage />} />
          <Route
            path="/opportunities/create"
            element={<CreateOpportunityPage />}
          />
          <Route
            path="/opportunities/:id"
            element={<OpportunityDetailPage />}
          />
          <Route path="/books" element={<BooksPage />} />
          <Route path="/books/create" element={<CreateBookPage />} />
          <Route path="/books/mine" element={<MyBooksPage />} />
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/:id" element={<ProfilePage />} />
          <Route path="/profile/edit" element={<EditProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/complaints" element={<ComplaintsPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route element={<PlatformAdminRoute />}>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/support" element={<AdminSupportPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/chairman" element={<AdminChairmanPage />} />
            <Route
              path="/admin/books/review"
              element={<AdminBookReviewPage />}
            />
          </Route>
          <Route element={<JobOfficeRoute />}>
            <Route path="/job-office" element={<JobOfficeDashboard />} />

            <Route element={<ChairmanRoute />}>
              <Route
                path="/job-office/managers"
                element={<JobOfficeManagersPage />}
              />
            </Route>
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
