import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search, Calendar as CalendarIcon, Eye, ChevronDown, ChevronLeft, ChevronRight,
  Building2, PhoneCall, RotateCw, Sparkles
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { toIsoDate } from '../../utils/date';

// Helper: Render appointment type with custom icon and colors
const renderTypeBadge = (type) => {
  if (type === 'Walk-in' || type === 'Walk in') {
    return (
      <span style={{ fontSize: 12.5, color: '#1E40AF', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
        <Building2 size={14} color="#1468EA" /> Walk-in
      </span>
    );
  }
  if (type === 'Telephonic') {
    return (
      <span style={{ fontSize: 12.5, color: '#0369A1', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
        <PhoneCall size={14} color="#0EA5E9" /> Telephonic
      </span>
    );
  }
  if (type === 'AI Agents') {
    return (
      <span style={{ fontSize: 12.5, color: '#6D28D9', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
        <Sparkles size={14} color="#7C3AED" /> AI Agents
      </span>
    );
  }
  return (
    <span style={{ fontSize: 12.5, color: '#1D4ED8', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
      <RotateCw size={14} color="#2563EB" /> {type}
    </span>
  );
};

// Patient & Doctor Master Data Pools
const patientMasterList = [
  { name: 'Shyam Sundar', id: 'P0011', meta: '23 Y, Male', phone: '+91 63023 28008' },
  { name: 'Kiran', id: 'P0013', meta: '24 Y, Male', phone: '+91 98765 43210' },
  { name: 'Gowtham', id: 'P0012', meta: '25 Y, Male', phone: '+91 97032 05459' },
  { name: 'Pavithra', id: 'P0015', meta: '29 Y, Female', phone: '+91 97901 23456' },
  { name: 'Abdul', id: 'P0017', meta: '22 Y, Male', phone: '+91 98223 45678' },
  { name: 'Nina', id: 'P0016', meta: '26 Y, Female', phone: '+91 98112 34567' },
  { name: 'Mahesh', id: 'P0018', meta: '39 Y, Male', phone: '+91 98334 56789' },
  { name: 'Sneha Roy', id: 'P0019', meta: '28 Y, Female', phone: '+91 98445 67890' },
  { name: 'Ramesh Verma', id: 'P0020', meta: '51 Y, Male', phone: '+91 98556 78901' },
  { name: 'Divya Nair', id: 'P0021', meta: '38 Y, Female', phone: '+91 98667 89012' },
  { name: 'Rajesh Kannan', id: 'P0022', meta: '45 Y, Male', phone: '+91 98778 90123' },
  { name: 'Arjun Patel', id: 'P0027', meta: '44 Y, Male', phone: '+91 98323 45678' },
  { name: 'Meenakshi', id: 'P0023', meta: '34 Y, Female', phone: '+91 98889 01234' },
  { name: 'Anjali Sharma', id: 'P0024', meta: '31 Y, Female', phone: '+91 98990 12345' },
  { name: 'Vivek Menon', id: 'P0025', meta: '40 Y, Male', phone: '+91 98101 23456' },
  { name: 'Selva Kumar', id: 'P0014', meta: '27 Y, Male', phone: '+91 98405 67890' },
  { name: 'Priya Nair', id: 'P0026', meta: '29 Y, Female', phone: '+91 98212 34567' }
];

const doctorMasterList = [
  { name: 'Dr. Arjun Patel', dept: 'Cardiology' },
  { name: 'Dr. Rahul Verma', dept: 'Orthopedics' },
  { name: 'Dr. Kiran Mehta', dept: 'General Medicine' },
  { name: 'Dr. Kavita Singh', dept: 'Gynecology' },
  { name: 'Dr. Riya Joshi', dept: 'Pediatrics' },
  { name: 'Dr. Sameer Bose', dept: 'Neurology' },
  { name: 'Dr. Anjali Mehta', dept: 'Dermatology' },
  { name: 'Dr. Rahul Sharma', dept: 'General Physician' },
  { name: 'Dr. Vivek Menon', dept: 'Cardiology' },
  { name: 'Dr. Priya Nair', dept: 'Pediatrics' },
  { name: 'Dr. Meenakshi Sundaram', dept: 'Orthopedics' }
];

// Baseline default list for today
const defaultAllApptsList = [
  { time: '08:30 AM', patient: 'Shyam Sundar', patientMeta: '23 Y, Male', pIdKey: 'P0011', doctor: 'Dr. Arjun Patel', dept: 'Cardiology', type: 'Walk-in', status: 'Completed', statusColor: '#7C3AED', phone: '+91 63023 28008' },
  { time: '09:00 AM', patient: 'Kiran', patientMeta: '24 Y, Male', pIdKey: 'P0013', doctor: 'Dr. Rahul Verma', dept: 'Orthopedics', type: 'Walk-in', status: 'Cancelled', statusColor: '#64748B', phone: '+91 98765 43210' },
  { time: '09:30 AM', patient: 'Gowtham', patientMeta: '25 Y, Male', pIdKey: 'P0012', doctor: 'Dr. Kiran Mehta', dept: 'General Medicine', type: 'Telephonic', status: 'Completed', statusColor: '#7C3AED', phone: '+91 97032 05459' },
  { time: '10:00 AM', patient: 'Pavithra', patientMeta: '29 Y, Female', pIdKey: 'P0015', doctor: 'Dr. Kavita Singh', dept: 'Gynecology', type: 'Telephonic', status: 'Completed', statusColor: '#7C3AED', phone: '+91 97901 23456' },
  { time: '10:30 AM', patient: 'Abdul', patientMeta: '22 Y, Male', pIdKey: 'P0017', doctor: 'Dr. Kiran Mehta', dept: 'General Medicine', type: 'Telephonic', status: 'Cancelled', statusColor: '#64748B', phone: '+91 98223 45678' },
  { time: '11:00 AM', patient: 'Nina', patientMeta: '26 Y, Female', pIdKey: 'P0016', doctor: 'Dr. Riya Joshi', dept: 'Pediatrics', type: 'Walk-in', status: 'Completed', statusColor: '#7C3AED', phone: '+91 98112 34567' },
  { time: '11:30 AM', patient: 'Mahesh', patientMeta: '39 Y, Male', pIdKey: 'P0018', doctor: 'Dr. Rahul Verma', dept: 'Orthopedics', type: 'Walk-in', status: 'Completed', statusColor: '#7C3AED', phone: '+91 98334 56789' },
  { time: '12:00 PM', patient: 'Sneha Roy', patientMeta: '28 Y, Female', pIdKey: 'P0019', doctor: 'Dr. Sameer Bose', dept: 'Neurology', type: 'Walk-in', status: 'Completed', statusColor: '#7C3AED', phone: '+91 98445 67890' },
  { time: '12:30 PM', patient: 'Ramesh Verma', patientMeta: '51 Y, Male', pIdKey: 'P0020', doctor: 'Dr. Rahul Verma', dept: 'Orthopedics', type: 'Telephonic', status: 'Completed', statusColor: '#7C3AED', phone: '+91 98556 78901' },
  { time: '01:15 PM', patient: 'Divya Nair', patientMeta: '38 Y, Female', pIdKey: 'P0021', doctor: 'Dr. Arjun Patel', dept: 'Cardiology', type: 'Walk-in', status: 'Completed', statusColor: '#7C3AED', phone: '+91 98667 89012' },
  { time: '01:45 PM', patient: 'Rajesh Kannan', patientMeta: '45 Y, Male', pIdKey: 'P0022', doctor: 'Dr. Kiran Mehta', dept: 'General Medicine', type: 'AI Agents', status: 'Completed', statusColor: '#7C3AED', phone: '+91 98778 90123' },
  { time: '02:15 PM', patient: 'Arjun Patel', patientMeta: '44 Y, Male', pIdKey: 'P0027', doctor: 'Dr. Arjun Patel', dept: 'Cardiology', type: 'Walk-in', status: 'Cancelled', statusColor: '#64748B', phone: '+91 98323 45678' },
  { time: '02:45 PM', patient: 'Meenakshi', patientMeta: '34 Y, Female', pIdKey: 'P0023', doctor: 'Dr. Kavita Singh', dept: 'Gynecology', type: 'Walk-in', status: 'Completed', statusColor: '#7C3AED', phone: '+91 98889 01234' },
  { time: '03:15 PM', patient: 'Anjali Sharma', patientMeta: '31 Y, Female', pIdKey: 'P0024', doctor: 'Dr. Anjali Mehta', dept: 'Dermatology', type: 'Telephonic', status: 'Completed', statusColor: '#7C3AED', phone: '+91 98990 12345' },
  { time: '03:45 PM', patient: 'Vivek Menon', patientMeta: '40 Y, Male', pIdKey: 'P0025', doctor: 'Dr. Arjun Patel', dept: 'Cardiology', type: 'Walk-in', status: 'Completed', statusColor: '#7C3AED', phone: '+91 98101 23456' },
  { time: '04:15 PM', patient: 'Selva Kumar', patientMeta: '27 Y, Male', pIdKey: 'P0014', doctor: 'Dr. Anjali Mehta', dept: 'Dermatology', type: 'Walk-in', status: 'Upcoming', statusColor: '#1468EA', phone: '+91 98405 67890' },
  { time: '04:45 PM', patient: 'Priya Nair', patientMeta: '29 Y, Female', pIdKey: 'P0026', doctor: 'Dr. Riya Joshi', dept: 'Pediatrics', type: 'AI Agents', status: 'Completed', statusColor: '#7C3AED', phone: '+91 98212 34567' }
];

// Procedural, deterministic appointments generator for any calendar date
function getAppointmentsForDate(date) {
  if (!date) return defaultAllApptsList;

  const today = new Date();
  const isToday =
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  if (isToday) {
    return defaultAllApptsList;
  }

  // Deterministic PRNG seed for any selected date
  const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  let s = Math.abs(seed);
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const count = 14 + Math.floor(rand() * 5); // 14 to 18 appointments

  const startOffset = Math.floor(rand() * patientMasterList.length);
  const docOffset = Math.floor(rand() * doctorMasterList.length);

  const timeSlots = [
    '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
    '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:15 PM',
    '01:45 PM', '02:15 PM', '02:45 PM', '03:15 PM', '03:45 PM',
    '04:15 PM', '04:45 PM', '05:15 PM'
  ];

  const types = ['Walk-in', 'Telephonic', 'AI Agents', 'Walk-in'];

  const results = [];
  for (let i = 0; i < count; i++) {
    const p = patientMasterList[(startOffset + i) % patientMasterList.length];
    const d = doctorMasterList[(docOffset + i) % doctorMasterList.length];
    const t = types[(i + Math.floor(rand() * 3)) % types.length];

    let status;
    if (isPast) {
      status = rand() > 0.18 ? 'Completed' : 'Cancelled';
    } else {
      const r = rand();
      if (r < 0.25) status = 'Completed';
      else if (r < 0.40) status = 'Cancelled';
      else status = 'Upcoming';
    }

    results.push({
      time: timeSlots[i % timeSlots.length],
      patient: p.name,
      patientMeta: p.meta,
      pIdKey: p.id,
      doctor: d.name,
      dept: d.dept,
      type: t,
      status: status,
      statusColor: status === 'Cancelled' ? '#64748B' : status === 'Completed' ? '#7C3AED' : '#1468EA',
      phone: p.phone
    });
  }

  return results;
}

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const yearList = Array.from({ length: 11 }, (_, i) => 2022 + i);

const formatButtonLabel = (date) => {
  if (!date) return 'All Dates';
  const today = new Date();
  const isToday =
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const formatted = `${date.getDate()} ${shortMonths[date.getMonth()]} ${date.getFullYear()}`;
  return isToday ? `Today (${formatted})` : formatted;
};

export default function AllAppointments() {
  const navigate = useNavigate();
  const location = useLocation();
  const { patients, appointments, setSelectedPatientId } = usePortal();

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'completed' | 'cancelled'
  const [searchQuery, setSearchQuery] = useState('');

  // Date selection state
  const [selectedDate, setSelectedDate] = useState(() => {
    if (location.state?.selectedDate) {
      const parsed = new Date(location.state.selectedDate);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date(); // Default to Today
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef(null);

  // Calendar navigation state
  const [viewMonth, setViewMonth] = useState(() => (selectedDate ? selectedDate.getMonth() : new Date().getMonth()));
  const [viewYear, setViewYear] = useState(() => (selectedDate ? selectedDate.getFullYear() : new Date().getFullYear()));

  // Sync calendar view month/year when opening dropdown
  useEffect(() => {
    if (showDatePicker && selectedDate) {
      setViewMonth(selectedDate.getMonth());
      setViewYear(selectedDate.getFullYear());
    }
  }, [showDatePicker, selectedDate]);

  // Close date picker on click outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (datePickerRef.current && !datePickerRef.current.contains(e.target)) {
        setShowDatePicker(false);
      }
    };
    if (showDatePicker) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showDatePicker]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const handleSelectDay = (day, m = viewMonth, y = viewYear) => {
    const newDate = new Date(y, m, day);
    setSelectedDate(newDate);
    setShowDatePicker(false);
  };

  const handleSelectAllDates = () => {
    setSelectedDate(null);
    setShowDatePicker(false);
  };

  const handleGoToToday = () => {
    const today = new Date();
    setSelectedDate(today);
    setViewMonth(today.getMonth());
    setViewYear(today.getFullYear());
    setShowDatePicker(false);
  };

  // Build display list directly from live PostgreSQL appointments
  const displayApptsList = useMemo(() => {
    const pad = (n) => String(n).padStart(2, '0');
    const selectedIso = selectedDate
      ? `${selectedDate.getFullYear()}-${pad(selectedDate.getMonth() + 1)}-${pad(selectedDate.getDate())}`
      : null;

    const liveMapped = (appointments || []).map((apt) => {
      const matched = (patients || []).find(p => p.id === apt.patientId || p.patientId === apt.patientId || p.name === apt.patient);
      const pIdKey = matched?.id || apt.patientId || '';
      const age = matched?.age || apt.age || '';
      const gender = matched?.gender || apt.gender || '';
      const metaParts = [age ? `${age} Y` : '', gender].filter(Boolean);
      const status = apt.status || 'Confirmed';
      return {
        id: apt.id,
        date: apt.date || '',
        time: apt.time || '09:30 AM',
        patient: apt.patient || matched?.name || 'Patient',
        patientMeta: metaParts.length > 0 ? metaParts.join(', ') : (matched?.patientId || pIdKey),
        pIdKey,
        doctor: apt.doctor || 'Doctor',
        dept: apt.department || apt.dept || 'General Medicine',
        type: apt.type || 'Consultation',
        status,
        rawStatus: status,
        statusColor: status === 'Completed' ? '#7C3AED' : status === 'Cancelled' ? '#64748B' : status === 'Pending' ? '#D97706' : '#1468EA',
        phone: apt.phone || matched?.phone || '',
      };
    });

    if (selectedIso) {
      return liveMapped.filter(a => toIsoDate(a.date) === selectedIso);
    }
    return liveMapped;
  }, [appointments, patients, selectedDate]);

  // Tab & search filtering
  const filteredAppts = displayApptsList.filter(a => {
    const matchesTab =
      activeTab === 'all' ? true :
      activeTab === 'completed' ? a.status === 'Completed' :
      activeTab === 'cancelled' ? a.status === 'Cancelled' : true;

    const matchesSearch =
      a.patient.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.doctor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.dept && a.dept.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (a.type && a.type.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (a.patientMeta && a.patientMeta.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (a.pIdKey && a.pIdKey.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesTab && matchesSearch;
  });

  const totalCount = displayApptsList.length;
  const completedCount = displayApptsList.filter(a => a.status === 'Completed').length;
  const cancelledCount = displayApptsList.filter(a => a.status === 'Cancelled').length;

  return (
    <div className="page-content" style={{ padding: '24px 32px' }}>
      <style>{`
        @keyframes calendarDropdownOpen {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes calendarGridFadeIn {
          from { opacity: 0.3; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: 0 }}>All Appointments</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Stat Pill in Single Horizontal Line */}
          <div style={{
            background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 20,
            padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 8,
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}>
            <CalendarIcon size={15} color="#1468EA" />
            <span style={{ fontSize: 12.5, color: '#64748B', fontWeight: 600 }}>
              {activeTab === 'all' ? 'Total Appointments:' : activeTab === 'completed' ? 'Completed:' : 'Cancelled:'}
            </span>
            <span style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>
              {activeTab === 'all' ? totalCount : activeTab === 'completed' ? completedCount : cancelledCount}
            </span>
          </div>

          {/* Interactive Date Calendar Dropdown */}
          <div style={{ position: 'relative' }} ref={datePickerRef}>
            <button
              onClick={() => setShowDatePicker(!showDatePicker)}
              style={{
                background: selectedDate ? '#EFF6FF' : '#FFFFFF',
                border: showDatePicker ? '1.5px solid #1468EA' : selectedDate ? '1.5px solid #BFDBFE' : '1px solid #E2E8F0',
                borderRadius: 20,
                padding: '6px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 12.5,
                fontWeight: 700,
                color: selectedDate ? '#1468EA' : '#334155',
                cursor: 'pointer',
                boxShadow: showDatePicker ? '0 0 0 3px rgba(20, 104, 234, 0.12)' : '0 1px 3px rgba(0,0,0,0.04)',
                transition: 'all 160ms ease'
              }}
              title="Select date to filter appointments"
            >
              <CalendarIcon size={14} color={selectedDate ? '#1468EA' : '#64748B'} />
              <span>{formatButtonLabel(selectedDate)}</span>
              <ChevronDown
                size={14}
                color={selectedDate ? '#1468EA' : '#64748B'}
                style={{
                  transform: showDatePicker ? 'rotate(180deg)' : 'none',
                  transition: 'transform 200ms ease'
                }}
              />
            </button>

            {/* Functional Interactive Calendar Dropdown */}
            {showDatePicker && (() => {
              const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
              const daysInCurrentMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
              const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();
              const today = new Date();

              const prevMonthCells = Array.from({ length: firstDayOfWeek }, (_, i) => ({
                day: daysInPrevMonth - firstDayOfWeek + 1 + i,
                isCurrentMonth: false,
                isPrev: true
              }));

              const currentMonthCells = Array.from({ length: daysInCurrentMonth }, (_, i) => {
                const day = i + 1;
                const isToday =
                  day === today.getDate() &&
                  viewMonth === today.getMonth() &&
                  viewYear === today.getFullYear();
                const isSelected =
                  selectedDate &&
                  day === selectedDate.getDate() &&
                  viewMonth === selectedDate.getMonth() &&
                  viewYear === selectedDate.getFullYear();
                return { day, isCurrentMonth: true, isToday, isSelected };
              });

              const totalCells = prevMonthCells.length + currentMonthCells.length;
              const remainingCells = (7 - (totalCells % 7)) % 7;
              const nextMonthCells = Array.from({ length: remainingCells }, (_, i) => ({
                day: i + 1,
                isCurrentMonth: false,
                isNext: true
              }));

              const allCells = [...prevMonthCells, ...currentMonthCells, ...nextMonthCells];

              return (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16,
                  boxShadow: '0 20px 48px -6px rgba(15, 23, 42, 0.18), 0 0 1px rgba(15, 23, 42, 0.1)',
                  padding: '16px 18px', zIndex: 9999,
                  width: 300, boxSizing: 'border-box',
                  transformOrigin: 'top right',
                  animation: 'calendarDropdownOpen 0.25s cubic-bezier(0.16, 1, 0.3, 1) both'
                }}>
                  {/* Header: Month & Year Switcher Controls */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      style={{
                        width: 30, height: 30, borderRadius: '50%', border: 'none',
                        background: 'transparent', color: '#64748B', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', cursor: 'pointer', transition: 'all 140ms ease'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.color = '#1468EA'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
                      aria-label="Previous month"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                        <select
                          value={viewMonth}
                          onChange={(e) => setViewMonth(Number(e.target.value))}
                          style={{
                            appearance: 'none',
                            WebkitAppearance: 'none',
                            MozAppearance: 'none',
                            background: 'transparent',
                            border: 'none',
                            padding: '4px 18px 4px 6px',
                            fontSize: 14,
                            fontWeight: 800,
                            color: '#0F172A',
                            cursor: 'pointer',
                            outline: 'none',
                            letterSpacing: '-0.2px'
                          }}
                        >
                          {monthNames.map((m, idx) => (
                            <option key={m} value={idx}>{m}</option>
                          ))}
                        </select>
                        <ChevronDown size={12} color="#64748B" style={{ position: 'absolute', right: 2, pointerEvents: 'none' }} />
                      </div>

                      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                        <select
                          value={viewYear}
                          onChange={(e) => setViewYear(Number(e.target.value))}
                          style={{
                            appearance: 'none',
                            WebkitAppearance: 'none',
                            MozAppearance: 'none',
                            background: 'transparent',
                            border: 'none',
                            padding: '4px 18px 4px 6px',
                            fontSize: 14,
                            fontWeight: 800,
                            color: '#0F172A',
                            cursor: 'pointer',
                            outline: 'none',
                            letterSpacing: '-0.2px'
                          }}
                        >
                          {yearList.map((y) => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                        <ChevronDown size={12} color="#64748B" style={{ position: 'absolute', right: 2, pointerEvents: 'none' }} />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextMonth}
                      style={{
                        width: 30, height: 30, borderRadius: '50%', border: 'none',
                        background: 'transparent', color: '#64748B', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', cursor: 'pointer', transition: 'all 140ms ease'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.color = '#1468EA'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
                      aria-label="Next month"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>

                  {/* Weekday Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 6, textAlign: 'center' }}>
                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                      <div key={d} style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', padding: '4px 0' }}>
                        {d}
                      </div>
                    ))}
                  </div>

                  {/* Days Grid */}
                  <div
                    key={`${viewYear}-${viewMonth}`}
                    style={{
                      display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, textAlign: 'center',
                      animation: 'calendarGridFadeIn 0.22s ease'
                    }}
                  >
                    {allCells.map((cell, idx) => {
                      if (!cell.isCurrentMonth) {
                        return (
                          <div
                            key={`other-${idx}`}
                            className="calendar-day-btn"
                            onClick={() => {
                              if (cell.isPrev) {
                                const prevM = viewMonth === 0 ? 11 : viewMonth - 1;
                                const prevY = viewMonth === 0 ? viewYear - 1 : viewYear;
                                handleSelectDay(cell.day, prevM, prevY);
                              } else {
                                const nextM = viewMonth === 11 ? 0 : viewMonth + 1;
                                const nextY = viewMonth === 11 ? viewYear + 1 : viewYear;
                                handleSelectDay(cell.day, nextM, nextY);
                              }
                            }}
                            style={{
                              height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 12, color: '#CBD5E1', cursor: 'pointer', borderRadius: 7
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                          >
                            {cell.day}
                          </div>
                        );
                      }

                      return (
                        <button
                          key={`cur-${cell.day}`}
                          type="button"
                          className="calendar-day-btn"
                          onClick={() => handleSelectDay(cell.day)}
                          style={{
                            height: 30, width: 30, margin: '0 auto', display: 'flex',
                            alignItems: 'center', justifyContent: 'center', fontSize: 12.5,
                            fontWeight: cell.isSelected || cell.isToday ? 700 : 500,
                            borderRadius: 7, border: cell.isSelected ? 'none' : cell.isToday ? '1.5px solid #8B5CF6' : 'none',
                            background: cell.isSelected ? 'linear-gradient(135deg, #1468EA 0%, #8B5CF6 100%)' : cell.isToday ? '#F5F3FF' : 'transparent',
                            color: cell.isSelected ? '#FFFFFF' : cell.isToday ? '#7C3AED' : '#1E293B',
                            cursor: 'pointer', padding: 0,
                            boxShadow: cell.isSelected ? '0 2px 8px rgba(124, 58, 237, 0.35)' : 'none',
                            transform: cell.isSelected ? 'scale(1.04)' : 'none',
                            transition: 'all 120ms ease'
                          }}
                          onMouseEnter={e => {
                            if (!cell.isSelected) e.currentTarget.style.background = '#F1F5F9';
                          }}
                          onMouseLeave={e => {
                            if (!cell.isSelected) {
                              e.currentTarget.style.background = cell.isToday ? '#F5F3FF' : 'transparent';
                            }
                          }}
                        >
                          {cell.day}
                        </button>
                      );
                    })}
                  </div>

                  {/* Footer: Quick Jump Actions */}
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    marginTop: 12, paddingTop: 10, borderTop: '1px solid #F1F5F9'
                  }}>
                    <button
                      type="button"
                      onClick={handleSelectAllDates}
                      style={{
                        border: 'none', background: 'transparent', color: '#64748B',
                        fontSize: 11.5, fontWeight: 700, padding: '4px 8px', borderRadius: 6,
                        cursor: 'pointer', transition: 'all 140ms'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.color = '#0F172A'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
                    >
                      All Dates
                    </button>
                    <button
                      type="button"
                      onClick={handleGoToToday}
                      style={{
                        border: '1px solid #DDD6FE', background: '#F5F3FF', color: '#7C3AED',
                        fontSize: 11.5, fontWeight: 700, padding: '4px 10px', borderRadius: 6,
                        cursor: 'pointer', transition: 'all 140ms'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#EDE9FE'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#F5F3FF'; }}
                    >
                      Today
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Card Table Container */}
      <div className="card">
        {/* Sub-tabs */}
        <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid #E2E8F0', padding: '0 24px' }}>
          {[
            { key: 'all', label: 'All Appointments' },
            { key: 'completed', label: 'Completed' },
            { key: 'cancelled', label: 'Cancelled' }
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              style={{
                padding: '16px 0', border: 'none', background: 'transparent', cursor: 'pointer',
                fontSize: 14, fontWeight: activeTab === t.key ? 700 : 500,
                color: activeTab === t.key ? (t.key === 'cancelled' ? '#475569' : '#1468EA') : '#64748B',
                borderBottom: activeTab === t.key ? `2.5px solid ${t.key === 'cancelled' ? '#64748B' : '#1468EA'}` : '2.5px solid transparent'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #F1F5F9' }}>
          <div className="header-search" style={{ width: 320 }}>
            <Search size={14} className="header-search__icon" />
            <input
              type="text"
              className="header-search__input"
              placeholder="Search patient by name, phone or ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>TIME</th>
                <th>PATIENT</th>
                <th>DOCTOR</th>
                <th>DEPARTMENT</th>
                <th>TYPE</th>
                <th>STATUS</th>
                <th style={{ textAlign: 'right' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppts.map((apt, idx) => (
                <tr key={idx}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, color: apt.status === 'Cancelled' ? '#64748B' : '#1468EA', fontSize: 13 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: apt.status === 'Cancelled' ? '#94A3B8' : apt.status === 'Completed' ? '#8B5CF6' : '#1468EA' }} />
                      {apt.time}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                        {apt.patient.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{apt.patient}</div>
                        <div style={{ fontSize: 11.5, color: '#64748B' }}>{apt.patientMeta}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#F1F5F9', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 11 }}>
                        {apt.doctor.split(' ').slice(-1)[0][0]}
                      </div>
                      <span style={{ fontWeight: 600, color: '#0F172A', fontSize: 13 }}>{apt.doctor}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: 13, color: '#475569', fontWeight: 500 }}>{apt.dept}</span>
                  </td>
                  <td>
                    {renderTypeBadge(apt.type)}
                  </td>
                  <td>
                    <span style={{
                      padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                      display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap',
                      background: apt.status === 'Completed' ? '#F5F3FF' : apt.status === 'Cancelled' ? '#F1F5F9' : apt.status === 'Pending' ? '#FEF3C7' : '#EFF6FF',
                      border: apt.status === 'Completed' ? '1px solid #DDD6FE' : apt.status === 'Cancelled' ? '1px solid #E2E8F0' : apt.status === 'Pending' ? '1px solid #FDE68A' : '1px solid #BFDBFE',
                      color: apt.status === 'Completed' ? '#7C3AED' : apt.status === 'Cancelled' ? '#64748B' : apt.status === 'Pending' ? '#D97706' : '#1468EA'
                    }}>
                      ● {apt.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      onClick={() => {
                        const targetP = (patients || []).find(p => p.id === apt.pIdKey || p.patientId === apt.pIdKey || p.name.toLowerCase() === apt.patient.toLowerCase()) || patients[0];
                        setSelectedPatientId(targetP.id);
                        navigate('/patient-history', { state: { mode: 'detail', patientId: targetP.id } });
                      }}
                      style={{ border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA', padding: '5px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5, transition: 'all 150ms ease' }}
                      title="View Patient Profile & History"
                    >
                      <Eye size={13} /> View Profile
                    </button>
                  </td>
                </tr>
              ))}
              {filteredAppts.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ position: 'relative', width: 140, height: 120, marginBottom: 12 }}>
                        <svg width="140" height="120" viewBox="0 0 160 140" fill="none">
                          <path
                            d="M35 65C20 45 40 18 78 20C116 22 145 48 135 78C125 108 85 118 55 108C25 98 50 85 35 65Z"
                            fill="#F1F5F9"
                            fillOpacity="0.8"
                          />
                          <path d="M52 20V26M49 23H55" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
                          <path d="M125 85V91M122 88H128" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
                          <circle cx="98" cy="20" r="1.5" fill="#CBD5E1" />
                          <circle cx="28" cy="70" r="1.5" fill="#CBD5E1" />
                          <rect x="42" y="32" width="60" height="68" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                          <rect x="52" y="24" width="56" height="72" rx="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
                          <path d="M52 34H62V24" stroke="#94A3B8" strokeWidth="2" fill="#F8FAFC" />
                          <rect x="62" y="38" width="36" height="11" rx="4" stroke="#CBD5E1" strokeWidth="1.5" fill="#FFFFFF" />
                          <circle cx="70" cy="43.5" r="2" fill="#CBD5E1" />
                          <circle cx="78" cy="43.5" r="2" fill="#CBD5E1" />
                          <circle cx="86" cy="43.5" r="2" fill="#CBD5E1" />
                          <rect x="62" y="54" width="36" height="11" rx="4" stroke="#CBD5E1" strokeWidth="1.5" fill="#FFFFFF" />
                          <circle cx="70" cy="59.5" r="2" fill="#CBD5E1" />
                          <circle cx="78" cy="59.5" r="2" fill="#CBD5E1" />
                          <circle cx="86" cy="59.5" r="2" fill="#CBD5E1" />
                          <rect x="62" y="70" width="36" height="11" rx="4" stroke="#CBD5E1" strokeWidth="1.5" fill="#FFFFFF" />
                          <circle cx="70" cy="75.5" r="2" fill="#CBD5E1" />
                          <circle cx="78" cy="75.5" r="2" fill="#CBD5E1" />
                          <circle cx="86" cy="75.5" r="2" fill="#CBD5E1" />
                          <circle cx="102" cy="45" r="17" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.5" />
                          <path d="M114 57L130 73" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
                          <ellipse cx="80" cy="116" rx="35" ry="3" fill="#E2E8F0" />
                        </svg>
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: '#475569', margin: 0 }}>
                        No Data Found
                      </div>
                      <div style={{ fontSize: 12.5, color: '#94A3B8', marginTop: 4, fontWeight: 500 }}>
                        There is no data to show you right now
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
