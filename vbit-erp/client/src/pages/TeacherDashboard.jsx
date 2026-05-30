import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiUsers, FiClock, FiRefreshCw, FiBell, FiCheckSquare, FiBook } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Sidebar from '../components/common/Sidebar';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [timetable, setTimetable] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [substituteRequests, setSubstituteRequests] = useState([]);
  const [teacherProfile, setTeacherProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subForm, setSubForm] = useState({
    timetable_id: '',
    date: new Date().toISOString().split('T')[0],
    reason: ''
  });

  useEffect(() => {
    if (user?.id) fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ttRes, notifsRes, subRes, profileRes] = await Promise.all([
        API.get(`/timetable/teacher/${user.id}`),
        API.get('/notifications'),
        API.get(`/substitute?teacher_id=${user.id}`),
        API.get(`/users/${user.id}`),
      ]);
      setTimetable(ttRes.data || []);
      setNotifications(notifsRes.data || []);
      setSubstituteRequests(subRes.data || []);
      setTeacherProfile(profileRes.data || null);
    } catch (e) {
      console.error('fetchData error:', e);
      toast.error('Failed to load some data.');
    } finally {
      setLoading(false);
    }
  };

  const sendSubRequest = async (e) => {
    e.preventDefault();
    if (!subForm.timetable_id) return toast.error('Select a class slot.');
    try {
      const res = await API.post('/substitute', subForm);
      toast.success(res.data.message);
      fetchData();
      setSubForm({ timetable_id: '', date: new Date().toISOString().split('T')[0], reason: '' });
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed.');
    }
  };

  const respondRequest = async (id, status) => {
    try {
      await API.put(`/substitute/${id}/respond`, { status });
      toast.success(`Request ${status}!`);
      fetchData();
    } catch (e) {
      toast.error('Failed.');
    }
  };

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const subjectLoad = [...new Set(timetable.map(t => t.subject_name))].map(s => ({
    subject: s?.substring(0, 10) || 'Unknown',
    classes: timetable.filter(t => t.subject_name === s).length
  }));

  const pendingForMe = substituteRequests.filter(
    s => s.substitute_teacher_id === user?.id && s.status === 'pending'
  );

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
          <h1 className="text-2xl font-bold text-white">👨‍🏫 Teacher Dashboard</h1>
          <p className="text-gray-400 mt-1">
            Welcome, {user?.name}! | Dept: {teacherProfile?.department || user?.department}
          </p>
        </div>

        {/* DASHBOARD SECTION */}
        {activeSection === 'dashboard' && (
          <div className="space-y-6">

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: FiCalendar, label: 'Classes/Week', value: timetable.length, color: 'from-blue-500 to-cyan-500' },
                { icon: FiBook, label: 'Subjects', value: new Set(timetable.map(t => t.subject_id)).size, color: 'from-purple-500 to-pink-500' },
                { icon: FiRefreshCw, label: 'Pending Subs', value: pendingForMe.length, color: 'from-orange-500 to-yellow-500' },
                { icon: FiBell, label: 'Notifications', value: notifications.length, color: 'from-green-500 to-teal-500' },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }} className="stat-card">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                      <s.icon className="text-white" />
                    </div>
                    <span className="text-2xl font-bold text-white">{s.value}</span>
                  </div>
                  <p className="text-gray-400 text-sm">{s.label}</p>
                </motion.div>
              ))}
            </div>

            {/* My Subjects */}
            <div className="glass p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <FiBook className="text-blue-400" /> My Subjects
              </h3>
              {teacherProfile?.subjects ? (
                <div className="flex flex-wrap gap-3">
                  {teacherProfile.subjects.split(',').filter(Boolean).map((subject, i) => (
                    <div key={i} className="glass px-4 py-3 rounded-xl border border-blue-500/30 hover:bg-white/10 transition-colors">
                      <p className="text-white font-medium text-sm">{subject.trim()}</p>
                      <p className="text-gray-400 text-xs mt-1">{teacherProfile?.department} Dept</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-gray-500 text-sm">No subjects assigned yet.</p>
                  <p className="text-gray-600 text-xs mt-1">Contact admin to assign subjects.</p>
                </div>
              )}
            </div>

            {/* Pending Substitute Requests for ME */}
            {pendingForMe.length > 0 && (
              <div className="glass p-6 border border-orange-500/30">
                <h3 className="text-orange-400 font-semibold mb-4">
                  ⚠️ Substitute Requests for You ({pendingForMe.length})
                </h3>
                <div className="space-y-3">
                  {pendingForMe.map(r => (
                    <div key={r.id} className="glass p-4 rounded-xl">
                      <p className="text-white font-medium">{r.subject_name} — {r.day} Period {r.period}</p>
                      <p className="text-gray-400 text-sm mt-1">
                        From: {r.original_teacher_name} | Date: {new Date(r.date).toLocaleDateString('en-IN')}
                      </p>
                      {r.reason && <p className="text-gray-500 text-sm">Reason: {r.reason}</p>}
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => respondRequest(r.id, 'accepted')}
                          className="btn-primary text-xs py-1.5 px-4 flex items-center gap-1">
                          <FiCheckSquare /> Accept
                        </button>
                        <button onClick={() => respondRequest(r.id, 'rejected')}
                          className="btn-secondary text-xs py-1.5 px-4">
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Subject workload chart */}
            {subjectLoad.length > 0 && (
              <div className="glass p-6">
                <h3 className="text-white font-semibold mb-4">📊 Weekly Subject Workload</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={subjectLoad}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="subject" stroke="#6b7280" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#6b7280" />
                    <Tooltip contentStyle={{ background: '#1a1f2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                    <Bar dataKey="classes" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* My Timetable */}
            <div className="glass p-6">
              <h3 className="text-white font-semibold mb-4">📅 My Weekly Schedule</h3>
              {timetable.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px]">
                    <thead>
                      <tr>
                        <th className="table-header text-left">Day</th>
                        <th className="table-header text-left">Period</th>
                        <th className="table-header text-left">Time</th>
                        <th className="table-header text-left">Subject</th>
                        <th className="table-header text-left">Class</th>
                        <th className="table-header text-left">Room</th>
                      </tr>
                    </thead>
                    <tbody>
                      {timetable
                        .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.period - b.period)
                        .map(t => (
                        <tr key={t.id} className="hover:bg-white/5 transition-colors">
                          <td className="table-cell">
                            <span className="badge badge-blue">{t.day?.substring(0, 3)}</span>
                          </td>
                          <td className="table-cell text-white font-medium">P{t.period}</td>
                          <td className="table-cell text-gray-400 text-xs">{t.start_time?.substring(0,5)}</td>
                          <td className="table-cell text-white text-sm">
                            {t.subject_name}
                            <span className="text-gray-500 text-xs ml-1">({t.subject_code})</span>
                          </td>
                          <td className="table-cell text-gray-400 text-xs">
                            {t.dept_name?.split(' ')[0]} Yr{t.year} {t.section}
                          </td>
                          <td className="table-cell">
                            <span className="badge badge-purple">{t.room_number || '—'}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-5xl mb-3">📅</p>
                  <p className="text-gray-400 text-sm">No timetable assigned yet.</p>
                </div>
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

        {/* SUBSTITUTE SECTION */}
        {activeSection === 'substitute' && (
          <div className="space-y-6 max-w-xl">
            <div className="glass p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <FiRefreshCw className="text-orange-400" /> Request Substitute Teacher
              </h3>
              <form onSubmit={sendSubRequest} className="space-y-4">
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Select Your Class *</label>
                  <select
                    value={subForm.timetable_id}
                    onChange={e => setSubForm({...subForm, timetable_id: e.target.value})}
                    className="input-field" required>
                    <option value="">-- Select a class slot --</option>
                    {timetable.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.day} | Period {t.period} | {t.subject_name} | Sec {t.section}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Date of Absence *</label>
                  <input
                    type="date"
                    value={subForm.date}
                    onChange={e => setSubForm({...subForm, date: e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Reason</label>
                  <textarea
                    value={subForm.reason}
                    onChange={e => setSubForm({...subForm, reason: e.target.value})}
                    className="input-field h-20 resize-none"
                    placeholder="Reason for absence (e.g. Medical leave, Conference...)" />
                </div>
                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                  <FiRefreshCw /> Send Substitute Request
                </button>
              </form>
              <div className="mt-4 glass p-3 rounded-xl">
                <p className="text-gray-500 text-xs">
                  🤖 AI will automatically find the best available teacher who teaches the same subject and is free at that time slot.
                </p>
              </div>
            </div>

            {/* Substitute History */}
            <div className="glass p-6">
              <h3 className="text-white font-semibold mb-4">📋 Substitute History</h3>
              <div className="space-y-3">
                {substituteRequests.map(r => (
                  <div key={r.id} className="glass p-4 rounded-xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-white text-sm font-medium">
                          {r.subject_name} — {r.day} P{r.period}
                        </p>
                        <p className="text-gray-400 text-xs mt-1">
                          Date: {new Date(r.date).toLocaleDateString('en-IN')}
                        </p>
                        <p className="text-gray-400 text-xs">
                          Substitute: {r.substitute_teacher_name || 'Not assigned yet'}
                        </p>
                        {r.reason && <p className="text-gray-500 text-xs">Reason: {r.reason}</p>}
                      </div>
                      <span className={`badge flex-shrink-0 ml-2 ${
                        r.status === 'accepted' ? 'badge-green' :
                        r.status === 'rejected' ? 'badge-red' : 'badge-yellow'
                      }`}>{r.status}</span>
                    </div>
                    {r.substitute_teacher_id === user?.id && r.status === 'pending' && (
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => respondRequest(r.id, 'accepted')}
                          className="btn-primary text-xs py-1.5 px-4">✅ Accept</button>
                        <button onClick={() => respondRequest(r.id, 'rejected')}
                          className="btn-secondary text-xs py-1.5 px-4">❌ Decline</button>
                      </div>
                    )}
                  </div>
                ))}
                {substituteRequests.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No substitute requests yet.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
