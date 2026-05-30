import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import API from '../utils/api';

const subjectsByDept = {
  CSE: ['Data Structures & Algorithms','Database Management Systems','Operating Systems','Computer Networks','Software Engineering','Machine Learning','Web Technologies','Computer Organization'],
  ECE: ['Digital Electronics','Signals & Systems','Microprocessors','Communication Systems','VLSI Design','Embedded Systems'],
  EEE: ['Circuit Theory','Power Systems','Electrical Machines','Control Systems','Power Electronics'],
  MECH: ['Engineering Mechanics','Thermodynamics','Fluid Mechanics','Machine Design','Manufacturing Technology'],
  CIVIL: ['Structural Analysis','Geotechnical Engineering','Fluid Mechanics','Surveying','Transportation Engineering'],
};

export default function SignupPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'student',
    department: '', roll_number: '', employee_id: '',
    year: '', section: '', phone: ''
  });
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (form.department && subjectsByDept[form.department]) {
      setAvailableSubjects(subjectsByDept[form.department]);
      setSelectedSubjects([]);
    }
  }, [form.department]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleSubject = (subject) => {
    setSelectedSubjects(prev =>
      prev.includes(subject)
        ? prev.filter(s => s !== subject)
        : [...prev, subject]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Please fill all required fields.');
    if (form.role === 'teacher' && selectedSubjects.length === 0) return toast.error('Please select at least one subject you teach.');
    setLoading(true);
    try {
      await API.post('/auth/signup', { ...form, subjects: selectedSubjects.join(',') });
      toast.success('Account created! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: 'linear-gradient(135deg, #0a0f1e 0%, #0d1a2d 50%, #1a0f2e 100%)' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl"></div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg relative z-10">
        <Link to="/" className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors">
          <FiArrowLeft /> Back to Home
        </Link>

        <div className="glass p-8 rounded-2xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-700 flex items-center justify-center shadow-xl">
              <FiUser className="text-white text-2xl" />
            </div>
            <h1 className="text-2xl font-bold text-white">Create Account</h1>
            <p className="text-gray-400 mt-1">Join VBIT ERP Portal</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name */}
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Full Name *</label>
              <input name="name" value={form.name} onChange={handleChange}
                className="input-field" placeholder="Your full name" required />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Email Address *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange}
                className="input-field" placeholder="your@email.com" required />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Phone Number</label>
              <input name="phone" value={form.phone} onChange={handleChange}
                className="input-field" placeholder="10-digit mobile number" />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Password *</label>
              <input name="password" type="password" value={form.password} onChange={handleChange}
                className="input-field" placeholder="Min. 6 characters" required />
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Role *</label>
              <select name="role" value={form.role} onChange={handleChange} className="input-field">
                <option value="student">Student</option>
                <option value="teacher">Teacher / Faculty</option>
              </select>
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Department *</label>
              <select name="department" value={form.department} onChange={handleChange} className="input-field">
                <option value="">-- Select Department --</option>
                <option value="CSE">Computer Science & Engineering (CSE)</option>
                <option value="ECE">Electronics & Communication (ECE)</option>
                <option value="EEE">Electrical & Electronics (EEE)</option>
                <option value="MECH">Mechanical Engineering (MECH)</option>
                <option value="CIVIL">Civil Engineering (CIVIL)</option>
              </select>
            </div>

            {/* TEACHER FIELDS */}
            {form.role === 'teacher' && (
              <>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Employee ID</label>
                  <input name="employee_id" value={form.employee_id} onChange={handleChange}
                    className="input-field" placeholder="e.g. EMP006" />
                </div>

                {/* Subject Selection */}
                {availableSubjects.length > 0 && (
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">
                      Subjects You Teach * 
                      <span className="text-blue-400 ml-2">({selectedSubjects.length} selected)</span>
                    </label>
                    <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
                      {availableSubjects.map((subject, i) => (
                        <div key={i}
                          onClick={() => toggleSubject(subject)}
                          className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 border ${
                            selectedSubjects.includes(subject)
                              ? 'bg-blue-600/20 border-blue-500/50 text-white'
                              : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                          }`}>
                          <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border-2 transition-all ${
                            selectedSubjects.includes(subject)
                              ? 'bg-blue-500 border-blue-500'
                              : 'border-gray-500'
                          }`}>
                            {selectedSubjects.includes(subject) && (
                              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                          <span className="text-sm">{subject}</span>
                        </div>
                      ))}
                    </div>
                    {selectedSubjects.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {selectedSubjects.map((s, i) => (
                          <span key={i} className="badge badge-blue text-xs">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* STUDENT FIELDS */}
            {form.role === 'student' && (
              <>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Roll Number</label>
                  <input name="roll_number" value={form.roll_number} onChange={handleChange}
                    className="input-field" placeholder="e.g. 21B01A0501" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">Year</label>
                    <select name="year" value={form.year} onChange={handleChange} className="input-field">
                      <option value="">Select Year</option>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">Section</label>
                    <select name="section" value={form.section} onChange={handleChange} className="input-field">
                      <option value="">Section</option>
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                      <option value="C">Section C</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              type="submit" disabled={loading}
              className="w-full btn-primary py-3 flex items-center justify-center gap-2 mt-6">
              {loading
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                : 'Create Account'}
            </motion.button>
          </form>

          <p className="text-center text-gray-400 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium">Sign In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
