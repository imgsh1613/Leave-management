import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './routes/PrivateRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Employee Pages
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import ApplyLeave from './pages/employee/ApplyLeave';
import LeaveHistory from './pages/employee/LeaveHistory';
import LeaveBalance from './pages/employee/LeaveBalance';
import ProfilePage from './pages/employee/ProfilePage';

// Manager Pages
import ManagerDashboard from './pages/manager/ManagerDashboard';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import EmployeeManagement from './pages/admin/EmployeeManagement';
import DepartmentManagement from './pages/admin/DepartmentManagement';
import HolidayManagement from './pages/admin/HolidayManagement';
import LeaveTypesManagement from './pages/admin/LeaveTypesManagement';
import AdminReports from './pages/admin/AdminReports';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Dashboard Routes */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <DashboardLayout />
              </PrivateRoute>
            }
          >
            {/* Employee Routes */}
            <Route path="employee/dashboard" element={<EmployeeDashboard />} />
            <Route path="employee/apply-leave" element={<ApplyLeave />} />
            <Route path="employee/leaves" element={<LeaveHistory />} />
            <Route path="employee/balance" element={<LeaveBalance />} />
            <Route path="employee/profile" element={<ProfilePage />} />

            {/* Manager Routes */}
            <Route path="manager/dashboard" element={<ManagerDashboard />} />
            <Route path="manager/leaves" element={<ManagerDashboard />} />

            {/* Admin Routes */}
            <Route path="admin/dashboard" element={<AdminDashboard />} />
            <Route path="admin/employees" element={<EmployeeManagement />} />
            <Route path="admin/departments" element={<DepartmentManagement />} />
            <Route path="admin/holidays" element={<HolidayManagement />} />
            <Route path="admin/leave-types" element={<LeaveTypesManagement />} />
            <Route path="admin/reports" element={<AdminReports />} />

            {/* Default redirect */}
            <Route index element={<Navigate to="/employee/dashboard" replace />} />
            <Route path="dashboard" element={<Navigate to="/employee/dashboard" replace />} />
          </Route>

          {/* 404 fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
