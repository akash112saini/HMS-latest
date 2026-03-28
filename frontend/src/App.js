import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { StudentLayout } from './components/StudentLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Rooms from './pages/Rooms';
import Fees from './pages/Fees';
import Attendance from './pages/Attendance';
import MessMenu from './pages/MessMenu';
import Leaves from './pages/Leaves';
import Buildings from './pages/Buildings';
import PaymentDashboard from './pages/PaymentDashboard';
import ChangePassword from './pages/ChangePassword';
import Staff from './pages/Staff';
import Roles from './pages/Roles';
import Terms from './pages/Terms';
// Student Pages
import StudentProfile from './pages/student/StudentProfile';
import StudentMessMenu from './pages/student/StudentMessMenu';
import StudentAttendance from './pages/student/StudentAttendance';
import StudentLeaves from './pages/student/StudentLeaves';
import StudentPayments from './pages/student/StudentPayments';
import StudentTerms from './pages/student/StudentTerms';
import './App.css';

// Protected Route Component for Admin
const AdminRoute = ({ children }) => {
  const { user, loading, needsPasswordChange } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Force password change redirect
  if (needsPasswordChange()) {
    return <Navigate to="/change-password" replace />;
  }

  // Redirect students to their dashboard
  if (user.role === 'student') {
    return <Navigate to="/student/profile" replace />;
  }

  return <Layout>{children}</Layout>;
};

// Protected Route for Students
const StudentRoute = ({ children }) => {
  const { user, loading, needsPasswordChange } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Force password change redirect
  if (needsPasswordChange()) {
    return <Navigate to="/change-password" replace />;
  }

  // Redirect admins to their dashboard
  if (user.role === 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <StudentLayout>{children}</StudentLayout>;
};

// Change Password Route (accessible by all authenticated users)
const ChangePasswordRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route (redirect if logged in)
const PublicRoute = ({ children }) => {
  const { user, loading, needsPasswordChange } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (user) {
    // Check for force password change
    if (needsPasswordChange()) {
      return <Navigate to="/change-password" replace />;
    }
    
    // Redirect based on role
    if (user.role === 'student') {
      return <Navigate to="/student/profile" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Root redirect based on role
const RootRedirect = () => {
  const { user, loading, needsPasswordChange } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (needsPasswordChange()) {
    return <Navigate to="/change-password" replace />;
  }

  if (user.role === 'student') {
    return <Navigate to="/student/profile" replace />;
  }

  return <Navigate to="/dashboard" replace />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      {/* Change Password (accessible by all authenticated users) */}
      <Route
        path="/change-password"
        element={
          <ChangePasswordRoute>
            <ChangePassword />
          </ChangePasswordRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/dashboard"
        element={
          <AdminRoute>
            <Dashboard />
          </AdminRoute>
        }
      />
      <Route
        path="/students"
        element={
          <AdminRoute>
            <Students />
          </AdminRoute>
        }
      />
      <Route
        path="/rooms"
        element={
          <AdminRoute>
            <Rooms />
          </AdminRoute>
        }
      />
      <Route
        path="/attendance"
        element={
          <AdminRoute>
            <Attendance />
          </AdminRoute>
        }
      />
      <Route
        path="/mess-menu"
        element={
          <AdminRoute>
            <MessMenu />
          </AdminRoute>
        }
      />
      <Route
        path="/leaves"
        element={
          <AdminRoute>
            <Leaves />
          </AdminRoute>
        }
      />
      <Route
        path="/buildings"
        element={
          <AdminRoute>
            <Buildings />
          </AdminRoute>
        }
      />
      <Route
        path="/staff"
        element={
          <AdminRoute>
            <Staff />
          </AdminRoute>
        }
      />
      <Route
        path="/roles"
        element={
          <AdminRoute>
            <Roles />
          </AdminRoute>
        }
      />
      <Route
        path="/terms"
        element={
          <AdminRoute>
            <Terms />
          </AdminRoute>
        }
      />

      {/* Student Routes */}
      <Route
        path="/student/profile"
        element={
          <StudentRoute>
            <StudentProfile />
          </StudentRoute>
        }
      />
      <Route
        path="/student/mess-menu"
        element={
          <StudentRoute>
            <StudentMessMenu />
          </StudentRoute>
        }
      />
      <Route
        path="/student/attendance"
        element={
          <StudentRoute>
            <StudentAttendance />
          </StudentRoute>
        }
      />
      <Route
        path="/student/leaves"
        element={
          <StudentRoute>
            <StudentLeaves />
          </StudentRoute>
        }
      />
      <Route
        path="/student/terms"
        element={
          <StudentRoute>
            <StudentTerms />
          </StudentRoute>
        }
      />

      {/* Root redirect */}
      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster 
          position="top-right" 
          richColors 
          closeButton
          toastOptions={{
            style: {
              fontFamily: 'var(--font-body)',
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
