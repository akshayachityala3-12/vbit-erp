import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiGrid, FiUsers, FiCalendar, FiBarChart2, FiBell, FiDownload,
  FiSettings, FiLogOut, FiMenu, FiX, FiUser, FiClock, FiBook,
  FiRefreshCw, FiChevronRight
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const adminMenu = [
  { icon: FiGrid, label: 'Dashboard', path: '/admin', section: 'dashboard' },
  { icon: FiUsers, label: 'Teachers', path: '/admin', section: 'teachers' },
  { icon: FiUser, label: 'Students', path: '/admin', section: 'students' },
  { icon: FiCalendar, label: 'Timetable', path: '/timetable' },
  { icon: FiClock, label: 'Attendance', path: '/attendance' },
  { icon: FiBarChart2, label: 'Analytics', path: '/analytics' },
  { icon: FiBell, label: 'Notifications', path: '/admin', section: 'notifications' },
  { icon: FiDownload, label: 'Reports', path: '/admin', section: 'reports' },
];

const teacherMenu = [
  { icon: FiGrid, label: 'Dashboard', path: '/teacher' },
  { icon: FiCalendar, label: 'My Timetable', path: '/timetable' },
  { icon: FiClock, label: 'Attendance', path: '/attendance' },
  { icon: FiRefreshCw, label: 'Substitutes', path: '/teacher', section: 'substitute' },
  { icon: FiBarChart2, label: 'Analytics', path: '/analytics' },
];

const studentMenu = [
  { icon: FiGrid, label: 'Dashboard', path: '/student' },
  { icon: FiCalendar, label: 'Timetable', path: '/timetable' },
  { icon: FiClock, label: 'Attendance', path: '/student', section: 'attendance' },
  { icon: FiBell, label: 'Notifications', path: '/student', section: 'notifications' },
  { icon: FiBook, label: 'Assignments', path: '/student', section: 'assignments' },
];

export default function Sidebar({ activeSection, setActiveSection }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const menu = user?.role === 'admin' ? adminMenu : user?.role === 'teacher' ? teacherMenu : studentMenu;

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    navigate('/');
  };

  const handleMenuClick = (item) => {
    if (item.section && setActiveSection) setActiveSection(item.section);
    setMobileOpen(false);
  };

  const roleColor = user?.role === 'admin' ? 'from-blue-500 to-cyan-500' :
                   user?.role === 'teacher' ? 'from-purple-500 to-pink-500' : 'from-green-500 to-teal-500';
  const roleLabel = user?.role === 'admin' ? 'Admin' : user?.role === 'teacher' ? 'Faculty' : 'Student';

  const SidebarContent = () => (
    <div className="h-full flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center font-bold text-white">V</div>
          <div>
            <p className="font-bold text-white text-sm">VBIT ERP</p>
            <p className="text-xs text-gray-500">Smart Portal</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 mx-4 mt-4 rounded-xl glass">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${roleColor} flex items-center justify-center text-white font-semibold text-sm`}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <p className="text-white text-sm font-semibold truncate">{user?.name?.split(' ').slice(0, 2).join(' ')}</p>
            <span className={`text-xs px-1.5 py-0.5 rounded bg-gradient-to-r ${roleColor} text-white font-medium`}>{roleLabel}</span>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-1 mt-2">
        {menu.map((item, i) => {
          const isActive = activeSection === (item.section || item.label.toLowerCase()) || 
                          (!item.section && location.pathname === item.path);
          return (
            <Link key={i} to={item.path} onClick={() => handleMenuClick(item)}>
              <div className={`sidebar-item ${isActive ? 'active' : ''}`}>
                <item.icon className="text-lg flex-shrink-0" />
                <span className="text-sm font-medium">{item.label}</span>
                {isActive && <FiChevronRight className="ml-auto text-blue-400" />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">
        <button onClick={handleLogout} className="sidebar-item w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
          <FiLogOut className="text-lg" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 glass p-2.5 rounded-xl text-white">
        <FiMenu className="text-xl" />
      </button>

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex w-64 flex-shrink-0 h-screen fixed left-0 top-0 z-40"
        style={{ background: 'linear-gradient(180deg, #0d1220 0%, #111827 100%)', borderRight: '1px solid rgba(255,255,255,0.07)' }}>
        <SidebarContent />
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)} />
            <motion.div initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
              className="lg:hidden fixed left-0 top-0 h-full w-64 z-50"
              style={{ background: 'linear-gradient(180deg, #0d1220 0%, #111827 100%)', borderRight: '1px solid rgba(255,255,255,0.07)' }}>
              <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                <FiX className="text-xl" />
              </button>
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
