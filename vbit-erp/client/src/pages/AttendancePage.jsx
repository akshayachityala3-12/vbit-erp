import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCheckSquare, FiXSquare, FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Sidebar from '../components/common/Sidebar';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function AttendancePage() {
  const { user } = useAuth();
  const [timetable, setTimetable] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    if (user.role === 'teacher') {
      API.get(`/timetable/teacher/${user.id}`).then(r => setTimetable(r.data)).catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (selectedSlot) fetchStudents();
  }, [selectedSlot]);

  const fetchStudents = async () => {
    if (!selectedSlot) return;
    try {
      const slot = timetable.find(t => t.id === parseInt(selectedSlot));
      if (!slot) return;
      const res = await API.get('/users', { params: { role: 'student', department: slot.dept_name?.split(' ')[0] } });
      setStudents(res.data);
      const init = {};
      res.data.forEach(s => { init[s.id] = 'present'; });
      setAttendance(init);
    } catch (e) { toast.error('Failed to load students.'); }
  };

  const markAll = (status) => {
    const updated = {};
    students.forEach(s => { updated[s.id] = status; });
    setAttendance(updated);
  };

  const submitAttendance = async () => {
    if (!selectedSlot || students.length === 0) return toast.error('Select a class slot first.');
    setMarking(true);
    try {
      const attendance_data = students.map(s => ({ student_id: s.id, status: attendance[s.id] || 'absent' }));
      await API.post('/attendance/mark', { timetable_id: selectedSlot, date, attendance_data });
      toast.success('Attendance marked successfully! ✅');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to mark attendance.');
    } finally { setMarking(false); }
  };

  const downloadReport = () => {
    const doc = new jsPDF();
    doc.setFillColor(30, 58, 138);
    doc.rect(0, 0, 210, 25, 'F');
    doc.setTextColor(255); doc.setFontSize(16); doc.setFont('helvetica', 'bold');
    doc.text('VBIT — Attendance Report', 105, 12, { align: 'center' });
    doc.setFontSize(9); doc.setFont('helvetica', 'normal');
    doc.text(`Date: ${date} | Generated: ${new Date().toLocaleString('en-IN')}`, 105, 20, { align: 'center' });

    doc.setTextColor(0);
    doc.setFontSize(12);
    const slot = timetable.find(t => t.id === parseInt(selectedSlot));
    doc.text(`Class: ${slot?.subject_name || ''} | ${slot?.day} Period ${slot?.period}`, 14, 35);

    const rows = students.map(s => [s.roll_number || s.id, s.name, attendance[s.id] || 'absent']);
    const present = Object.values(attendance).filter(v => v === 'present').length;

    doc.autoTable({
      startY: 42,
      head: [['Roll No.', 'Student Name', 'Status']],
      body: rows,
      headStyles: { fillColor: [59, 130, 246], textColor: 255, fontStyle: 'bold' },
      bodyStyles: { fontSize: 10 },
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 2) {
          const status = data.cell.raw;
          if (status === 'present') data.cell.styles.textColor = [16, 185, 129];
          if (status === 'absent') data.cell.styles.textColor = [239, 68, 68];
        }
      }
    });

    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(11);
    doc.text(`Summary: ${present} Present / ${students.length - present} Absent / ${students.length} Total`, 14, finalY);
    doc.text(`Attendance Rate: ${students.length > 0 ? Math.round((present/students.length)*100) : 0}%`, 14, finalY + 7);

    doc.save(`Attendance_${slot?.subject_code || 'Report'}_${date}.pdf`);
    toast.success('Report downloaded! 📄');
  };

  return (
    <div className="flex min-h-screen" style={{ background: '#0a0f1e' }}>
      <Sidebar />
      <div className="flex-1 lg:ml-64 p-6 pt-16 lg:pt-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">✅ Attendance Management</h1>
          <p className="text-gray-400 text-sm mt-1">Mark and manage class attendance</p>
        </div>

        {user.role === 'teacher' ? (
          <div className="space-y-6">
            <div className="glass p-6">
              <h3 className="text-white font-semibold mb-4">Select Class to Mark Attendance</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Date</label>
                  <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-field" max={new Date().toISOString().split('T')[0]} />
                </div>
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Class Slot</label>
                  <select value={selectedSlot || ''} onChange={e => setSelectedSlot(e.target.value)} className="input-field">
                    <option value="">-- Select Class --</option>
                    {timetable.map(t => (
                      <option key={t.id} value={t.id}>{t.day} | P{t.period} | {t.subject_name} | {t.section}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {students.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-6">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                  <h3 className="text-white font-semibold">{students.length} Students</h3>
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => markAll('present')} className="btn-secondary text-sm py-1.5 px-3 text-green-400 border-green-500/30">✅ All Present</button>
                    <button onClick={() => markAll('absent')} className="btn-secondary text-sm py-1.5 px-3 text-red-400 border-red-500/30">❌ All Absent</button>
                    <button onClick={downloadReport} className="btn-secondary text-sm py-1.5 px-3 flex items-center gap-1"><FiDownload /> Report</button>
                    <button onClick={submitAttendance} disabled={marking} className="btn-primary text-sm py-1.5 px-4">
                      {marking ? 'Saving...' : 'Save Attendance'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {students.map(s => (
                    <div key={s.id} className={`glass p-4 rounded-xl border transition-all duration-200 cursor-pointer ${attendance[s.id] === 'present' ? 'border-green-500/40 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'}`}
                      onClick={() => setAttendance({...attendance, [s.id]: attendance[s.id] === 'present' ? 'absent' : 'present'})}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white font-medium text-sm">{s.name}</p>
                          <p className="text-gray-500 text-xs">{s.roll_number || `ID: ${s.id}`}</p>
                        </div>
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${attendance[s.id] === 'present' ? 'bg-green-500' : 'bg-red-500'}`}>
                          {attendance[s.id] === 'present' ? <FiCheckSquare className="text-white text-lg" /> : <FiXSquare className="text-white text-lg" />}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 glass p-3 rounded-xl flex justify-between text-sm">
                  <span className="text-green-400 font-medium">✅ Present: {Object.values(attendance).filter(v => v === 'present').length}</span>
                  <span className="text-red-400 font-medium">❌ Absent: {Object.values(attendance).filter(v => v === 'absent').length}</span>
                  <span className="text-gray-400">Total: {students.length}</span>
                </div>
              </motion.div>
            )}

            {!selectedSlot && (
              <div className="glass p-12 text-center">
                <p className="text-5xl mb-4">📋</p>
                <p className="text-gray-400">Select a class slot above to start marking attendance.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="glass p-12 text-center">
            <p className="text-5xl mb-4">📊</p>
            <p className="text-white font-semibold">View Your Attendance</p>
            <p className="text-gray-400 mt-2">Check your attendance stats on the Student Dashboard.</p>
          </div>
        )}
      </div>
    </div>
  );
}
