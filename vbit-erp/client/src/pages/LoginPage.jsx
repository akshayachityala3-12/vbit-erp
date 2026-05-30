import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
const vbitCampus = 'https://images.unsplash.com/photo-1562774053-701939374585?w=1920&q=80';
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill all fields.');
    setLoading(true);
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}! 🎓`);
      if (data.user.role === 'admin') navigate('/admin');
      else if (data.user.role === 'teacher') navigate('/teacher');
      else navigate('/student');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (role) => {
    if (role === 'admin')   { setEmail('admin@vbit.ac.in');            setPassword('vbit@123'); }
    if (role === 'teacher') { setEmail('indira@vbit.ac.in');           setPassword('vbit@123'); }
    if (role === 'student') { setEmail('akshaya@student.vbit.ac.in'); setPassword('vbit@123'); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">

      {/* VBIT Campus Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={vbitCampus}
          alt="VBIT Campus"
          className="w-full h-full object-cover"
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/65 backdrop-blur-sm"></div>
        {/* Blue gradient overlay */}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(135deg, rgba(10,15,30,0.7) 0%, rgba(13,26,45,0.5) 50%, rgba(26,15,46,0.7) 100%)'
        }}></div>
      </div>

      {/* Animated orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-600/15 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600/15 rounded-full blur-3xl animate-pulse-slow"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md px-4">

        {/* Back Button */}
        <Link to="/" className="flex items-center gap-2 text-gray-300 hover:text-white mb-6 transition-colors">
          <FiArrowLeft /> Back to Home
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>

          {/* College Header */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center shadow-2xl shadow-blue-500/40">
              <span className="text-2xl font-extrabold text-white">V</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white drop-shadow-lg">
              Vignana Bharathi
            </h1>
            <p className="text-blue-300 font-semibold text-sm">Institute of Technology</p>
            <p className="text-gray-400 text-xs mt-1">Hyderabad, Telangana</p>
          </div>

          {/* Login Card */}
          <div className="glass p-8 rounded-2xl shadow-2xl" style={{ background: 'rgba(10,15,30,0.85)' }}>
            <h2 className="text-xl font-bold text-white text-center mb-1">Welcome Back!</h2>
            <p className="text-gray-400 text-sm text-center mb-6">Sign in to ERP Portal</p>

            {/* Quick Login Buttons */}
            <div className="mb-5">
              <p className="text-xs text-gray-500 mb-2 text-center uppercase tracking-wider">Quick Demo Login</p>
              <div className="grid grid-cols-3 gap-2">
                {['admin', 'teacher', 'student'].map(role => (
                  <button key={role} onClick={() => quickLogin(role)}
                    className="text-xs py-2 px-2 rounded-lg bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white transition-all capitalize border border-white/10">
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1.5 font-medium">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    className="input-field pl-10" placeholder="your@email.com" />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1.5 font-medium">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                    className="input-field pl-10 pr-10" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                type="submit" disabled={loading}
                className="w-full btn-primary py-3 flex items-center justify-center gap-2 mt-2">
                {loading
                  ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  : '🔐 Sign In to Portal'}
              </motion.button>
            </form>

            <p className="text-center text-gray-400 text-sm mt-5">
              Don't have an account?{' '}
              <Link to="/signup" className="text-blue-400 hover:text-blue-300 font-medium">Sign Up</Link>
            </p>
          </div>

          {/* Footer */}
          <p className="text-center text-gray-600 text-xs mt-4">
            © 2024 Vignana Bharathi Institute of Technology, Hyderabad
          </p>
        </motion.div>
      </div>
    </div>
  );
}
