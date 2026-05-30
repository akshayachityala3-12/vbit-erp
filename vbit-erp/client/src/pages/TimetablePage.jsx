import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiDownload, FiPrinter, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Sidebar from '../components/common/Sidebar';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const COLORS = ['tt-blue', 'tt-purple', 'tt-green', 'tt-orange', 'tt-pink', 'tt-teal'];

export default function TimetablePage() {
  const { user } = useAuth();
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ department_id: '1', year: '2', section: 'A' });

  useEffect(() => { fetchTimetable(); }, []);

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      let res;
      if (user.role === 'teacher') {
        res = await API.get(`/timetable/teacher/${user.id}`);
      } else if (user.role === 'student') {
        // get dept id from dept name
        res = await API.get('/timetable', { params: { department_id: 1, year: user.year || 2, section: user.section || 'A' } });
      } else {
        res = await API.get('/timetable', { params: filter });
      }
      setTimetable(res.data);
    } catch (e) { toast.error('Failed to load timetable.'); }
    finally { setLoading(false); }
  };

  // Build grid: rows = periods 1-6, cols = days
  const getCell = (day, period) => timetable.find(t => t.day === day && t.period === period);

  const allPeriods = [...new Set(timetable.map(t => t.period))].sort();
  const periods = allPeriods.length > 0 ? allPeriods : [1, 2, 3, 4, 5, 6];

  const periodTimes = {
    1: '9:00 - 10:00', 2: '10:00 - 11:00', 3: '11:15 - 12:15',
    4: '12:15 - 1:15', 5: '2:00 - 3:00', 6: '3:00 - 4:00'
  };

  const downloadPDF = () => {
    const doc = new jsPDF('landscape');
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(30, 58, 138);
    doc.rect(0, 0, pageWidth, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Vignana Bharathi Institute of Technology', pageWidth / 2, 12, { align: 'center' });
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Hyderabad, Telangana — AI Smart Timetable System', pageWidth / 2, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, pageWidth / 2, 27, { align: 'center' });

    // Subtitle
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(
      user.role === 'teacher' ? `Faculty Timetable — ${user.name}` : `CSE Dept | ${filter.year === '1' ? '1st' : filter.year === '2' ? '2nd' : filter.year === '3' ? '3rd' : '4th'} Year | Section ${filter.section}`,
      15, 40
    );

    // Table
    const headers = ['Period / Time', ...DAYS];
    const rows = periods.map(p => {
      const row = [`Period ${p}\n${periodTimes[p] || ''}`];
      DAYS.forEach(day => {
        const cell = getCell(day, p);
        row.push(cell ? `${cell.subject_name || cell.subject_code}\n${cell.teacher_name}\n${cell.room_number || ''}` : '—');
      });
      return row;
    });

    doc.autoTable({
      startY: 46,
      head: [headers],
      body: rows,
      headStyles: { fillColor: [59, 130, 246], textColor: 255, fontStyle: 'bold', fontSize: 10 },
      bodyStyles: { fontSize: 9, minCellHeight: 20 },
      alternateRowStyles: { fillColor: [240, 245, 255] },
      columnStyles: { 0: { fontStyle: 'bold', fillColor: [236, 240, 255] } },
      margin: { left: 10, right: 10 },
    });

    // Footer
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text('This is an AI-generated timetable. VBIT ERP System — Student Project 2024.', pageWidth / 2, finalY, { align: 'center' });

    const filename = user.role === 'teacher' ? `${user.name.replace(/ /g,'_')}_Timetable.pdf` : `CSE_${filter.year}Year_Sec${filter.section}_Timetable.pdf`;
    doc.save(filename);
    toast.success('PDF Downloaded! 📄');
  };

  return (
    <div className="flex min-h-screen" style={{ background: '#0a0f1e' }}>
      <Sidebar />
      <div className="flex-1 lg:ml-64 p-6 pt-16 lg:pt-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">📅 Timetable</h1>
            <p className="text-gray-400 text-sm mt-1">Weekly class schedule</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            {user.role === 'admin' && (
              <div className="flex gap-2 flex-wrap">
               <select value={filter.department_id} onChange={e => setFilter({...filter, department_id: e.target.value})} className="input-field py-2 text-sm">
  <option value="1">IT - Information Technology</option>
  <option value="2">CSE - Computer Science</option>
  <option value="3">ECE - Electronics</option>
  <option value="4">EEE - Electrical</option>
  <option value="5">MECH - Mechanical</option>
</select>
                <select value={filter.year} onChange={e => setFilter({...filter, year: e.target.value})} className="input-field py-2 text-sm">
                  <option value="1">Year 1</option><option value="2">Year 2</option><option value="3">Year 3</option><option value="4">Year 4</option>
                </select>
                <select value={filter.section} onChange={e => setFilter({...filter, section: e.target.value})} className="input-field py-2 text-sm">
                  <option value="A">Sec A</option><option value="B">Sec B</option><option value="C">Sec C</option>
                </select>
                <button onClick={fetchTimetable} className="btn-secondary py-2 px-3"><FiRefreshCw /></button>
              </div>
            )}
            <button onClick={downloadPDF} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
              <FiDownload /> Download PDF
            </button>
          </div>
        </div>

        {loading ? (
          <div className="glass p-8 text-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading timetable...</p>
          </div>
        ) : timetable.length === 0 ? (
          <div className="glass p-12 text-center">
            <p className="text-6xl mb-4">📅</p>
            <p className="text-white font-semibold text-lg">No Timetable Found</p>
            <p className="text-gray-400 mt-2">
              {user.role === 'admin' ? 'Generate a timetable using the AI Generator in Dashboard.' : 'Your timetable has not been set up yet. Contact admin.'}
            </p>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr>
                  <th className="table-header text-left min-w-[100px]">Period</th>
                  {DAYS.map(day => (
                    <th key={day} className="table-header text-center">{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {periods.map((period, pi) => (
                  <tr key={period}>
                    <td className="table-cell">
                      <p className="text-white font-semibold text-sm">P{period}</p>
                      <p className="text-gray-500 text-xs">{periodTimes[period]}</p>
                    </td>
                    {DAYS.map(day => {
                      const cell = getCell(day, period);
                      const colorClass = COLORS[pi % COLORS.length];
                      return (
                        <td key={day} className="table-cell">
                          {cell ? (
                            <div className={`${colorClass} rounded-xl p-2 text-white text-xs hover:opacity-90 transition-opacity cursor-default`}>
                              <p className="font-bold text-xs leading-tight">{cell.subject_name || cell.subject_code}</p>
                              <p className="opacity-80 text-xs mt-0.5">{cell.teacher_name?.split(' ').slice(-1)[0]}</p>
                              {cell.room_number && <p className="opacity-70 text-xs">{cell.room_number}</p>}
                            </div>
                          ) : (
                            <div className="h-12 flex items-center justify-center text-gray-600 text-xs">—</div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {/* Legend */}
        {timetable.length > 0 && (
          <div className="mt-4 glass p-4 rounded-xl">
            <p className="text-gray-400 text-xs mb-2 font-semibold uppercase tracking-wider">Subjects Legend</p>
            <div className="flex flex-wrap gap-2">
              {[...new Map(timetable.map(t => [t.subject_id, t])).values()].map((t, i) => (
                <span key={t.subject_id} className={`${COLORS[i % COLORS.length]} text-white text-xs px-3 py-1 rounded-lg font-medium`}>
                  {t.subject_code} — {t.subject_name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
