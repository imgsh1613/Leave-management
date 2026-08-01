import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Calendar, Clock, User, LogOut,
  Users, Settings, Building2, CalendarDays, Shield,
  Briefcase, FileText, CheckSquare
} from 'lucide-react';

function NavItem({ to, icon: Icon, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
    >
      <Icon size={18} />
      {label}
    </NavLink>
  );
}

export default function Sidebar() {
  const { user, logout, isAdmin, isManager } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || 'U';
  const roleDisplay = isAdmin() ? 'Administrator' : isManager() ? 'Manager' : 'Employee';

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Briefcase size={20} color="white" />
        </div>
        <div>
          <div className="sidebar-logo-text">LeaveFlow</div>
          <div className="sidebar-logo-sub">Management System</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">

        {/* Employee Navigation */}
        <div className="nav-section-label">Employee</div>
        <NavItem to="/employee/dashboard" icon={LayoutDashboard} label="Dashboard" end />
        <NavItem to="/employee/apply-leave" icon={Calendar} label="Apply Leave" />
        <NavItem to="/employee/leaves" icon={Clock} label="My Leaves" />
        <NavItem to="/employee/balance" icon={FileText} label="Leave Balance" />
        <NavItem to="/employee/profile" icon={User} label="My Profile" />

        {/* Manager Navigation */}
        {isManager() && (
          <>
            <div className="nav-section-label">Manager</div>
            <NavItem to="/manager/dashboard" icon={CheckSquare} label="Manager Dashboard" end />
            <NavItem to="/manager/leaves" icon={CalendarDays} label="Team Leaves" />
          </>
        )}

        {/* Admin Navigation */}
        {isAdmin() && (
          <>
            <div className="nav-section-label">Administration</div>
            <NavItem to="/admin/dashboard" icon={Shield} label="Admin Dashboard" end />
            <NavItem to="/admin/employees" icon={Users} label="Employees" />
            <NavItem to="/admin/departments" icon={Building2} label="Departments" />
            <NavItem to="/admin/leave-types" icon={FileText} label="Leave Types" />
            <NavItem to="/admin/holidays" icon={CalendarDays} label="Holidays" />
            <NavItem to="/admin/reports" icon={Settings} label="Reports" />
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="user-card">
          <div className="avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user?.username}</div>
            <div className="user-role">{roleDisplay}</div>
          </div>
          <button
            id="logout-btn"
            className="btn btn-ghost btn-sm"
            onClick={handleLogout}
            title="Logout"
            style={{ padding: '6px' }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
