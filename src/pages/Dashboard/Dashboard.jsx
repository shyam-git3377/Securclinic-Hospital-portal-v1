import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Users, Calendar as CalendarIcon, Stethoscope, Clock, Eye, ChevronDown, ChevronLeft,
  Activity, Video, CheckCircle2, UserCheck, AlertCircle, Phone, User,
  Smile, Check, X, ArrowUpRight, TrendingUp, Sparkles, Filter, ChevronRight,
  Radio, Zap, Building2, PhoneCall, RotateCw
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { toIsoDate } from '../../utils/date';

// Helper: Format short month and day e.g. "17 Sep"
const formatShortMonthDay = (date) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${date.getDate()} ${months[date.getMonth()]}`;
};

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

// Procedural, deterministic Dashboard Data Generator for any calendar date
function getDashboardDataForDate(date) {
  const today = new Date();
  const isToday =
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  // Baseline data for Today (7th Sept 2026 / current date)
  if (isToday) {
    return {
      isToday: true,
      card1: {
        total: 256,
        badgeText: '↑ 12% from yesterday',
        badgeColor: '#1468EA',
        badgeBg: '#EFF6FF',
        surgery: 459,
        consultation: '185',
        diagnosis: '112',
        biopsy: '48',
        bars: [35, 45, 60, 40, 65, 45, 55, 95, 50, 65],
        highlightIdx: 7
      },
      card2: {
        doctors: 18,
        badgeText: '- No change',
        satisfaction: 78
      },
      card3: {
        total: 142,
        pctDone: 72,
        completed: 102,
        upcoming: 40,
        cancelled: 10
      },
      card4: {
        consultations: 26,
        badgeText: '↑ 5% from yesterday',
        pathArea: 'M 10 38 C 45 42, 60 36, 85 34 C 115 32, 130 38, 155 28 C 180 18, 195 14, 212 10 L 212 50 L 10 50 Z',
        pathLine: 'M 10 38 C 45 42, 60 36, 85 34 C 115 32, 130 38, 155 28 C 180 18, 195 14, 212 10',
        nodes: [{ x: 10, y: 38 }, { x: 85, y: 34 }, { x: 155, y: 28 }],
        liveActive: true
      },
      operations: {
        waiting: 24,
        checkedIn: 18,
        inConsult: 12,
        completed: 32
      },
      virtual: {
        waiting: 16,
        live: 8,
        completed: 21
      },
      appointments: [
        { pIdKey: 'P0011', time: '09:00 AM', patient: 'Shyam Sundar', patientMeta: 'PID: P0011 • 32 Yrs', doctor: 'Dr. Rahul Sharma', doctorAvatar: 'S', dept: 'General Physician', type: 'Walk-in', typeColor: '#1468EA', status: 'Live', phone: '+91 63023 28008' },
        { pIdKey: 'P0012', time: '09:20 AM', patient: 'Gowtham', patientMeta: 'PID: P0012 • 28 Yrs', doctor: 'Dr. Vivek Menon', doctorAvatar: 'M', dept: 'Cardiology', type: 'Walk-in', typeColor: '#1468EA', status: 'Live', phone: '+91 97032 05459' },
        { pIdKey: 'P0014', time: '10:00 AM', patient: 'Selva Kumar', patientMeta: 'PID: P0014 • 42 Yrs', doctor: 'Dr. Anjali Mehta', doctorAvatar: 'A', dept: 'Dermatology', type: 'Telephonic', typeColor: '#8B5CF6', status: 'Confirmed', phone: '+91 98405 67890' },
        { pIdKey: 'P0015', time: '10:30 AM', patient: 'Pavithra', patientMeta: 'PID: P0015 • 29 Yrs', doctor: 'Dr. Rahul Sharma', doctorAvatar: 'S', dept: 'General Physician', type: 'AI Agents', typeColor: '#EC4899', status: 'Confirmed', phone: '+91 97901 23456' },
        { pIdKey: 'P0013', time: '11:15 AM', patient: 'Kiran Mehta', patientMeta: 'PID: P0013 • 35 Yrs', doctor: 'Dr. Priya Nair', doctorAvatar: 'P', dept: 'Pediatrics', type: 'Walk-in', typeColor: '#1468EA', status: 'Waiting', phone: '+91 98765 43210' }
      ]
    };
  }

  // Deterministic seed for any selected date
  const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  let s = Math.abs(seed);
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate());

  // Card 1: Patients Today / On Date
  const totalPatients = Math.floor(190 + rand() * 140);
  const pDiff = Math.floor(rand() * 24) - 8;
  const surgeryVal = Math.floor(320 + rand() * 220);
  const consultVal = Math.floor(140 + rand() * 110);
  const diagVal = Math.floor(80 + rand() * 70);
  const biopsyVal = Math.floor(30 + rand() * 40);

  const bars = Array.from({ length: 10 }, () => Math.floor(25 + rand() * 65));
  const maxBarIdx = Math.floor(rand() * 4) + 5;
  bars[maxBarIdx] = Math.floor(88 + rand() * 10);

  // Card 2: Doctors Available
  const doctors = Math.floor(13 + rand() * 11);
  const satisfaction = Math.floor(70 + rand() * 25);
  const docChange = doctors > 18 ? `+${doctors - 18} on duty` : doctors < 18 ? `-${18 - doctors} on leave` : '- Regular';

  // Card 3: Appointments
  const totalApts = Math.floor(105 + rand() * 65);
  const completedApts = isPast ? Math.round(totalApts * (0.85 + rand() * 0.12)) : Math.round(totalApts * (0.45 + rand() * 0.35));
  const remaining = Math.max(0, totalApts - completedApts);
  const upcomingApts = isPast ? 0 : Math.round(remaining * (0.7 + rand() * 0.2));
  const cancelledApts = Math.max(0, remaining - upcomingApts);
  const pctDone = Math.round((completedApts / totalApts) * 100);

  // Card 4: Consultations & Spline Graph
  const consultations = Math.floor(16 + rand() * 22);
  const cDiff = Math.floor(rand() * 18) - 5;

  const y1 = Math.floor(32 + rand() * 14);
  const y2 = Math.floor(26 + rand() * 14);
  const y3 = Math.floor(18 + rand() * 14);
  const y4 = Math.floor(8 + rand() * 12);

  const pathArea = `M 10 ${y1} C 45 ${y1 + 4}, 60 ${y2 + 2}, 85 ${y2} C 115 ${y2 - 2}, 130 ${y3 + 4}, 155 ${y3} C 180 ${y4 + 6}, 195 ${y4 + 2}, 212 ${y4} L 212 50 L 10 50 Z`;
  const pathLine = `M 10 ${y1} C 45 ${y1 + 4}, 60 ${y2 + 2}, 85 ${y2} C 115 ${y2 - 2}, 130 ${y3 + 4}, 155 ${y3} C 180 ${y4 + 6}, 195 ${y4 + 2}, 212 ${y4}`;
  const nodes = [{ x: 10, y: y1 }, { x: 85, y: y2 }, { x: 155, y: y3 }];

  // Operational numbers
  const opWaiting = Math.floor(12 + rand() * 22);
  const opCheckedIn = Math.floor(10 + rand() * 18);
  const opInConsult = Math.floor(6 + rand() * 12);
  const opCompleted = Math.floor(18 + rand() * 26);

  const vWaiting = Math.floor(6 + rand() * 14);
  const vLive = isPast ? 0 : Math.floor(3 + rand() * 9);
  const vCompleted = Math.floor(10 + rand() * 20);

  // Dynamic appointments list for this date
  const doctorPool = [
    { name: 'Dr. Rahul Sharma', avatar: 'S', dept: 'General Physician' },
    { name: 'Dr. Vivek Menon', avatar: 'M', dept: 'Cardiology' },
    { name: 'Dr. Anjali Mehta', avatar: 'A', dept: 'Dermatology' },
    { name: 'Dr. Priya Nair', avatar: 'P', dept: 'Pediatrics' },
    { name: 'Dr. Rajesh Kannan', avatar: 'R', dept: 'Neurology' },
    { name: 'Dr. Meenakshi Sundaram', avatar: 'M', dept: 'Orthopedics' },
    { name: 'Dr. Arjun Patel', avatar: 'A', dept: 'Cardiology' },
    { name: 'Dr. Kavita Singh', avatar: 'K', dept: 'Gynecology' },
    { name: 'Dr. Riya Joshi', avatar: 'R', dept: 'Pediatrics' }
  ];

  const patientPool = [
    { name: 'Shyam Sundar', pId: 'P0011', meta: 'PID: P0011 • 32 Yrs', phone: '+91 63023 28008' },
    { name: 'Gowtham', pId: 'P0012', meta: 'PID: P0012 • 28 Yrs', phone: '+91 97032 05459' },
    { name: 'Kiran Mehta', pId: 'P0013', meta: 'PID: P0013 • 35 Yrs', phone: '+91 98765 43210' },
    { name: 'Selva Kumar', pId: 'P0014', meta: 'PID: P0014 • 42 Yrs', phone: '+91 98405 67890' },
    { name: 'Pavithra', pId: 'P0015', meta: 'PID: P0015 • 29 Yrs', phone: '+91 97901 23456' },
    { name: 'Nina', pId: 'P0016', meta: 'PID: P0016 • 26 Yrs', phone: '+91 98112 34567' },
    { name: 'Abdul', pId: 'P0017', meta: 'PID: P0017 • 22 Yrs', phone: '+91 98223 45678' },
    { name: 'Mahesh', pId: 'P0018', meta: 'PID: P0018 • 39 Yrs', phone: '+91 98334 56789' },
    { name: 'Sneha Roy', pId: 'P0019', meta: 'PID: P0019 • 28 Yrs', phone: '+91 98445 67890' },
    { name: 'Ramesh Verma', pId: 'P0020', meta: 'PID: P0020 • 51 Yrs', phone: '+91 98556 78901' },
    { name: 'Divya Nair', pId: 'P0021', meta: 'PID: P0021 • 38 Yrs', phone: '+91 98667 89012' },
    { name: 'Rajesh Kannan', pId: 'P0022', meta: 'PID: P0022 • 45 Yrs', phone: '+91 98778 90123' },
    { name: 'Meenakshi', pId: 'P0023', meta: 'PID: P0023 • 34 Yrs', phone: '+91 98889 01234' },
    { name: 'Anjali Sharma', pId: 'P0024', meta: 'PID: P0024 • 31 Yrs', phone: '+91 98990 12345' },
    { name: 'Vivek Menon', pId: 'P0025', meta: 'PID: P0025 • 40 Yrs', phone: '+91 98101 23456' },
    { name: 'Priya Nair', pId: 'P0026', meta: 'PID: P0026 • 29 Yrs', phone: '+91 98212 34567' },
    { name: 'Arjun Patel', pId: 'P0027', meta: 'PID: P0027 • 44 Yrs', phone: '+91 98323 45678' }
  ];

  const times = [
    '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:15 AM',
    '10:45 AM', '11:15 AM', '11:45 AM', '12:15 PM', '12:45 PM',
    '01:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
    '04:00 PM', '04:30 PM'
  ];
  const types = [
    { type: 'Walk-in', color: '#1468EA' },
    { type: 'Telephonic', color: '#8B5CF6' },
    { type: 'AI Agents', color: '#EC4899' },
    { type: 'Walk-in', color: '#1468EA' }
  ];

  // Exactly 17 records: 13 Completed, 3 Cancelled, 1 Upcoming (interleaved chronologically)
  const statuses = [
    'Completed', // 08:30 AM
    'Cancelled', // 09:00 AM
    'Completed', // 09:30 AM
    'Completed', // 10:00 AM
    'Cancelled', // 10:15 AM
    'Completed', // 10:45 AM
    'Completed', // 11:15 AM
    'Completed', // 11:45 AM
    'Completed', // 12:15 PM
    'Completed', // 12:45 PM
    'Cancelled', // 01:30 PM
    'Completed', // 02:00 PM
    'Completed', // 02:30 PM
    'Completed', // 03:00 PM
    'Completed', // 03:30 PM
    'Upcoming',  // 04:00 PM
    'Completed'  // 04:30 PM
  ];

  const aptCount = 17;
  const apts = [];
  for (let i = 0; i < aptCount; i++) {
    const pIdx = i % patientPool.length;
    const dIdx = i % doctorPool.length;
    const tIdx = i % types.length;
    const p = patientPool[pIdx];
    const d = doctorPool[dIdx];
    const tp = types[tIdx];
    const status = statuses[i];

    apts.push({
      pIdKey: p.pId,
      time: times[i % times.length],
      patient: p.name,
      patientMeta: p.meta,
      doctor: d.name,
      doctorAvatar: d.avatar,
      dept: d.dept,
      type: tp.type,
      typeColor: tp.color,
      status: status,
      phone: p.phone
    });
  }

  return {
    isToday: false,
    card1: {
      total: totalPatients,
      badgeText: pDiff >= 0 ? `↑ ${pDiff}% from prev day` : `↓ ${Math.abs(pDiff)}% from prev day`,
      badgeColor: pDiff >= 0 ? '#1468EA' : '#64748B',
      badgeBg: pDiff >= 0 ? '#EFF6FF' : '#F1F5F9',
      surgery: surgeryVal,
      consultation: consultVal,
      diagnosis: diagVal,
      biopsy: biopsyVal,
      bars: bars,
      highlightIdx: maxBarIdx
    },
    card2: {
      doctors: doctors,
      badgeText: docChange,
      satisfaction: satisfaction
    },
    card3: {
      total: totalApts,
      pctDone: pctDone,
      completed: completedApts,
      upcoming: upcomingApts,
      cancelled: cancelledApts
    },
    card4: {
      consultations: consultations,
      badgeText: cDiff >= 0 ? `↑ ${cDiff}% from prev day` : `↓ ${Math.abs(cDiff)}% from prev day`,
      pathArea: pathArea,
      pathLine: pathLine,
      nodes: nodes,
      liveActive: !isPast
    },
    operations: {
      waiting: opWaiting,
      checkedIn: opCheckedIn,
      inConsult: opInConsult,
      completed: opCompleted
    },
    virtual: {
      waiting: vWaiting,
      live: vLive,
      completed: vCompleted
    },
    appointments: apts
  };
}

export default function Dashboard() {
  const navigate = useNavigate();
  const outletCtx = useOutletContext() || {};
  const headerSearch = String(outletCtx.searchValue || '').trim().toLowerCase();
  const { appointments, currentUser, patients, doctors, patientRecords, setSelectedPatientId } = usePortal();

  // Helper: Determine dynamic time-of-day greeting & 3D icon period based on current IST hour
  const getTimeOfDayDetails = () => {
    const hourStr = new Date().toLocaleTimeString('en-US', {
      timeZone: 'Asia/Kolkata',
      hour12: false,
      hour: 'numeric'
    });
    const hour = parseInt(hourStr, 10);

    // Morning: 5:00 AM - 11:59 AM (Sunrise / Sun as birth)
    if (hour >= 5 && hour < 12) {
      return {
        period: 'morning',
        greeting: 'Good Morning',
        title: 'Good Morning • Sunrise'
      };
    }
    // Afternoon: 12:00 PM - 4:59 PM (Full sun)
    if (hour >= 12 && hour < 17) {
      return {
        period: 'afternoon',
        greeting: 'Good Afternoon',
        title: 'Good Afternoon • Full Sun'
      };
    }
    // Evening: 5:00 PM - 8:59 PM (Sun close to sunset)
    if (hour >= 17 && hour < 21) {
      return {
        period: 'evening',
        greeting: 'Good Evening',
        title: 'Good Evening • Sunset'
      };
    }
    // Night: 9:00 PM - 4:59 AM (Half moon)
    return {
      period: 'night',
      greeting: 'Good Night',
      title: 'Good Night • Half Moon'
    };
  };

  const [timeDetails, setTimeDetails] = useState(getTimeOfDayDetails);

  // Real-time Live Indian Standard Time (IST) Clock
  const [currentTime, setCurrentTime] = useState(() => {
    return new Date().toLocaleTimeString('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  });

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }));
      setTimeDetails(getTimeOfDayDetails());
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Real-time Current Date State
  const [selectedDateObj, setSelectedDateObj] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef(null);

  // Helper: Format date with ordinal suffix e.g. "Monday, 7th September 2026"
  const formatFullDate = (date) => {
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const dayName = daysOfWeek[date.getDay()];
    const day = date.getDate();
    const monthName = months[date.getMonth()];
    const year = date.getFullYear();

    const suffix = (d) => {
      if (d > 3 && d < 21) return 'th';
      switch (d % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
      }
    };

    return `${dayName}, ${day}${suffix(day)} ${monthName} ${year}`;
  };

  // Calendar navigation state (month 0-11, year)
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());

  // Sync calendar view month/year when opening dropdown
  useEffect(() => {
    if (showDatePicker) {
      setViewMonth(selectedDateObj.getMonth());
      setViewYear(selectedDateObj.getFullYear());
    }
  }, [showDatePicker, selectedDateObj]);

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

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const yearList = Array.from({ length: 15 }, (_, i) => 2022 + i);

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const handleSelectDay = (day, m = viewMonth, y = viewYear) => {
    const newDate = new Date(y, m, day);
    setSelectedDateObj(newDate);
    setSelectedDay(day);
    setShowDatePicker(false);
  };

  const handleGoToToday = (e) => {
    e.stopPropagation();
    const today = new Date();
    setSelectedDateObj(today);
    setSelectedDay(today.getDate());
    setViewMonth(today.getMonth());
    setViewYear(today.getFullYear());
    setShowDatePicker(false);
  };

  // Merge live PostgreSQL counts and appointments onto the dashboard layout for the selected date
  const dayData = useMemo(() => {
    const base = getDashboardDataForDate(selectedDateObj);
    const pad = (n) => String(n).padStart(2, '0');
    const selectedIso = `${selectedDateObj.getFullYear()}-${pad(selectedDateObj.getMonth() + 1)}-${pad(selectedDateObj.getDate())}`;

    const liveForDate = (appointments || []).filter(a => toIsoDate(a.date) === selectedIso);
    const mappedLive = liveForDate.map((apt) => {
      const matched = (patients || []).find(p => p.id === apt.patientId || p.patientId === apt.patientId || p.name === apt.patient);
      const pIdKey = matched?.id || apt.patientId || 'P0011';
      const age = matched?.age || apt.age || '';
      return {
        id: apt.id,
        pIdKey,
        time: apt.time || '09:30 AM',
        patient: apt.patient || matched?.name || 'Patient',
        patientMeta: `PID: ${pIdKey}${age ? ` • ${age} Yrs` : ''}`,
        doctor: apt.doctor || 'Dr. Arjun Patel',
        dept: apt.department || apt.dept || 'General Medicine',
        type: apt.type || 'Consultation',
        status: apt.status || 'Confirmed',
        phone: apt.phone || matched?.phone || '',
      };
    });

    const filteredLive = headerSearch
      ? mappedLive.filter(a =>
          a.patient.toLowerCase().includes(headerSearch) ||
          a.doctor.toLowerCase().includes(headerSearch) ||
          a.dept.toLowerCase().includes(headerSearch) ||
          a.pIdKey.toLowerCase().includes(headerSearch)
        )
      : mappedLive;

    const totalApts = liveForDate.length;
    const completedApts = liveForDate.filter(a => a.status === 'Completed').length;
    const cancelledApts = liveForDate.filter(a => a.status === 'Cancelled').length;
    const upcomingApts = Math.max(0, totalApts - completedApts - cancelledApts);
    const pctDone = totalApts > 0 ? Math.round((completedApts / totalApts) * 100) : 0;

    const allApts = appointments || [];
    const allRecs = Object.values(patientRecords || {});
    const allTreatments = allRecs.flatMap(r => r?.treatments || []);
    const allMedicalRecords = allRecs.flatMap(r => r?.medicalRecords || []);
    const allPrescriptions = allRecs.flatMap(r => r?.prescriptions || []);

    const hasKeyword = (text, words) => {
      const lower = String(text || '').toLowerCase();
      return words.some(w => lower.includes(w));
    };

    const surgeryCount =
      allApts.filter(a => hasKeyword(`${a.type} ${a.notes} ${a.reason}`, ['surgery', 'surgical', 'operation'])).length +
      allTreatments.filter(t => hasKeyword(`${t.name} ${t.condition} ${t.notes} ${t.treatmentNotes}`, ['surgery', 'surgical', 'operation'])).length;

    const biopsyCount =
      allApts.filter(a => hasKeyword(`${a.type} ${a.notes} ${a.reason}`, ['biopsy'])).length +
      allTreatments.filter(t => hasKeyword(`${t.name} ${t.condition} ${t.notes} ${t.treatmentNotes}`, ['biopsy'])).length +
      allMedicalRecords.filter(m => hasKeyword(`${m.title} ${m.category} ${m.summary} ${m.notes}`, ['biopsy'])).length;

    const diagnosisCount =
      allMedicalRecords.length +
      allPrescriptions.filter(rx => Boolean(rx.diagnosis)).length;

    const consultationCount = allApts.filter(a =>
      !hasKeyword(`${a.type} ${a.notes} ${a.reason}`, ['surgery', 'surgical', 'operation', 'biopsy'])
    ).length;

    return {
      ...base,
      card1: {
        ...base.card1,
        total: (patients || []).length,
        surgery: surgeryCount,
        consultation: String(consultationCount),
        diagnosis: String(diagnosisCount),
        biopsy: String(biopsyCount),
      },
      card2: {
        ...base.card2,
        doctors: (doctors || []).filter(d => d.status !== 'Inactive').length,
      },
      card3: {
        ...base.card3,
        total: totalApts,
        completed: completedApts,
        upcoming: upcomingApts,
        cancelled: cancelledApts,
        pctDone,
      },
      appointments: filteredLive,
    };
  }, [selectedDateObj, appointments, patients, doctors, patientRecords, headerSearch]);
  const isToday = dayData.isToday;

  // Page animation trigger - runs on page mount and on every date change
  const [isAnimated, setIsAnimated] = useState(false);
  useEffect(() => {
    setIsAnimated(false);
    const timer = setTimeout(() => {
      setIsAnimated(true);
    }, 40);
    return () => clearTimeout(timer);
  }, [selectedDateObj]);

  // Counter animation for Card 3 segmented bar numbers
  const [aptCounts, setAptCounts] = useState({ completed: 0, upcoming: 0, cancelled: 0 });
  useEffect(() => {
    setAptCounts({ completed: 0, upcoming: 0, cancelled: 0 });
    let frameId;
    const duration = 850;
    const startTime = performance.now();
    const targetComp = dayData.card3.completed;
    const targetUp = dayData.card3.upcoming;
    const targetCanc = dayData.card3.cancelled;

    const updateCounter = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      setAptCounts({
        completed: Math.round(ease * targetComp),
        upcoming: Math.round(ease * targetUp),
        cancelled: Math.round(ease * targetCanc)
      });

      if (progress < 1) {
        frameId = requestAnimationFrame(updateCounter);
      }
    };

    const timer = setTimeout(() => {
      frameId = requestAnimationFrame(updateCounter);
    }, 60);

    return () => {
      clearTimeout(timer);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [selectedDateObj, dayData.card3.completed, dayData.card3.upcoming, dayData.card3.cancelled]);

  // Appoint Requests state for right-side interactive panel
  const [requestsList, setRequestsList] = useState([
    { id: 1, name: 'Jane Cooper', type: 'Individual consultations', date: '02 Apr, 10:00 am', avatar: 'JC' },
    { id: 2, name: 'Albert Flores', type: 'Individual consultations', date: '04 Apr, 09:00 am', avatar: 'AF' },
    { id: 3, name: 'Kiran Mehta', type: 'General Checkup', date: '05 Apr, 11:30 am', avatar: 'KM' }
  ]);

  const [toastMessage, setToastMessage] = useState(null);

  const handleAcceptRequest = (req) => {
    setRequestsList(prev => prev.filter(r => r.id !== req.id));
    setToastMessage(`Appointment request accepted for ${req.name}!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDeclineRequest = (req) => {
    setRequestsList(prev => prev.filter(r => r.id !== req.id));
    setToastMessage(`Appointment request declined for ${req.name}.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleViewPatient = (apt) => {
    const target = patients.find(p => p.patientId === apt.pIdKey || p.id === apt.pIdKey || p.name.toLowerCase() === apt.patient.toLowerCase());
    if (target) {
      setSelectedPatientId(target.id || target.patientId);
    } else {
      setSelectedPatientId(apt.pIdKey || 'P0011');
    }
    navigate('/patient-history');
  };

  // Speedometer calculation based on dynamic satisfaction percentage
  const gaugePercent = dayData.card2.satisfaction;
  const gaugeTicks = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => {
      const fraction = i / 27; // 0 to 1
      const angle = 180 + fraction * 180; // 180° (left) to 360° (right)
      const isLit = fraction * 100 <= gaugePercent;
      return { angle, isLit };
    });
  }, [gaugePercent]);

  return (
    <div className="page-content" style={{ padding: '24px 32px', background: '#F8FAFC', minHeight: '100vh' }}>
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed', top: 24, right: 32, zIndex: 9999,
          background: '#0F172A', color: '#FFFFFF', padding: '10px 18px', borderRadius: 30,
          boxShadow: '0 10px 30px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: 10,
          fontSize: 13, fontWeight: 600, animation: 'fadeIn 200ms ease'
        }}>
          <CheckCircle2 size={16} color="#7C3AED" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Dynamic Keyframes & Global Transitions */}
      <style>{`
        @keyframes dashCardEnter {
          0% { opacity: 0; transform: translateY(18px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes calendarDropdownOpen {
          0% {
            opacity: 0;
            transform: translateY(-10px) scale(0.92);
            filter: blur(3px);
          }
          65% {
            opacity: 1;
            transform: translateY(2px) scale(1.015);
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0px);
          }
        }
        @keyframes calendarGridFadeIn {
          0% {
            opacity: 0;
            transform: translateY(4px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes selectedDayPulse {
          0% {
            box-shadow: 0 0 0 0 rgba(20, 104, 234, 0.45);
          }
          70% {
            box-shadow: 0 0 0 6px rgba(20, 104, 234, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(20, 104, 234, 0);
          }
        }
        .calendar-day-btn {
          transition: all 160ms cubic-bezier(0.16, 1, 0.3, 1) !important;
        }
        .calendar-day-btn:hover {
          transform: scale(1.12);
        }
        .calendar-day-btn:active {
          transform: scale(0.92);
        }
        @keyframes sweepGaugeArrow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(140.4deg); }
        }
        @keyframes radarPing {
          0% { transform: scale(0.8); opacity: 0.8; }
          50% { transform: scale(2); opacity: 0; }
          100% { transform: scale(0.8); opacity: 0; }
        }
        .dash-card {
          background: #FFFFFF;
          border: 1.5px solid #E0E7FF;
          border-radius: 16px;
          box-shadow: 0 4px 20px -4px rgba(20, 104, 234, 0.04);
          transition: all 250ms cubic-bezier(0.16, 1, 0.3, 1);
        }
        .dash-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 28px -6px rgba(20, 104, 234, 0.09), 0 0 0 1px rgba(199, 210, 254, 0.4);
          border-color: #BFDBFE;
        }
        .two-color-bar-col {
          transition: all 180ms ease;
        }
        .two-color-bar-col:hover {
          transform: scaleY(1.06);
          filter: brightness(1.08);
        }
        .op-line-item {
          display: flex;
          align-items: center;
          gap: 6px;
          background: transparent !important;
          cursor: pointer;
          padding: 2px 4px;
          border-radius: 16px;
          transition: all 180ms ease;
          flex-shrink: 0;
        }
        .op-line-item:hover {
          background: transparent !important;
        }
        .op-circle-badge {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 800;
          flex-shrink: 0;
          cursor: pointer;
          box-sizing: border-box;
          transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 220ms cubic-bezier(0.16, 1, 0.3, 1), filter 220ms ease;
        }
        .op-line-item:hover .op-circle-badge,
        .op-circle-badge:hover {
          transform: scale(1.18) translateY(-2px) !important;
          filter: brightness(1.05);
        }
        .badge-blue {
          background: #EFF6FF;
          color: #1468EA;
          border: 1.5px solid #BFDBFE;
        }
        .op-line-item:hover .badge-blue,
        .badge-blue:hover {
          box-shadow: 0 4px 14px rgba(20, 104, 234, 0.35);
          border-color: #60A5FA;
        }
        .badge-slate {
          background: #F8FAFC;
          color: #334155;
          border: 1.5px solid #E2E8F0;
        }
        .op-line-item:hover .badge-slate,
        .badge-slate:hover {
          background: #FFFFFF;
          color: #0F172A;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.12);
          border-color: #94A3B8;
        }
        .badge-purple {
          background: #F5F3FF;
          color: #7C3AED;
          border: 1.5px solid #DDD6FE;
        }
        .op-line-item:hover .badge-purple,
        .badge-purple:hover {
          box-shadow: 0 4px 14px rgba(124, 58, 237, 0.35);
          border-color: #A78BFA;
        }
        .badge-green {
          background: #F5F3FF;
          color: #7C3AED;
          border: 1px solid #DDD6FE;
        }
        .op-line-item:hover .badge-green,
        .badge-green:hover {
          box-shadow: 0 4px 14px rgba(124, 58, 237, 0.2);
          border-color: #C4B5FD;
        }
        .op-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #64748B;
          white-space: nowrap;
          transition: color 180ms ease;
          user-select: none;
        }
        .op-line-item:hover .op-label {
          color: #0F172A;
        }
        .op-line-item:hover .op-label.text-green,
        .op-label.text-green {
          color: #7C3AED;
          font-weight: 700;
        }
        .date-ribbon-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          flex-shrink: 0;
          transition: all 180ms cubic-bezier(0.16, 1, 0.3, 1);
          user-select: none;
        }
        .date-ribbon-btn:hover:not(.date-ribbon-btn--active) {
          background: #EFF6FF !important;
          color: #1468EA !important;
          border-color: #BFDBFE !important;
          transform: translateY(-2px);
        }
        .date-ribbon-btn--active {
          background: #1468EA !important;
          color: #FFFFFF !important;
          font-weight: 800 !important;
          box-shadow: 0 4px 14px rgba(20, 104, 234, 0.35) !important;
          transform: scale(1.08);
        }
        .date-ribbon-nav-btn {
          border: none;
          background: #F8FAFC;
          color: #64748B;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 13px;
          flex-shrink: 0;
          transition: all 150ms ease;
        }
        .date-ribbon-nav-btn:hover {
          background: #EFF6FF;
          color: #1468EA;
          transform: scale(1.08);
        }
      `}</style>

      {/* Top Welcome & Header Controls */}
      <div style={{
        position: 'relative',
        zIndex: showDatePicker ? 200 : 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24,
        animation: 'dashCardEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both'
      }}>
        <div>
          <h1 style={{
            fontSize: 26,
            fontWeight: 800,
            color: '#0F172A',
            margin: 0,
            letterSpacing: '-0.5px'
          }}>
            {timeDetails.greeting}, {currentUser?.name?.split(' ')[0] || 'Rahul'}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 4 }}>
            <span className="dashboard-animated-clock" style={{ fontSize: 22, fontWeight: 800, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.3px' }}>
              {currentTime}
            </span>
            <div style={{ position: 'relative', zIndex: 210 }} ref={datePickerRef}>
              <button
                onClick={() => setShowDatePicker(!showDatePicker)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '7px 14px',
                  background: '#FFFFFF', border: showDatePicker ? '1.5px solid #1468EA' : '1px solid #E2E8F0', borderRadius: 10,
                  fontSize: 13, fontWeight: 700, color: '#334155', cursor: 'pointer',
                  boxShadow: showDatePicker ? '0 0 0 3px rgba(20, 104, 234, 0.12)' : '0 2px 6px rgba(0,0,0,0.03)',
                  transition: 'all 160ms ease'
                }}
              >
                <CalendarIcon size={14} color="#1468EA" />
                {formatFullDate(selectedDateObj)}
                <ChevronDown size={14} color="#64748B" style={{ transform: showDatePicker ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }} />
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
                    day === selectedDateObj.getDate() &&
                    viewMonth === selectedDateObj.getMonth() &&
                    viewYear === selectedDateObj.getFullYear();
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
                    position: 'absolute', top: 'calc(100% + 8px)', left: 0,
                    background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 14,
                    boxShadow: '0 20px 48px -6px rgba(15, 23, 42, 0.18), 0 0 1px rgba(15, 23, 42, 0.1)',
                    padding: '16px 18px', zIndex: 9999,
                    width: 290, boxSizing: 'border-box',
                    transformOrigin: 'top left',
                    animation: 'calendarDropdownOpen 0.28s cubic-bezier(0.16, 1, 0.3, 1) both'
                  }}>
                    {/* Header: Plain & Seamless Month & Year Switcher Controls */}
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

                      {/* Plain, seamless typographic Month and Year switcher without box borders */}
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
                              animation: cell.isSelected ? 'selectedDayPulse 2.2s infinite' : 'none',
                              transform: cell.isSelected ? 'scale(1.04)' : 'none'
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

                    {/* Footer: Quick "Today" jump button */}
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      marginTop: 12, paddingTop: 10, borderTop: '1px solid #F1F5F9'
                    }}>
                      <span style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>
                        {formatFullDate(selectedDateObj).split(',')[1]}
                      </span>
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
      </div>

      {/* TOP ROW: 4 Hybrid Analytical Metric Cards with Open Animations */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18, marginBottom: 24 }}>
        
        {/* CARD 1: Patients Today with EXACTLY 2 COLOURS & Realtime Animated Bars */}
        <div
          className="dash-card"
          onClick={() => navigate('/patient-history')}
          title="View Patient History"
          style={{
            padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            animation: 'dashCardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.05s both',
            cursor: 'pointer'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={16} />
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>
                {isToday ? 'Patients Today' : `Patients (${formatShortMonthDay(selectedDateObj)})`}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 14 }}>
              <span style={{ fontSize: 30, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.5px' }}>
                {dayData.card1.total}
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: dayData.card1.badgeColor, background: dayData.card1.badgeBg, border: '1px solid #DBEAFE', padding: '2px 8px', borderRadius: 12 }}>
                {dayData.card1.badgeText}
              </span>
            </div>

            {/* Treatment Categories Legend */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 12, fontSize: 11, color: '#64748B', fontWeight: 600 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#1468EA' }} /> Surgery ({dayData.card1.surgery})
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#2563EB' }} /> Consultation ({dayData.card1.consultation})
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#3B82F6' }} /> Diagnosis ({dayData.card1.diagnosis})
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#60A5FA' }} /> Biopsy ({dayData.card1.biopsy})
              </div>
            </div>
          </div>

          {/* Animated Vertical Bar Chart with Dynamic Heights on Date Change */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 48, marginTop: 14 }}>
            {dayData.card1.bars.map((h, i) => (
              <div
                key={i}
                className="bar-item"
                style={{
                  flex: 1,
                  height: isAnimated ? `${h}%` : '0%',
                  background: i === dayData.card1.highlightIdx ? 'linear-gradient(180deg, #1468EA 0%, #3B82F6 100%)' : '#EFF6FF',
                  borderRadius: 4,
                  cursor: 'pointer',
                  transition: `height 0.75s cubic-bezier(0.16, 1, 0.3, 1) ${0.12 + i * 0.04}s, background 0.3s ease`
                }}
                title={`Count: ${Math.round(h * 4.5)}`}
              />
            ))}
          </div>
        </div>

        {/* CARD 2: Doctors Available / Satisfaction rate (Gauge Animation on Open) */}
        <div
          className="dash-card"
          onClick={() => navigate('/doctors')}
          title="View Doctors Directory"
          style={{
            padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            animation: 'dashCardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.12s both',
            cursor: 'pointer'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Stethoscope size={16} />
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Doctors Available</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 14 }}>
              <span style={{ fontSize: 30, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.5px' }}>
                {dayData.card2.doctors}
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#1468EA', background: '#EFF6FF', border: '1px solid #DBEAFE', padding: '2px 8px', borderRadius: 12 }}>
                {dayData.card2.badgeText}
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#1468EA', marginLeft: 'auto' }}>
                {dayData.card2.satisfaction}% Satisfied
              </span>
            </div>
          </div>

          {/* Speedometer Radial Gauge SVG with Animated Arrow & Progressive Range Fill */}
          <div style={{ position: 'relative', width: 190, height: 92, margin: '4px auto 0 auto', display: 'flex', justifyContent: 'center' }}>
            <svg width="190" height="92" viewBox="0 0 190 92" style={{ overflow: 'visible' }}>
              {/* Radial Arch Ticks with Progressive Blue Range Illumination */}
              {gaugeTicks.map((t, idx) => {
                const rad = (t.angle * Math.PI) / 180;
                const x1 = 95 + 44 * Math.cos(rad);
                const y1 = 80 + 44 * Math.sin(rad);
                const x2 = 95 + 58 * Math.cos(rad);
                const y2 = 80 + 58 * Math.sin(rad);
                const fillDelay = t.isLit ? 0.12 + (idx / 21) * 0.95 : 0;
                const tickColor = idx > 14 ? '#3B82F6' : '#1468EA';
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isAnimated && t.isLit ? tickColor : '#E2E8F0'}
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    style={{
                      transition: t.isLit ? `stroke 0.22s ease ${fillDelay}s` : 'none'
                    }}
                  />
                );
              })}

              {/* Clean Numerical Scale Labels OUTSIDE the arch with plenty of breathing room */}
              <text x="22" y="84" fontSize="8.5" fontWeight="600" fill="#94A3B8" textAnchor="middle">0</text>
              <text x="52" y="26" fontSize="8.5" fontWeight="600" fill="#94A3B8" textAnchor="middle">35</text>
              <text x="95" y="12" fontSize="9" fontWeight="700" fill="#94A3B8" textAnchor="middle">50</text>
              <text x="138" y="26" fontSize="8.5" fontWeight="600" fill="#94A3B8" textAnchor="middle">65</text>
              <text x="165" y="52" fontSize="8.5" fontWeight="600" fill="#94A3B8" textAnchor="middle">85</text>
              <text x="168" y="84" fontSize="8.5" fontWeight="600" fill="#94A3B8" textAnchor="middle">100</text>

              {/* Animated Arrow Pointer sweeping clockwise to dynamic satisfaction percentage */}
              <g style={{
                transformOrigin: '95px 80px',
                transform: isAnimated ? `rotate(${(gaugePercent / 100) * 180}deg)` : 'rotate(0deg)',
                transition: 'transform 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.12s'
              }}>
                {/* Tapered arrow pointer */}
                <path
                  d="M 95 77 L 50 79 L 44 80 L 50 81 L 95 83 Z"
                  fill="#0F172A"
                />
              </g>

              {/* Center Pivot Circle */}
              <circle cx="95" cy="80" r="6.5" fill="#0F172A" />
              <circle cx="95" cy="80" r="2.5" fill="#FFFFFF" />
            </svg>
          </div>
        </div>

        {/* CARD 3: Overall Today's Appointments / Total Patients (Segmented Bar) */}
        <div
          className="dash-card"
          onClick={() => navigate('/appointments')}
          title="View Appointments"
          style={{
            padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            animation: 'dashCardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.19s both',
            cursor: 'pointer'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: '#EFF6FF', color: '#1468EA', border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <CalendarIcon size={15} />
              </div>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>
                {isToday ? "Today's Appointments" : `Appointments (${formatShortMonthDay(selectedDateObj)})`}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 14 }}>
              <span style={{ fontSize: 30, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.5px' }}>
                {dayData.card3.total}
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#1468EA', background: '#EFF6FF', border: '1px solid #DBEAFE', padding: '2px 8px', borderRadius: 12 }}>
                {dayData.card3.pctDone}% Done
              </span>
            </div>

            {/* Counts breakdown row */}
            <div style={{ display: 'flex', marginTop: 12, marginBottom: 6, fontSize: 11, color: '#64748B', fontWeight: 600 }}>
              <div style={{ flex: Math.max(1, dayData.card3.completed), paddingRight: 6 }}>
                Completed
              </div>
              <div style={{ flex: Math.max(1, dayData.card3.upcoming), paddingLeft: 6, paddingRight: 6 }}>
                Upcoming
              </div>
              <div style={{ flex: Math.max(1, dayData.card3.cancelled), paddingLeft: 6 }}>
                Cancelled
              </div>
            </div>

            {/* Dynamic Numeric values matching Segmented Bar */}
            <div style={{ display: 'flex', marginBottom: 12 }}>
              {/* Completed */}
              <div style={{ flex: Math.max(1, dayData.card3.completed), paddingRight: 6, transition: 'flex 0.5s ease' }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.3px' }}>
                  {aptCounts.completed}
                </span>
              </div>
              {/* Upcoming */}
              <div style={{ flex: Math.max(1, dayData.card3.upcoming), paddingLeft: 6, paddingRight: 6, transition: 'flex 0.5s ease' }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.3px' }}>
                  {aptCounts.upcoming}
                </span>
              </div>
              {/* Cancelled */}
              <div style={{ flex: Math.max(1, dayData.card3.cancelled), paddingLeft: 6, transition: 'flex 0.5s ease' }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.3px' }}>
                  {aptCounts.cancelled}
                </span>
              </div>
            </div>

            {/* Segmented Bar with Expansion on Open */}
            <div style={{
              display: 'flex', height: 14, borderRadius: 10, overflow: 'hidden', gap: 2,
              transform: isAnimated ? 'scaleX(1)' : 'scaleX(0)',
              transformOrigin: 'left',
              transition: 'transform 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.25s'
            }}>
              <div style={{ flex: Math.max(1, dayData.card3.completed), background: 'linear-gradient(90deg, #1468EA, #2563EB)', borderRadius: '6px 0 0 6px', transition: 'flex 0.5s ease' }} title={`Completed: ${aptCounts.completed}`} />
              <div style={{ flex: Math.max(1, dayData.card3.upcoming), background: '#60A5FA', transition: 'flex 0.5s ease' }} title={`Upcoming: ${aptCounts.upcoming}`} />
              <div style={{ flex: Math.max(1, dayData.card3.cancelled), background: '#CBD5E1', borderRadius: '0 6px 6px 0', transition: 'flex 0.5s ease' }} title={`Cancelled: ${aptCounts.cancelled}`} />
            </div>
          </div>
        </div>

        {/* CARD 4: Live Consultations / Total Appointment (Spline Sparkline Drawing Animation) */}
        <div
          className="dash-card"
          onClick={() => navigate('/all-appointments')}
          title="View All Appointments & Consultations"
          style={{
            padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            animation: 'dashCardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.26s both',
            cursor: 'pointer'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: '#EFF6FF', color: '#1468EA', border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Video size={16} />
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>
                {isToday ? 'Live Consultations' : `Consultations (${formatShortMonthDay(selectedDateObj)})`}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 14 }}>
              <span style={{ fontSize: 30, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.5px' }}>
                {dayData.card4.consultations}
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#1468EA', background: '#EFF6FF', border: '1px solid #DBEAFE', padding: '2px 8px', borderRadius: 12 }}>
                {dayData.card4.badgeText}
              </span>
            </div>
          </div>

          {/* Modern Spline Line Graph with Gradient Area & Live Node Indicator */}
          <div style={{ marginTop: 10 }}>
            <div style={{ position: 'relative', width: '100%', height: 52 }}>
              <svg width="100%" height="52" viewBox="0 0 220 52" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
                <defs>
                  <linearGradient id="liveConsultGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1468EA" stopOpacity="0.25" />
                    <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="liveConsultStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#1468EA" />
                    <stop offset="50%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>

                {/* Subtle Horizontal Threshold Guide Lines */}
                <line x1="8" y1="20" x2="212" y2="20" stroke="#F1F5F9" strokeDasharray="3 3" strokeWidth="1" />
                <line x1="8" y1="36" x2="212" y2="36" stroke="#F8FAFC" strokeDasharray="3 3" strokeWidth="1" />

                {/* Gradient Area Fill under Curve */}
                <path
                  d={dayData.card4.pathArea}
                  fill="url(#liveConsultGrad)"
                  style={{
                    opacity: isAnimated ? 1 : 0,
                    transition: 'opacity 0.8s ease 0.4s'
                  }}
                />

                {/* Main Dynamic Spline Stroke */}
                <path
                  d={dayData.card4.pathLine}
                  fill="none"
                  stroke="url(#liveConsultStroke)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  style={{
                    strokeDasharray: 350,
                    strokeDashoffset: isAnimated ? 0 : 350,
                    transition: 'stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.2s'
                  }}
                />

                {/* Intermediate Data Nodes */}
                {dayData.card4.nodes.map((node, idx) => (
                  <circle key={idx} cx={node.x} cy={node.y} r="3" fill="#1468EA" />
                ))}

              </svg>

              {/* Floating Live Indicator Pill */}
              <div style={{
                position: 'absolute', top: -8, right: 0,
                background: 'linear-gradient(135deg, #1468EA 0%, #2563EB 100%)', color: '#FFFFFF',
                fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 12,
                boxShadow: '0 3px 10px rgba(20, 104, 234, 0.25)',
                display: 'flex', alignItems: 'center', gap: 4,
                transform: isAnimated ? 'scale(1)' : 'scale(0)',
                transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.85s'
              }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#38BDF8' }} />
                <span>{dayData.card4.liveActive ? 'Live' : 'Active'}</span>
              </div>
            </div>

            {/* Clean Timeline Intervals */}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#94A3B8', fontWeight: 600, marginTop: 6 }}>
              <span>09:00</span>
              <span>11:00</span>
              <span>13:00</span>
              <span>15:00</span>
              <span style={{ color: '#1468EA', fontWeight: 700 }}>Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE SECTION: Live Operations & Online Virtual in Two Separate Boxes on the Same Line */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.45fr 1fr',
        gap: 16,
        marginBottom: 24,
        animation: 'dashCardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.32s both'
      }}>
        {/* BOX 1: Live Operations */}
        <div
          className="dash-card"
          style={{
            padding: '8px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'nowrap',
            overflow: 'hidden',
            minHeight: 46
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <div style={{ width: 25, height: 25, borderRadius: 7, background: '#EFF6FF', color: '#1468EA', border: '1px solid #BFDBFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Activity size={14} />
            </div>
            <span style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap' }}>Live Operations</span>
            <span style={{ fontSize: 9.5, fontWeight: 700, color: '#475569', background: '#F1F5F9', border: '1px solid #E2E8F0', padding: '1px 6px', borderRadius: 8, whiteSpace: 'nowrap' }}>
              In-Hospital
            </span>
          </div>

          <div style={{ width: 1, height: 20, background: '#E2E8F0', flexShrink: 0 }} />

          {/* Compressed Line Numbers & Statuses filling the space cleanly */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flex: 1, flexWrap: 'nowrap', minWidth: 0 }}>
            <div className="op-line-item">
              <div
                className="op-circle-badge badge-slate"
                style={{
                  transform: isAnimated ? 'scale(1)' : 'scale(0.3)',
                  opacity: isAnimated ? 1 : 0,
                  transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.15s, opacity 0.4s ease 0.15s, box-shadow 0.2s ease, filter 0.2s ease'
                }}
              >
                {dayData.operations.waiting}
              </div>
              <span className="op-label">Waiting</span>
            </div>

            <div className="op-line-item">
              <div
                className="op-circle-badge badge-slate"
                style={{
                  transform: isAnimated ? 'scale(1)' : 'scale(0.3)',
                  opacity: isAnimated ? 1 : 0,
                  transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.20s, opacity 0.4s ease 0.20s, box-shadow 0.2s ease, filter 0.2s ease'
                }}
              >
                {dayData.operations.checkedIn}
              </div>
              <span className="op-label">Checked In</span>
            </div>

            <div className="op-line-item">
              <div
                className="op-circle-badge badge-slate"
                style={{
                  transform: isAnimated ? 'scale(1)' : 'scale(0.3)',
                  opacity: isAnimated ? 1 : 0,
                  transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.25s, opacity 0.4s ease 0.25s, box-shadow 0.2s ease, filter 0.2s ease'
                }}
              >
                {dayData.operations.inConsult}
              </div>
              <span className="op-label">In Consultation</span>
            </div>

            <div className="op-line-item">
              <div
                className="op-circle-badge badge-slate"
                style={{
                  transform: isAnimated ? 'scale(1)' : 'scale(0.3)',
                  opacity: isAnimated ? 1 : 0,
                  transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.30s, opacity 0.4s ease 0.30s, box-shadow 0.2s ease, filter 0.2s ease'
                }}
              >
                {dayData.operations.completed}
              </div>
              <span className="op-label">Completed</span>
            </div>
          </div>
        </div>

        {/* BOX 2: Online (Virtual) */}
        <div
          className="dash-card"
          style={{
            padding: '8px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'nowrap',
            overflow: 'hidden',
            minHeight: 46
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <div style={{ width: 25, height: 25, borderRadius: 7, background: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Video size={14} />
            </div>
            <span style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap' }}>Online (Virtual)</span>
            <span style={{ fontSize: 9.5, fontWeight: 700, color: '#475569', background: '#F1F5F9', border: '1px solid #E2E8F0', padding: '1px 6px', borderRadius: 8, whiteSpace: 'nowrap' }}>
              Active
            </span>
          </div>

          <div style={{ width: 1, height: 20, background: '#E2E8F0', flexShrink: 0 }} />

          {/* Compressed Line Numbers & Statuses filling the space cleanly */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flex: 1, flexWrap: 'nowrap', minWidth: 0 }}>
            <div className="op-line-item">
              <div
                className="op-circle-badge badge-slate"
                style={{
                  transform: isAnimated ? 'scale(1)' : 'scale(0.3)',
                  opacity: isAnimated ? 1 : 0,
                  transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.20s, opacity 0.4s ease 0.20s, box-shadow 0.2s ease, filter 0.2s ease'
                }}
              >
                {dayData.virtual.waiting}
              </div>
              <span className="op-label">Waiting</span>
            </div>

            <div className="op-line-item">
              <div
                className="op-circle-badge badge-slate"
                style={{
                  transform: isAnimated ? 'scale(1)' : 'scale(0.3)',
                  opacity: isAnimated ? 1 : 0,
                  transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.25s, opacity 0.4s ease 0.25s, box-shadow 0.2s ease, filter 0.2s ease'
                }}
              >
                {dayData.virtual.live}
              </div>
              <span className="op-label">Live</span>
            </div>

            <div className="op-line-item">
              <div
                className="op-circle-badge badge-slate"
                style={{
                  transform: isAnimated ? 'scale(1)' : 'scale(0.3)',
                  opacity: isAnimated ? 1 : 0,
                  transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.30s, opacity 0.4s ease 0.30s, box-shadow 0.2s ease, filter 0.2s ease'
                }}
              >
                {dayData.virtual.completed}
              </div>
              <span className="op-label">Completed</span>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: Today's Appointments Full-Width Card (Responsive to Sidebar Collapse/Expand) */}
      <div
        className="dash-card"
        style={{
          padding: 22,
          width: '100%',
          boxSizing: 'border-box',
          animation: 'dashCardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.38s both',
          transition: 'all 280ms cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      >
        {/* Card Header & Legend Badges */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CalendarIcon size={16} />
            </div>
            <span style={{ fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
              {isToday ? "Today's Appointments" : `Appointments — ${formatFullDate(selectedDateObj)}`}
            </span>
          </div>

          <button
            onClick={() => {
              if (isToday) {
                navigate('/appointments', {
                  state: {
                    tab: 'today',
                    selectedDate: selectedDateObj.toISOString(),
                    formattedDate: formatFullDate(selectedDateObj),
                    appointments: dayData.appointments
                  }
                });
              } else {
                navigate('/all-appointments', {
                  state: {
                    selectedDate: selectedDateObj.toISOString(),
                    formattedDate: formatFullDate(selectedDateObj),
                    appointments: dayData.appointments
                  }
                });
              }
            }}
            style={{
              border: 'none',
              background: 'transparent',
              color: '#1468EA',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: 0
            }}
          >
            <span>View all</span>
            <ChevronRight size={15} strokeWidth={2.5} />
          </button>
        </div>

        {/* Appointments List Table with Responsive Full-Width Distribution */}
        <div className="table-wrapper" style={{ width: '100%', overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', tableLayout: 'auto' }}>
            <thead>
              <tr>
                <th style={{ width: '12%', whiteSpace: 'nowrap', padding: '12px 16px' }}>TIME</th>
                <th style={{ width: '26%', padding: '12px 16px' }}>PATIENT</th>
                <th style={{ width: '25%', padding: '12px 16px' }}>DOCTOR / DEPT</th>
                <th style={{ width: '14%', padding: '12px 16px' }}>TYPE</th>
                <th style={{ width: '13%', padding: '12px 16px' }}>STATUS</th>
                <th style={{ textAlign: 'right', width: '10%', padding: '12px 16px' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {dayData.appointments.length > 0 ? dayData.appointments.slice(0, 5).map((apt, idx) => (
                <tr key={idx} className="appointment-row-hover">
                  <td style={{ whiteSpace: 'nowrap', padding: '14px 16px' }}>
                    <span style={{
                      fontSize: 13, color: '#0F172A', fontWeight: 700,
                      whiteSpace: 'nowrap', display: 'inline-block', letterSpacing: '-0.2px'
                    }}>
                      {apt.time}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12.5, flexShrink: 0 }}>
                        {apt.patient.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{apt.patient}</div>
                        <div style={{ fontSize: 11, color: '#64748B' }}>{apt.patientMeta}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{apt.doctor}</div>
                      <div style={{ fontSize: 11.5, color: '#64748B' }}>{apt.dept}</div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', verticalAlign: 'middle' }}>
                    {renderTypeBadge(apt.type)}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      fontSize: 12, fontWeight: 700,
                      color: apt.status === 'Live' ? '#7C3AED' : '#1468EA',
                      background: apt.status === 'Live' ? '#F5F3FF' : '#EFF6FF',
                      border: apt.status === 'Live' ? '1px solid #DDD6FE' : '1px solid transparent',
                      padding: '3.5px 10px', borderRadius: 12, display: 'inline-flex', alignItems: 'center', gap: 5,
                      whiteSpace: 'nowrap'
                    }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: apt.status === 'Live' ? '#8B5CF6' : '#1468EA' }} />
                      {apt.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap', padding: '14px 16px' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <button
                        onClick={() => window.open(`tel:${apt.phone}`)}
                        style={{ border: 'none', background: '#EFF6FF', color: '#1468EA', padding: '7px', borderRadius: '50%', cursor: 'pointer', transition: 'all 150ms ease' }}
                        title="Call Patient"
                      >
                        <Phone size={14} />
                      </button>
                      <button
                        onClick={() => handleViewPatient(apt)}
                        style={{ border: 'none', background: '#F1F5F9', color: '#475569', padding: '7px', borderRadius: '50%', cursor: 'pointer', transition: 'all 150ms ease' }}
                        title="View Patient Details"
                      >
                        <Eye size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '28px 16px', color: '#64748B', fontSize: 13 }}>
                    {headerSearch
                      ? `No appointments matching "${outletCtx.searchValue}" for this date.`
                      : 'No appointments scheduled for this date.'}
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
