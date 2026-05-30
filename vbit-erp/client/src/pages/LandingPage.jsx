import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCpu, FiCalendar, FiUsers, FiBarChart2, FiShield, FiDownload, FiArrowRight, FiCheckCircle } from 'react-icons/fi';

const features = [
  { icon: FiCpu, title: 'AI Timetable Generation', desc: 'Smart algorithm detects conflicts and auto-generates optimal timetables for all departments.', color: 'from-blue-500 to-cyan-500' },
  { icon: FiCalendar, title: 'Attendance Management', desc: 'Real-time attendance marking, percentage tracking, and automated low-attendance alerts.', color: 'from-purple-500 to-pink-500' },
  { icon: FiUsers, title: 'Multi-Role Access', desc: 'Dedicated dashboards for Admin, Faculty, and Students with role-based permissions.', color: 'from-green-500 to-teal-500' },
  { icon: FiBarChart2, title: 'Analytics Dashboard', desc: 'Visual charts showing attendance trends, department performance, and weekly reports.', color: 'from-orange-500 to-yellow-500' },
  { icon: FiShield, title: 'Substitute Management', desc: 'Auto-detect available teachers and manage substitutions with one click.', color: 'from-red-500 to-pink-500' },
  { icon: FiDownload, title: 'PDF Export System', desc: 'Download timetables, attendance reports, and analytics as professional PDF files.', color: 'from-indigo-500 to-purple-500' },
];

const stats = [
  { value: '5+', label: 'Departments' },
  { value: '500+', label: 'Students' },
  { value: '50+', label: 'Faculty' },
  { value: '99%', label: 'Uptime' },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0a0f1e 0%, #0d1a2d 50%, #1a0f2e 100%)' }}>
      {/* Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'glass-dark shadow-xl' : ''}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white text-lg">V</div>
            <span className="font-bold text-white text-lg hidden sm:block">VBIT ERP</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm py-2 px-4">Login</Link>
            <Link to="/signup" className="btn-primary text-sm py-2 px-4">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-600/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
        </div>

        {/* Grid overlay */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(59,130,246,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.05) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }}></div>

        <div className="relative z-10 text-center max-w-5xl mx-auto px-6 pt-24 pb-16">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm text-blue-400 font-medium mb-8 border border-blue-500/30">
              <FiCpu className="text-blue-400" />
              AI-Powered Smart College ERP System
            </div>

            {/* College Logo */}
            <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center shadow-2xl shadow-blue-500/30">
              <span className="text-4xl font-extrabold text-white">V</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-white mb-4 leading-tight">
              Vignana Bharathi
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Institute of Technology
              </span>
            </h1>

            <p className="text-xl text-gray-400 mb-4">Hyderabad, Telangana</p>
            <p className="text-lg text-gray-300 mb-10 max-w-2xl mx-auto">
              Smart AI-powered timetable generation, real-time attendance tracking, and complete college management — all in one platform.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/login">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary text-base px-8 py-3 flex items-center gap-2 mx-auto"
                >
                  Login to Portal <FiArrowRight />
                </motion.button>
              </Link>
              <Link to="/signup">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-secondary text-base px-8 py-3 flex items-center gap-2 mx-auto"
                >
                  Create Account
                </motion.button>
              </Link>
            </div>

            {/* Demo credentials */}
            <div className="mt-8 glass p-4 rounded-xl inline-block text-left">
              <p className="text-xs text-gray-400 font-semibold mb-2 uppercase tracking-wider">Demo Credentials</p>
              <div className="grid grid-cols-3 gap-4 text-xs">
                <div><p className="text-blue-400 font-medium">Admin</p><p className="text-gray-400">admin@vbit.ac.in</p><p className="text-gray-500">admin123</p></div>
                <div><p className="text-purple-400 font-medium">Teacher</p><p className="text-gray-400">rajesh@vbit.ac.in</p><p className="text-gray-500">teacher123</p></div>
                <div><p className="text-green-400 font-medium">Student</p><p className="text-gray-400">arjun@student.vbit.ac.in</p><p className="text-gray-500">student123</p></div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card text-center">
              <p className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{stat.value}</p>
              <p className="text-gray-400 text-sm mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">Everything You Need</h2>
          <p className="text-gray-400">A complete suite of tools for modern university management</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="glass p-6 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 group">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className="text-white text-xl" />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 text-center text-gray-500 text-sm">
        <p>© 2024 Vignana Bharathi Institute of Technology, Hyderabad. Student Project — AI Smart ERP System.</p>
      </footer>
    </div>
  );
}
