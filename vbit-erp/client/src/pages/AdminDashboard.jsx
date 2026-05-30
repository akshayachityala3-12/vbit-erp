import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUsers, FiUser, FiGrid, FiBarChart2, FiBell, FiPlus, FiTrash2, FiEdit2, FiCpu, FiX, FiSave, FiPhone, FiMail, FiBook } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';
import Sidebar from '../components/common/Sidebar';
import API from '../utils/api';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

const subjectsByDept = {
  IT: ['Discrete Mathematics','Business Economics & Financial Analysis','Operating Systems','Database Management Systems','Java Programming','Operating Systems Lab','Database Management Systems Lab','Java Programming Lab','Real-time Research Project','Node JS / React JS / Django','VAP'],
  CSE: ['Data Structures & Algorithms','Database Management Systems','Operating Systems','Computer Networks','Software Engineering','Machine Learning','Web Technologies','Computer Organization'],
  ECE: ['Digital Electronics','Signals & Systems','Microprocessors','Communication Systems','VLSI Design','Embedded Systems'],
  EEE: ['Circuit Theory','Power Systems','Electrical Machines','Control Systems','Power Electronics'],
  MECH: ['Engineering Mechanics','Thermodynamics','Fluid Mechanics','Machine Design','Manufacturing Technology'],
  CIVIL: ['Structural Analysis','Geotechnical Engineering','Fluid Mechanics','Surveying','Transportation Engineering'],
};

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="stat-card">
    <div className="flex items-center justify-between mb-3">
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
        <Icon className="text-white text-xl" />
      </div>
      <span className="text-3xl font-extrabold text-white">{value}</span>
    </div>
    <p className="text-gray-300 font-medium">{label}</p>
    {sub && <p className="text-gray-500 text-xs mt-1">{sub}</p>}
  </motion.div>
);

// Edit Teacher Modal
const EditTeacherModal = ({ teacher, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: teacher.name || '',
    email: teacher.email || '',
    phone: teacher.phone || '',
    employee_id: teacher.employee_id || '',
    department: teacher.department || 'IT',
    year: teacher.year || '',
    section: teacher.section || '',
    is_active: teacher.is_active !== undefined ? teacher.is_active : true,
    role: teacher.role || 'teacher',
  });
  const [selectedSubjects, setSelectedSubjects] = useState(
    teacher.subjects ? teacher.subjects.split(',').filter(Boolean) : []
  );
  const [availableSubjects, setAvailableSubjects] = useState(subjectsByDept[teacher.department] || subjectsByDept['IT']);

  useEffect(() => {
    if (form.department && subjectsByDept[form.department]) {
      setAvailableSubjects(subjectsByDept[form.department]);
    }
  }, [form.department]);

  const toggleSubject = (subject) => {
    setSelectedSubjects(prev =>
      prev.includes(subject) ? prev.filter(s => s !== subject) : [...prev, subject]
    );
  };

  const handleSave = () => {
    onSave(teacher.id, { ...form, subjects: selectedSubjects.join(',') });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-2xl glass rounded-2xl p-6 z-10 max-h-[90vh] overflow-y-auto"
        style={{ background: '#0d1220' }}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">✏️ Edit Teacher Details</h2>
            <p className="text-gray-400 text-sm mt-1">{teacher.name}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-2 rounded-xl hover:bg-white/10">
            <FiX className="text-xl" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Basic Info */}
          <div className="glass p-4 rounded-xl">
            <p className="text-blue-400 text-xs font-semibold uppercase tracking-wider mb-3">📋 Basic Information</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Full Name *</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="input-field text-sm" placeholder="Full name" />
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Email *</label>
                <input value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                  className="input-field text-sm" placeholder="Email address" />
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Phone Number</label>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                  className="input-field text-sm" placeholder="10-digit mobile" />
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Employee ID</label>
                <input value={form.employee_id} onChange={e => setForm({...form, employee_id: e.target.value})}
                  className="input-field text-sm" placeholder="e.g. EMP001" />
              </div>
            </div>
          </div>

          {/* Department */}
          <div className="glass p-4 rounded-xl">
            <p className="text-purple-400 text-xs font-semibold uppercase tracking-wider mb-3">🏫 Department</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Department *</label>
                <select value={form.department} onChange={e => setForm({...form, department: e.target.value})}
                  className="input-field text-sm">
                  <option value="IT">Information Technology (IT)</option>
                  <option value="CSE">CSE</option>
                  <option value="ECE">ECE</option>
                  <option value="EEE">EEE</option>
                  <option value="MECH">MECH</option>
                  <option value="CIVIL">CIVIL</option>
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Status</label>
                <select value={form.is_active} onChange={e => setForm({...form, is_active: e.target.value === 'true'})}
                  className="input-field text-sm">
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          {/* Subjects */}
          <div className="glass p-4 rounded-xl">
            <p className="text-green-400 text-xs font-semibold uppercase tracking-wider mb-3">
              📚 Subjects Teaching
              <span className="text-blue-400 ml-2 normal-case">({selectedSubjects.length} selected)</span>
            </p>
            <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
              {availableSubjects.map((subject, i) => (
                <div key={i} onClick={() => toggleSubject(subject)}
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 border ${
                    selectedSubjects.includes(subject)
                      ? 'bg-blue-600/20 border-blue-500/50 text-white'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                  }`}>
                  <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border-2 transition-all ${
                    selectedSubjects.includes(subject) ? 'bg-blue-500 border-blue-500' : 'border-gray-500'
                  }`}>
                    {selectedSubjects.includes(subject) && (
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                    )}
                  </div>
                  <span className="text-sm">{subject}</span>
                </div>
              ))}
            </div>
            {selectedSubjects.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {selectedSubjects.map((s, i) => (
                  <span key={i} className="badge badge-blue text-xs">{s}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={handleSave} className="btn-primary flex-1 flex items-center justify-center gap-2">
            <FiSave /> Save Changes
          </button>
          <button onClick={onClose} className="btn-secondary px-6">Cancel</button>
        </div>
      </motion.div>
    </div>
  );
};

// Edit Student Modal
const EditStudentModal = ({ student, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: student.name || '',
    email: student.email || '',
    phone: student.phone || '',
    roll_number: student.roll_number || '',
    department: student.department || 'IT',
    year: student.year || '',
    section: student.section || '',
    is_active: student.is_active !== undefined ? student.is_active : true,
    role: 'student',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-lg glass rounded-2xl p-6 z-10" style={{ background: '#0d1220' }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">✏️ Edit Student Details</h2>
            <p className="text-gray-400 text-sm mt-1">{student.name}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-2 rounded-xl hover:bg-white/10">
            <FiX className="text-xl" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Full Name *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="input-field text-sm" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Email *</label>
              <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="input-field text-sm" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Phone</label>
              <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="input-field text-sm" placeholder="Mobile number" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Roll Number</label>
              <input value={form.roll_number} onChange={e => setForm({...form, roll_number: e.target.value})} className="input-field text-sm" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Department</label>
              <select value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="input-field text-sm">
                <option value="IT">Information Technology (IT)</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="EEE">EEE</option>
                <option value="MECH">MECH</option>
                <option value="CIVIL">CIVIL</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Year</label>
              <select value={form.year} onChange={e => setForm({...form, year: e.target.value})} className="input-field text-sm">
                <option value="">Select</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Section</label>
              <select value={form.section} onChange={e => setForm({...form, section: e.target.value})} className="input-field text-sm">
                <option value="">Select</option>
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Status</label>
              <select value={form.is_active} onChange={e => setForm({...form, is_active: e.target.value === 'true'})} className="input-field text-sm">
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={() => onSave(student.id, form)} className="btn-primary flex-1 flex items-center justify-center gap-2">
            <FiSave /> Save Changes
          </button>
          <button onClick={onClose} className="btn-secondary px-6">Cancel</button>
        </div>
      </motion.div>
    </div>
  );
};

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [stats, setStats] = useState({ total_students: 0, total_teachers: 0, total_departments: 0, avg_attendance: 0, recent_users: [] });
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [aiForm, setAiForm] = useState({ department_id: '1', year: '2', section: 'A' });
  const [generating, setGenerating] = useState(false);
  const [newNotif, setNewNotif] = useState({ title: '', message: '', type: 'info', target_role: 'all' });
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'student', department: 'IT', year: '', section: '', roll_number: '', employee_id: '', phone: '', password: 'vbit@123' });
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [statsRes, notifsRes] = await Promise.all([
        API.get('/users/stats'),
        API.get('/notifications'),
      ]);
      setStats(statsRes.data);
      setNotifications(notifsRes.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const role = activeSection === 'teachers' ? 'teacher' : 'student';
        const res = await API.get(`/users?role=${role}`);
        setUsers(res.data);
      } catch (e) {}
    };
    if (activeSection === 'teachers' || activeSection === 'students') fetchUsers();
  }, [activeSection]);

  const generateTimetable = async () => {
    setGenerating(true);
    try {
      const res = await API.post('/timetable/generate', aiForm);
      toast.success(res.data.message);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Generation failed.');
    } finally { setGenerating(false); }
  };

  const sendNotification = async (e) => {
    e.preventDefault();
    try {
      await API.post('/notifications', newNotif);
      toast.success('Notification sent!');
      setNewNotif({ title: '', message: '', type: 'info', target_role: 'all' });
      fetchAll();
    } catch (e) { toast.error('Failed to send notification.'); }
  };

  const createUser = async (e) => {
    e.preventDefault();
    try {
      await API.post('/users', {
        ...newUser,
        role: activeSection === 'teachers' ? 'teacher' : 'student'
      });
      toast.success('User created! Default password: vbit@123');
      setShowAddUser(false);
      const role = activeSection === 'teachers' ? 'teacher' : 'student';
      const res = await API.get(`/users?role=${role}`);
      setUsers(res.data);
    } catch (e) { toast.error(e.response?.data?.message || 'Failed.'); }
  };

  const saveUser = async (id, data) => {
    try {
      await API.put(`/users/${id}`, data);
      toast.success('✅ User updated successfully!');
      setEditingUser(null);
      const role = activeSection === 'teachers' ? 'teacher' : 'student';
      const res = await API.get(`/users?role=${role}`);
      setUsers(res.data);
    } catch (e) { toast.error('Failed to update user.'); }
  };

  const deleteUser = async (id) => {
    if (!confirm('Deactivate this user?')) return;
    try {
      await API.delete(`/users/${id}`);
      toast.success('User deactivated.');
      const role = activeSection === 'teachers' ? 'teacher' : 'student';
      const res = await API.get(`/users?role=${role}`);
      setUsers(res.data);
    } catch (e) { toast.error('Failed.'); }
  };

  const weeklyData = [
    { day: 'Mon', attendance: 87 }, { day: 'Tue', attendance: 92 },
    { day: 'Wed', attendance: 78 }, { day: 'Thu', attendance: 95 },
    { day: 'Fri', attendance: 83 },
  ];
  const deptData = [
    { name: 'IT', value: 40 }, { name: 'CSE', value: 30 },
    { name: 'ECE', value: 15 }, { name: 'EEE', value: 10 }, { name: 'MECH', value: 5 },
  ];

  return (
    <div className="flex min-h-screen" style={{ background: '#0a0f1e' }}>
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />

      <AnimatePresence>
        {editingUser && editingUser.role === 'teacher' && (
          <EditTeacherModal teacher={editingUser} onClose={() => setEditingUser(null)} onSave={saveUser} />
        )}
        {editingUser && editingUser.role === 'student' && (
          <EditStudentModal student={editingUser} onClose={() => setEditingUser(null)} onSave={saveUser} />
        )}
      </AnimatePresence>

      <div className="flex-1 lg:ml-64 p-6 pt-16 lg:pt-6">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white capitalize">
              {activeSection === 'dashboard' ? '🏫 Admin Dashboard' :
               activeSection === 'teachers' ? '👨‍🏫 Manage Teachers' :
               activeSection === 'students' ? '🎓 Manage Students' :
               activeSection === 'notifications' ? '🔔 Notifications' : '📊 ' + activeSection}
            </h1>
            <p className="text-gray-400 text-sm mt-1">Vignana Bharathi Institute of Technology — Hyderabad</p>
          </div>
          <div className="glass px-4 py-2 rounded-xl text-sm text-gray-400">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {/* DASHBOARD */}
        {activeSection === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={FiUsers} label="Total Students" value={stats.total_students} sub="Active enrolled" color="from-blue-500 to-cyan-500" />
              <StatCard icon={FiUser} label="Total Faculty" value={stats.total_teachers} sub="Teaching staff" color="from-purple-500 to-pink-500" />
              <StatCard icon={FiGrid} label="Departments" value={stats.total_departments} sub="Active branches" color="from-green-500 to-teal-500" />
              <StatCard icon={FiBarChart2} label="Avg Attendance" value={`${stats.avg_attendance || 0}%`} sub="Overall rate" color="from-orange-500 to-yellow-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass p-6">
                <h3 className="text-white font-semibold mb-4">📈 Weekly Attendance Trend</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" domain={[0, 100]} />
                    <Tooltip contentStyle={{ background: '#1a1f2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0' }} />
                    <Bar dataKey="attendance" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="glass p-6">
                <h3 className="text-white font-semibold mb-4">🏫 Department Distribution</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={deptData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {deptData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#1a1f2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-2 mt-2 justify-center">
                  {deptData.map((d, i) => (
                    <span key={i} className="flex items-center gap-1 text-xs text-gray-400">
                      <span className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }}></span>{d.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Generator */}
            <div className="glass p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><FiCpu className="text-blue-400" /> AI Timetable Generator</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Department</label>
                  <select value={aiForm.department_id} onChange={e => setAiForm({...aiForm, department_id: e.target.value})} className="input-field">
                    <option value="1">IT - Information Technology</option>
                    <option value="2">CSE - Computer Science</option>
                    <option value="3">ECE - Electronics</option>
                    <option value="4">EEE - Electrical</option>
                    <option value="5">MECH - Mechanical</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Year</label>
                  <select value={aiForm.year} onChange={e => setAiForm({...aiForm, year: e.target.value})} className="input-field">
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Section</label>
                  <select value={aiForm.section} onChange={e => setAiForm({...aiForm, section: e.target.value})} className="input-field">
                    <option value="A">Section A</option>
                    <option value="B">Section B</option>
                    <option value="C">Section C</option>
                  </select>
                </div>
              </div>
              <button onClick={generateTimetable} disabled={generating} className="btn-primary mt-4 flex items-center gap-2">
                {generating ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Generating...</> : <><FiCpu /> Generate AI Timetable</>}
              </button>
            </div>

            {/* Recent Users */}
            {stats.recent_users?.length > 0 && (
              <div className="glass p-6">
                <h3 className="text-white font-semibold mb-4">🆕 Recently Added Users</h3>
                <table className="w-full">
                  <thead><tr>
                    <th className="table-header text-left">Name</th>
                    <th className="table-header text-left">Email</th>
                    <th className="table-header text-left">Role</th>
                    <th className="table-header text-left">Joined</th>
                  </tr></thead>
                  <tbody>
                    {stats.recent_users.map(u => (
                      <tr key={u.id} className="hover:bg-white/5 transition-colors">
                        <td className="table-cell font-medium text-white">{u.name}</td>
                        <td className="table-cell text-xs">{u.email}</td>
                        <td className="table-cell"><span className={`badge ${u.role === 'admin' ? 'badge-blue' : u.role === 'teacher' ? 'badge-purple' : 'badge-green'}`}>{u.role}</span></td>
                        <td className="table-cell">{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TEACHERS / STUDENTS TABLE */}
        {(activeSection === 'teachers' || activeSection === 'students') && (
          <div className="space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-3">
              <p className="text-gray-400 text-sm">{users.length} {activeSection} found</p>
              <button onClick={() => {
                setShowAddUser(true);
                setNewUser(prev => ({ ...prev, role: activeSection === 'teachers' ? 'teacher' : 'student' }));
              }} className="btn-primary text-sm flex items-center gap-2 py-2 px-4">
                <FiPlus /> Add {activeSection === 'teachers' ? 'Teacher' : 'Student'}
              </button>
            </div>

            {showAddUser && (
              <div className="glass p-6 rounded-2xl">
                <h3 className="text-white font-semibold mb-4">Add New {activeSection === 'teachers' ? 'Teacher' : 'Student'}</h3>
                <form onSubmit={createUser} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input placeholder="Full Name *" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} className="input-field" required />
                  <input placeholder="Email *" type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="input-field" required />
                  <input placeholder="Phone Number" value={newUser.phone} onChange={e => setNewUser({...newUser, phone: e.target.value})} className="input-field" />
                  <input
                    placeholder={activeSection === 'teachers' ? 'Employee ID (e.g. EMP013)' : 'Roll Number'}
                    value={activeSection === 'teachers' ? newUser.employee_id : newUser.roll_number}
                    onChange={e => setNewUser({...newUser, [activeSection === 'teachers' ? 'employee_id' : 'roll_number']: e.target.value})}
                    className="input-field" />
                  <select value={newUser.department} onChange={e => setNewUser({...newUser, department: e.target.value})} className="input-field">
                    <option value="IT">Information Technology (IT)</option>
                    <option value="CSE">CSE</option>
                    <option value="ECE">ECE</option>
                    <option value="EEE">EEE</option>
                    <option value="MECH">MECH</option>
                    <option value="CIVIL">CIVIL</option>
                  </select>
                  {activeSection === 'students' && (
                    <select value={newUser.year} onChange={e => setNewUser({...newUser, year: e.target.value})} className="input-field">
                      <option value="">Year</option>
                      <option value="1">1st</option>
                      <option value="2">2nd</option>
                      <option value="3">3rd</option>
                      <option value="4">4th</option>
                    </select>
                  )}
                  <div className="sm:col-span-2 flex gap-3">
                    <button type="submit" className="btn-primary flex-1">
                      Create User (Default password: vbit@123)
                    </button>
                    <button type="button" onClick={() => setShowAddUser(false)} className="btn-secondary px-6">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {/* Users Table */}
            <div className="glass rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="table-header text-left">Name</th>
                    <th className="table-header text-left hidden sm:table-cell">Email</th>
                    <th className="table-header text-left hidden md:table-cell">
                      {activeSection === 'teachers' ? 'Employee ID' : 'Roll No.'}
                    </th>
                    {activeSection === 'teachers' && (
                      <th className="table-header text-left hidden lg:table-cell">Subjects</th>
                    )}
                    <th className="table-header text-left hidden md:table-cell">
                      {activeSection === 'teachers' ? 'Phone' : 'Year/Sec'}
                    </th>
                    <th className="table-header text-left">Dept</th>
                    <th className="table-header text-left">Status</th>
                    <th className="table-header text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-white/5 transition-colors">
                      <td className="table-cell font-medium text-white">{u.name}</td>
                      <td className="table-cell hidden sm:table-cell text-xs text-gray-400">{u.email}</td>
                      <td className="table-cell hidden md:table-cell text-xs">
                        {activeSection === 'teachers' ? (u.employee_id || '—') : (u.roll_number || '—')}
                      </td>
                      {activeSection === 'teachers' && (
                        <td className="table-cell hidden lg:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {u.subjects
                              ? u.subjects.split(',').slice(0, 2).map((s, i) => (
                                  <span key={i} className="badge badge-blue text-xs">{s.trim()}</span>
                                ))
                              : <span className="text-gray-500 text-xs">Not assigned</span>
                            }
                            {u.subjects && u.subjects.split(',').length > 2 && (
                              <span className="badge badge-purple text-xs">
                                +{u.subjects.split(',').length - 2} more
                              </span>
                            )}
                          </div>
                        </td>
                      )}
                      <td className="table-cell hidden md:table-cell text-xs">
                        {activeSection === 'teachers' ? (u.phone || '—') : (u.year ? `Year ${u.year} - ${u.section || '?'}` : '—')}
                      </td>
                      <td className="table-cell"><span className="badge badge-blue">{u.department}</span></td>
                      <td className="table-cell">
                        <span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="table-cell">
                        <div className="flex gap-2">
                          <button onClick={() => setEditingUser(u)}
                            className="text-blue-400 hover:text-blue-300 transition-colors p-1.5 rounded-lg hover:bg-blue-500/10"
                            title="Edit">
                            <FiEdit2 />
                          </button>
                          <button onClick={() => deleteUser(u.id)}
                            className="text-red-400 hover:text-red-300 transition-colors p-1.5 rounded-lg hover:bg-red-500/10"
                            title="Deactivate">
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length === 0 && <p className="text-gray-500 text-center py-8">No {activeSection} found.</p>}
            </div>
          </div>
        )}

        {/* NOTIFICATIONS */}
        {activeSection === 'notifications' && (
          <div className="space-y-6">
            <div className="glass p-6">
              <h3 className="text-white font-semibold mb-4">Send New Announcement</h3>
              <form onSubmit={sendNotification} className="space-y-4">
                <input placeholder="Title *" value={newNotif.title} onChange={e => setNewNotif({...newNotif, title: e.target.value})} className="input-field" required />
                <textarea placeholder="Message *" value={newNotif.message} onChange={e => setNewNotif({...newNotif, message: e.target.value})} className="input-field h-24 resize-none" required />
                <div className="grid grid-cols-2 gap-4">
                  <select value={newNotif.type} onChange={e => setNewNotif({...newNotif, type: e.target.value})} className="input-field">
                    <option value="info">ℹ️ Info</option>
                    <option value="warning">⚠️ Warning</option>
                    <option value="success">✅ Success</option>
                    <option value="alert">🚨 Alert</option>
                  </select>
                  <select value={newNotif.target_role} onChange={e => setNewNotif({...newNotif, target_role: e.target.value})} className="input-field">
                    <option value="all">All Users</option>
                    <option value="student">Students Only</option>
                    <option value="teacher">Teachers Only</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary flex items-center gap-2">
                  <FiBell /> Send Notification
                </button>
              </form>
            </div>
            <div className="glass p-6">
              <h3 className="text-white font-semibold mb-4">Recent Notifications ({notifications.length})</h3>
              <div className="space-y-3">
                {notifications.map(n => (
                  <div key={n.id} className="glass p-4 rounded-xl">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-white font-medium">{n.title}</p>
                        <p className="text-gray-400 text-sm mt-1">{n.message}</p>
                        <div className="flex gap-2 mt-2">
                          <span className={`badge ${n.type === 'warning' ? 'badge-yellow' : n.type === 'success' ? 'badge-green' : n.type === 'alert' ? 'badge-red' : 'badge-blue'}`}>{n.type}</span>
                          <span className="badge badge-purple">→ {n.target_role}</span>
                        </div>
                      </div>
                      <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                        {new Date(n.created_at).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))}
                {notifications.length === 0 && <p className="text-gray-500 text-center py-4">No notifications yet.</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
