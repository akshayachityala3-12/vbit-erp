import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import Sidebar from '../components/common/Sidebar';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return (
    <div className="glass p-3 rounded-xl text-sm">
      <p className="text-white font-medium">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {p.value}{p.unit || ''}</p>
      ))}
    </div>
  );
  return null;
};

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState({ department_stats: [], weekly_trend: [], summary: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user.role === 'admin') {
      API.get('/attendance/analytics')
        .then(r => setAnalytics(r.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else { setLoading(false); }
  }, []);

  // Sample data for demo when no real data
  const weeklyData = analytics.weekly_trend.length > 0 ? analytics.weekly_trend.map(d => ({
    date: new Date(d.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    Attendance: d.total > 0 ? Math.round((d.present / d.total) * 100) : 0
  })) : [
    { date: '01 Jun', Attendance: 87 }, { date: '02 Jun', Attendance: 92 },
    { date: '03 Jun', Attendance: 78 }, { date: '04 Jun', Attendance: 95 },
    { date: '05 Jun', Attendance: 83 }, { date: '06 Jun', Attendance: 89 },
    { date: '07 Jun', Attendance: 76 },
  ];

  const deptData = analytics.department_stats.length > 0 ? analytics.department_stats.map(d => ({
    name: d.code, Attendance: parseFloat(d.avg_attendance) || 0
  })) : [
    { name: 'CSE', Attendance: 88 }, { name: 'ECE', Attendance: 82 },
    { name: 'EEE', Attendance: 79 }, { name: 'MECH', Attendance: 85 }, { name: 'CIVIL', Attendance: 91 }
  ];

  const pieData = [
    { name: 'Present', value: 75 }, { name: 'Absent', value: 20 }, { name: 'Late', value: 5 }
  ];

  const subjectData = [
    { subject: 'DBMS', avg: 92 }, { subject: 'OS', avg: 85 }, { subject: 'DSA', avg: 78 },
    { subject: 'CN', avg: 88 }, { subject: 'SE', avg: 83 },
  ];

  return (
    <div className="flex min-h-screen" style={{ background: '#0a0f1e' }}>
      <Sidebar />
      <div className="flex-1 lg:ml-64 p-6 pt-16 lg:pt-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">📊 Analytics Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Attendance trends and department performance</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Overall Avg', value: `${analytics.summary?.overall_avg || 85}%`, sub: 'Attendance rate', color: 'from-blue-500 to-cyan-500' },
            { label: 'Total Tracked', value: analytics.summary?.total_students_tracked || 0, sub: 'Students', color: 'from-purple-500 to-pink-500' },
            { label: 'Total Records', value: analytics.summary?.total_records || 0, sub: 'Attendance entries', color: 'from-green-500 to-teal-500' },
            { label: 'Departments', value: deptData.length, sub: 'Active branches', color: 'from-orange-500 to-yellow-500' },
          ].map((c, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card">
              <div className="flex justify-between items-start mb-2">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center text-white text-xs font-bold`}>📈</div>
                <span className="text-2xl font-bold text-white">{c.value}</span>
              </div>
              <p className="text-gray-300 text-sm font-medium">{c.label}</p>
              <p className="text-gray-500 text-xs">{c.sub}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Weekly Trend - Line Chart */}
          <div className="glass p-6">
            <h3 className="text-white font-semibold mb-4">📈 7-Day Attendance Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="#6b7280" tick={{ fontSize: 10 }} />
                <YAxis stroke="#6b7280" domain={[0, 100]} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="Attendance" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Department - Bar Chart */}
          <div className="glass p-6">
            <h3 className="text-white font-semibold mb-4">🏫 Department-wise Attendance</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#6b7280" />
                <YAxis stroke="#6b7280" domain={[0, 100]} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="Attendance" radius={[4, 4, 0, 0]}>
                  {deptData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pie Chart */}
          <div className="glass p-6">
            <h3 className="text-white font-semibold mb-4">📊 Attendance Distribution</h3>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="60%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    <Cell fill="#10b981" /><Cell fill="#ef4444" /><Cell fill="#f59e0b" />
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1a1f2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {[{ label: 'Present', value: '75%', color: '#10b981' }, { label: 'Absent', value: '20%', color: '#ef4444' }, { label: 'Late', value: '5%', color: '#f59e0b' }].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: item.color }}></span>
                    <span className="text-gray-400 text-sm">{item.label}</span>
                    <span className="text-white font-bold text-sm ml-auto">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Subject-wise */}
          <div className="glass p-6">
            <h3 className="text-white font-semibold mb-4">📚 Subject-wise Average</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={subjectData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" stroke="#6b7280" domain={[0, 100]} unit="%" />
                <YAxis type="category" dataKey="subject" stroke="#6b7280" tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="avg" fill="#8b5cf6" radius={[0, 4, 4, 0]}>
                  {subjectData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
