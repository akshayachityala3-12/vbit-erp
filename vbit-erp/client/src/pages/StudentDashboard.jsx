import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiBarChart2, FiBell, FiUser, FiAlertTriangle, FiCheckCircle, FiBook } from 'react-icons/fi';
import Sidebar from '../components/common/Sidebar';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [attendanceStats, setAttendanceStats] = useState({ by_subject: [], overall: {} });
  const [notifications, setNotifications] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, notifsRes, ttRes] = await Promise.all([
        API.get(`/attendance/stats/${user.id}`),
        API.get('/notifications'),
        API.get('/timetable', { params: { department_id: 1, year: user.year || 2, section: user.section || 'A' } }),
      ]);
      setAttendanceStats(statsRes.data || { by_subject: [], overall: {} });
      setNotifications(notifsRes.data || []);
      setTimetable(ttRes.data || []);
    } catch (e) {
      console.error('fetchData error:', e);
    } finally {
      setLoading(false);
    }
  };

  const overallPct = attendanceStats.overall?.overall_percentage || 0;
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todayClasses = timetable.filter(t => t.day === today).sort((a, b) => a.period - b.period);
  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#14b8a6'];

  if (loading) return (
    <div className="flex min-h-screen" style={{ background: '#0a0f1e' }}>
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
      <div className="flex-1 lg:ml-64 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen" style={{ background: '#0a0f1e' }}>
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
      <div className="flex-1 lg:ml-64 p-6 pt-16 lg:pt-6">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">🎓 Student Dashboard</h1>
          <p className="text-gray-400 mt-1">
            Hello, {user?.name?.split(' ')[0]}! | Roll: {user?.roll_number} | {user?.department} Year {user?.year} Sec {user?.section}
          </p>
        </div>

        {activeSection === 'dashboard' && (
          <div className="space-y-6">

            {/* Attendance Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Overall Attendance Gauge */}
              <div className="glass p-6 text-center">
                <h3 className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-4">Overall Attendance</h3>
                <div className="relative w-32 h-32 mx-auto">
                  <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
                    <circle cx="60" cy="60" r="50" fill="none"
                      stroke={overallPct >= 75 ? '#10b981' : overallPct >= 60 ? '#f59e0b' : '#ef4444'}
                      strokeWidth="10"
                      strokeDasharray={`${(overallPct / 100) * 314} 314`}
                      strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-extrabold text-white">{overallPct}%</span>
                    <span className="text-xs text-gray-400">Attendance</span>
                  </div>
                </div>
                <div className="mt-4">
                  {overallPct >= 75 ? (
                    <div className="flex items-center gap-1 justify-center text-green-400 text-sm">
                      <FiCheckCircle /> Good standing
                    </div>
                  ) : overallPct > 0 ? (
                    <div className="flex items-center gap-1 justify-center text-red-400 text-sm">
                      <FiAlertTriangle /> Below 75% — Risk!
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No records yet</p>
                  )}
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  <p>Total: {attendanceStats.overall?.total_classes || 0} classes</p>
                  <p>Present: {attendanceStats.overall?.present_count || 0}</p>
                </div>
              </div>

              {/* Subject-wise Attendance */}
              <div className="lg:col-span-2 glass p-6">
                <h3 className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-4">Subject-wise Attendance</h3>
                {attendanceStats.by_subject.length > 0 ? (
                  <div className="space-y-3">
                    {attendanceStats.by_subject.map((s, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-32 text-xs text-gray-400 truncate">{s.subject_name?.split(' ')[0]}</div>
                        <div className="flex-1 bg-white/10 rounded-full h-2.5">
                          <div className="h-2.5 rounded-full transition-all duration-700"
                            style={{ width: `${s.percentage}%`, background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i+1) % COLORS.length]})` }}>
                          </div>
                        </div>
                        <span className={`text-xs font-bold w-10 text-right ${s.percentage >= 75 ? 'text-green-400' : 'text-red-400'}`}>
                          {s.percentage}%
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-4xl mb-3">📊</p>
                    <p className="text-gray-500 text-sm">No attendance records yet.</p>
                    <p className="text-gray-600 text-xs mt-1">Attend classes to see your stats!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Today's Classes */}
            <div className="glass p-6">
              <h3 className="text-white font-semibold mb-4">
                📅 Today's Classes ({today})
              </h3>
              {todayClasses.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {todayClasses.map((t, i) => (
                    <div key={t.id} className="glass p-4 rounded-xl hover:bg-white/10 transition-colors">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-white font-medium text-sm">{t.subject_name}</p>
                          <p className="text-gray-400 text-xs mt-1">👨‍🏫 {t.teacher_name}</p>
                          <p className="text-gray-500 text-xs">🕐 {t.start_time?.substring(0,5)} | 🏫 {t.room_number || '—'}</p>
                        </div>
                        <span className="badge badge-blue">P{t.period}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No classes today! Enjoy your day. 🎉</p>
              )}
            </div>

            {/* NOTIFICATIONS SECTION */}
            <div className="glass p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <FiBell className="text-yellow-400" />
                Notifications & Announcements
                <span className="badge badge-blue ml-2">{notifications.length}</span>
              </h3>
              {notifications.length > 0 ? (
                <div className="space-y-3">
                  {notifications.map(n => (
                    <motion.div
                      key={n.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`p-4 rounded-xl border transition-all hover:bg-white/5 ${
                        n.type === 'warning' ? 'bg-yellow-500/5 border-yellow-500/30' :
                        n.type === 'success' ? 'bg-green-500/5 border-green-500/30' :
                        n.type === 'alert'   ? 'bg-red-500/5 border-red-500/30' :
                        'bg-blue-500/5 border-blue-500/20'
                      }`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">
                              {n.type === 'warning' ? '⚠️' :
                               n.type === 'success' ? '✅' :
                               n.type === 'alert'   ? '🚨' : 'ℹ️'}
                            </span>
                            <p className="text-white font-semibold text-sm">{n.title}</p>
                          </div>
                          <p className="text-gray-300 text-sm mt-1 leading-relaxed">{n.message}</p>
                          <p className="text-gray-500 text-xs mt-2">
                            🕐 {new Date(n.created_at).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <span className={`badge flex-shrink-0 ${
                          n.type === 'warning' ? 'badge-yellow' :
                          n.type === 'success' ? 'badge-green' :
                          n.type === 'alert'   ? 'badge-red' : 'badge-blue'
                        }`}>{n.type}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-4xl mb-3">🔔</p>
                  <p className="text-white font-medium">No Notifications</p>
                  <p className="text-gray-500 text-sm mt-1">You're all caught up!</p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Profile Section */}
        {activeSection === 'profile' && (
          <div className="max-w-md">
            <div className="glass p-8 rounded-2xl text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center text-3xl text-white font-bold">
                {user?.name?.charAt(0)}
              </div>
              <h2 className="text-white font-bold text-xl">{user?.name}</h2>
              <p className="text-gray-400">{user?.email}</p>
              <div className="mt-6 space-y-3 text-left">
                {[
                  { label: 'Roll Number', value: user?.roll_number },
                  { label: 'Department', value: user?.department },
                  { label: 'Year', value: user?.year ? `${user.year} Year` : '—' },
                  { label: 'Section', value: user?.section },
                  { label: 'Role', value: user?.role },
                ].map((f, i) => (
                  <div key={i} className="flex justify-between py-2 border-b border-white/10">
                    <span className="text-gray-400 text-sm">{f.label}</span>
                    <span className="text-white text-sm font-medium">{f.value || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
