import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import HostelStudentDashboard from './pages/HostelStudentDashboard';
import DayScholarDashboard from './pages/DayScholarDashboard';
import WardenDashboard from './pages/WardenDashboard';
import AdminDashboard from './pages/AdminDashboard';
import StaffDashboard from './pages/StaffDashboard';
import SecurityDashboard from './pages/SecurityDashboard';
import UserManagement from './pages/UserManagement';
import ComplaintForm from './pages/ComplaintForm';
import ComplaintHistory from './pages/ComplaintHistory';
import GatePassRequest from './pages/GatePassRequest';
import GatePassHistory from './pages/GatePassHistory';
import GatePassApproval from './pages/GatePassApproval';
import QRScanner from './pages/QRScanner';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Settings from './pages/Settings';
import NoticeBoard from './pages/NoticeBoard';
import Departments from './pages/Departments';
import ParentDashboard from './pages/ParentDashboard';
import Register from './pages/Register';
import StudentList from './pages/StudentList';
import SecurityHistory from './pages/SecurityHistory';
import PassApprovalHistory from './pages/PassApprovalHistory';
import CinematicBackground from './components/CinematicBackground';
import AnimatedPage from './components/AnimatedPage';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("React Error Boundary Caught:", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', background: '#ffebee', color: '#c62828', fontFamily: 'monospace' }}>
          <h1>Something went wrong.</h1>
          <details style={{ whiteSpace: 'pre-wrap' }}>
            {this.state.error && this.state.error.toString()}
            <br />
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />; 
  }
  
  return children;
};

function App() {
  const location = useLocation();

  return (
    <ErrorBoundary>
      <div className="min-h-screen font-sans text-slate-100 bg-transparent relative z-10">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<AnimatedPage><Login /></AnimatedPage>} />
            <Route path="/register" element={<AnimatedPage><Register /></AnimatedPage>} />
            <Route path="/forgot-password" element={<AnimatedPage><ForgotPassword /></AnimatedPage>} />
            <Route path="/reset-password/:token" element={<AnimatedPage><ResetPassword /></AnimatedPage>} />
            
            {/* Protected Dashboard Routes Wrapped in Layout */}
            <Route element={<Layout />}>
              <Route path="/hostel-dashboard" element={
                <ProtectedRoute allowedRoles={['hostelstudent']}>
                  <AnimatedPage><HostelStudentDashboard /></AnimatedPage>
                </ProtectedRoute>
              } />
              
              <Route path="/dayscholar-dashboard" element={
                <ProtectedRoute allowedRoles={['dayscholar']}>
                  <AnimatedPage><DayScholarDashboard /></AnimatedPage>
                </ProtectedRoute>
              } />
              
              <Route path="/warden-dashboard" element={
                <ProtectedRoute allowedRoles={['warden']}>
                  <AnimatedPage><WardenDashboard /></AnimatedPage>
                </ProtectedRoute>
              } />
              
              <Route path="/admin-dashboard" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AnimatedPage><AdminDashboard /></AnimatedPage>
                </ProtectedRoute>
              } />
              
              <Route path="/staff-dashboard" element={
                <ProtectedRoute allowedRoles={['staff']}>
                  <AnimatedPage><StaffDashboard /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/tasks" element={
                <ProtectedRoute allowedRoles={['staff']}>
                  <AnimatedPage><StaffDashboard /></AnimatedPage>
                </ProtectedRoute>
              } />
              
              <Route path="/security-dashboard" element={
                <ProtectedRoute allowedRoles={['security']}>
                  <AnimatedPage><SecurityDashboard /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/parent-dashboard" element={
                <ProtectedRoute allowedRoles={['parent']}>
                  <AnimatedPage><ParentDashboard /></AnimatedPage>
                </ProtectedRoute>
              } />

              {/* Feature Routes */}
              <Route path="/complaint" element={
                <ProtectedRoute allowedRoles={['hostelstudent', 'dayscholar']}>
                  <AnimatedPage><ComplaintForm /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/history" element={
                <ProtectedRoute allowedRoles={['hostelstudent', 'dayscholar', 'admin', 'warden']}>
                  <AnimatedPage><ComplaintHistory /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/students" element={
                <ProtectedRoute allowedRoles={['warden', 'admin']}>
                  <AnimatedPage><StudentList /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/all-complaints" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AnimatedPage><ComplaintHistory /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/users" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AnimatedPage><UserManagement /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/settings" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AnimatedPage><Settings /></AnimatedPage>
                </ProtectedRoute>
              } />
              
              <Route path="/notices" element={
                <ProtectedRoute allowedRoles={['admin', 'hostelstudent', 'dayscholar', 'warden', 'staff', 'security', 'parent']}>
                  <AnimatedPage><NoticeBoard /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/departments" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AnimatedPage><Departments /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/gatepass" element={
                <ProtectedRoute allowedRoles={['hostelstudent']}>
                  <AnimatedPage><GatePassRequest /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/gatepass-history" element={
                <ProtectedRoute allowedRoles={['hostelstudent']}>
                  <AnimatedPage><GatePassHistory /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/approvals" element={
                <ProtectedRoute allowedRoles={['warden']}>
                  <AnimatedPage><GatePassApproval /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/approvals-history" element={
                <ProtectedRoute allowedRoles={['warden']}>
                  <AnimatedPage><PassApprovalHistory /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/scan" element={
                <ProtectedRoute allowedRoles={['security']}>
                  <AnimatedPage><QRScanner /></AnimatedPage>
                </ProtectedRoute>
              } />

              <Route path="/security-history" element={
                <ProtectedRoute allowedRoles={['security', 'admin', 'warden']}>
                  <AnimatedPage><SecurityHistory /></AnimatedPage>
                </ProtectedRoute>
              } />
            </Route>
          </Routes>
        </AnimatePresence>
        <CinematicBackground />
      </div>
    </ErrorBoundary>
  );
}

export default App;
