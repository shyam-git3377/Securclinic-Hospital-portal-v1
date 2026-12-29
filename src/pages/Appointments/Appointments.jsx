import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Calendar as CalendarIcon, Clock, User, Search, Scan, Check,
  Share2, ArrowRight, Eye, Download, ChevronLeft, ChevronRight, ChevronDown,
  CheckCircle2, XCircle, AlertCircle, FileText, Printer, MapPin, Phone,
  Sliders, Info, UserCheck, X, Stethoscope, Building2, PhoneCall, Sparkles, RotateCw, Lightbulb,
  Mail, Droplet, Activity, HeartPulse, Tag
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import SelectDropdown from '../../components/ui/SelectDropdown';
import { toIsoDate, getTodayIso } from '../../utils/date';

// 1. Plain Avatar Component (Matching Image 4: Minimalist Head Circle + Rounded Pill Body on White)
function PlainAvatar({ size = 80, color = '#94A3B8' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <circle cx="50" cy="34" r="19" fill={color} />
      <rect x="18" y="66" width="64" height="24" rx="12" fill={color} />
    </svg>
  );
}

// 2. Girl Avatar Component (Matching Image 1: Long Wavy Hair, Clean White Face Oval & Neck, Scoop Top)
function GirlAvatar({ size = 85, hairColor = '#64748B', faceColor = '#FFFFFF', shirtColor = '#94A3B8' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <path
        d="M 50 8 C 30 8 16 24 16 46 C 16 58 22 66 18 78 C 15 85 18 96 26 96 C 34 96 38 88 42 80 L 58 80 C 62 88 66 96 74 96 C 82 96 85 85 82 78 C 78 66 84 58 84 46 C 84 24 70 8 50 8 Z"
        fill={hairColor}
      />
      <path d="M 42 58 L 42 76 C 42 80 34 84 30 88 L 70 88 C 66 84 58 80 58 76 L 58 58 Z" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      <path d="M 12 100 C 16 88 28 84 36 84 C 42 90 58 90 64 84 C 72 84 84 88 88 100 Z" fill={shirtColor} />
      <ellipse cx="26" cy="44" rx="4" ry="7" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      <ellipse cx="74" cy="44" rx="4" ry="7" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      <path
        d="M 50 18 C 36 18 28 30 28 46 C 28 62 38 72 50 72 C 62 72 72 62 72 46 C 72 30 64 18 50 18 Z"
        fill={faceColor}
        stroke="#CBD5E1"
        strokeWidth="1"
      />
      <path
        d="M 28 36 C 33 22 45 16 50 16 C 62 16 70 24 72 36 C 66 26 56 22 48 28 C 42 32 36 34 28 36 Z"
        fill={hairColor}
      />
      <path d="M 28 36 C 30 45 32 54 28 62 C 26 54 26 44 28 36 Z" fill={hairColor} />
      <path d="M 72 36 C 70 45 68 54 72 62 C 74 54 74 44 72 36 Z" fill={hairColor} />
    </svg>
  );
}

// 3. Boy Avatar Component (Matching Image 3: Short Hair with Tuft & Side Fringe, V-Neck Top)
function BoyAvatar({ size = 85, hairColor = '#64748B', faceColor = '#FFFFFF', shirtColor = '#94A3B8' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <ellipse cx="24" cy="46" rx="4.5" ry="7" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      <ellipse cx="76" cy="46" rx="4.5" ry="7" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      <path d="M 40 58 L 40 76 C 40 82 28 86 24 90 L 76 90 C 72 86 60 82 60 76 L 60 58 Z" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      <path d="M 12 100 C 16 86 28 82 36 82 C 42 82 48 88 50 92 C 52 88 58 82 64 82 C 72 82 84 86 88 100 Z" fill={shirtColor} />
      <path
        d="M 50 18 C 35 18 27 30 27 46 C 27 62 38 72 50 72 C 62 72 73 62 73 46 C 73 30 65 18 50 18 Z"
        fill={faceColor}
        stroke="#CBD5E1"
        strokeWidth="1"
      />
      <path
        d="M 26 38 C 24 28 28 18 40 13 C 46 10 54 7 58 4 C 57 9 62 9 68 11 C 76 14 78 23 76 33 C 74 38 72 44 72 44 C 70 34 66 26 58 24 C 48 22 42 28 36 29 C 32 30 28 34 26 38 Z"
        fill={hairColor}
      />
      <path d="M 27 38 L 30 46 L 27 46 Z" fill={hairColor} />
      <path d="M 73 38 L 70 46 L 73 46 Z" fill={hairColor} />
    </svg>
  );
}

export default function Appointments() {
  const navigate = useNavigate();
  const location = useLocation();
  const { patients, doctors, departments, appointments, addAppointment, updateAppointmentStatus, setSelectedPatientId, patientRecords } = usePortal();

  // Top Tabs: 'book' | 'today' | 'upcoming'
  const [topTab, setTopTab] = useState(() => location.state?.tab || 'book');

  useEffect(() => {
    if (location.state?.tab) {
      setTopTab(location.state.tab);
    }
  }, [location.state]);

  // Book Appointment state
  const [patientSubMode, setPatientSubMode] = useState('scan'); // 'scan' or 'search'
  const [scanStatus, setScanStatus] = useState('idle'); // 'idle' | 'scanning' | 'scanned'
  const [scanCount, setScanCount] = useState(0);
  const [scanAvatar, setScanAvatar] = useState('plain');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientSearchText, setPatientSearchText] = useState('');
  const [toastNotification, setToastNotification] = useState({ show: false, patientName: '', doctorName: '', date: '', time: '' });
  const [viewingPatientModal, setViewingPatientModal] = useState(null);
  const patientCardRef = useRef(null);
  const [patientProfileCoords, setPatientProfileCoords] = useState({ top: 110, left: 540 });

  const handleOpenPatientProfile = (patientObj, e) => {
    if (!patientObj) return;
    const pId = patientObj.id || patientObj.patientId || 'P0011';
    const found = (patients || []).find(p => p.id === pId || p.patientId === pId || p.name?.toLowerCase() === patientObj.name?.toLowerCase());
    const fullPatient = found || {
      id: pId,
      patientId: patientObj.patientId || 'PT-2026-8801',
      name: patientObj.name || 'Shyam Sundar',
      age: patientObj.age || 23,
      gender: patientObj.gender || 'Male',
      phone: patientObj.phone || '+91 63023 28008',
      email: patientObj.email || 'shyam3377it@gmail.com',
      blood: patientObj.blood || 'O+',
      address: patientObj.address || '45, Hospital Road, T. Nagar, Chennai, Tamil Nadu - 600017',
      doctor: patientObj.doctor || 'Dr. Arjun Patel',
      department: patientObj.department || 'Cardiology',
      condition: patientObj.condition || 'Routine Heart Checkup',
      lastVisit: patientObj.lastVisit || '2026-09-04',
      emergencyContactName: patientObj.emergencyContactName || 'Tejasri (Nanbi)',
      emergencyPhone: patientObj.emergencyPhone || '+91 76749 89850',
      status: 'Active'
    };

    // Calculate pop-up coordinates right near the selected patient card
    if (patientCardRef.current) {
      const rect = patientCardRef.current.getBoundingClientRect();
      const popupWidth = 420;
      const popupHeight = 370;

      let left = rect.right + 12;
      if (left + popupWidth > window.innerWidth - 16) {
        left = Math.max(260, rect.left + 24);
      }
      let top = Math.max(70, Math.min(rect.top - 4, window.innerHeight - popupHeight - 16));
      setPatientProfileCoords({ top, left });
    } else {
      setPatientProfileCoords({ top: 110, left: 540 });
    }

    setSelectedPatientId(fullPatient.id);
    setViewingPatientModal(fullPatient);
  };
  const [todaySearchText, setTodaySearchText] = useState('');
  const [upcomingSearchText, setUpcomingSearchText] = useState('');

  const startScanSequence = () => {
    setScanStatus('scanning');
    const isGirl = (scanCount % 2 === 1);
    setScanAvatar(isGirl ? 'girl' : 'boy');

    setTimeout(() => {
      setScanStatus('scanned');
      let matched;
      if (isGirl) {
        matched = (patients || []).find(p => p.gender === 'Female') || {
          id: 'P0015',
          name: 'Pavithra',
          patientId: 'PT-2026-4105',
          phone: '+91 97901 23456',
          address: '15, South Mada Street, Mylapore, Chennai, Tamil Nadu - 600004',
          gender: 'Female'
        };
      } else {
        matched = (patients || []).find(p => (p.name || '').toLowerCase().includes('shyam')) || {
          id: 'P0011',
          name: 'Shyam Sundar',
          patientId: 'PT-2026-8801',
          phone: '+91 63023 28008',
          address: '45, Hospital Road, T. Nagar, Chennai, Tamil Nadu - 600017',
          gender: 'Male'
        };
      }
      setSelectedPatient(matched);
      setScanCount(prev => prev + 1);
    }, 1100);
  };

  const renderTypeBadge = (type) => {
    if (type === 'Walk-in' || type === 'Walk in') {
      return (
        <span style={{ fontSize: 12, color: '#1E40AF', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Building2 size={13.5} color="#1468EA" /> Walk-in
        </span>
      );
    }
    if (type === 'Telephonic') {
      return (
        <span style={{ fontSize: 12, color: '#0369A1', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <PhoneCall size={13.5} color="#0EA5E9" /> Telephonic
        </span>
      );
    }
    if (type === 'AI Agents') {
      return (
        <span style={{ fontSize: 12, color: '#6D28D9', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Sparkles size={13.5} color="#7C3AED" /> AI Agents
        </span>
      );
    }
    return (
      <span style={{ fontSize: 12, color: '#1D4ED8', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
        <RotateCw size={13.5} color="#2563EB" /> {type}
      </span>
    );
  };

  const handleSubModeChange = (mode) => {
    setPatientSubMode(mode);
    if (mode === 'search') {
      setSelectedPatient(null);
    } else if (mode === 'scan') {
      setScanStatus('idle');
      setSelectedPatient(null);
    }
  };

  // Dynamic Calendar State (Initialized from current system Date)
  const today = new Date();
  const initialYear = today.getFullYear();
  const initialMonth = today.getMonth();
  const initialDay = today.getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const initialFormattedDate = `${initialDay} ${monthNames[initialMonth]} ${initialYear}`;

  const [currentYear, setCurrentYear] = useState(initialYear);
  const [currentMonth, setCurrentMonth] = useState(initialMonth);
  const [selectedDay, setSelectedDay] = useState(initialDay);
  const [selectedDate, setSelectedDate] = useState(initialFormattedDate);

  // Dynamic year options starting from current year
  const yearOptions = Array.from({ length: 6 }, (_, i) => initialYear - 1 + i);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const generateCalendarDays = () => {
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const startOffset = (firstDay + 6) % 7;
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    const prevMonthTotalDays = new Date(currentYear, currentMonth, 0).getDate();

    const daysArr = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      daysArr.push({ day: prevMonthTotalDays - i, currentMonth: false });
    }
    for (let d = 1; d <= totalDays; d++) {
      daysArr.push({ day: d, currentMonth: true });
    }
    const remainingCells = (7 - (daysArr.length % 7)) % 7;
    for (let t = 1; t <= remainingCells; t++) {
      daysArr.push({ day: t, currentMonth: false });
    }
    return daysArr;
  };

  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [apptType, setApptType] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [shareMethod, setShareMethod] = useState('whatsapp');

  const isPatientSelected = Boolean(
    (patientSubMode === 'scan' && scanStatus === 'scanned') ||
    (patientSubMode === 'search' && selectedPatient)
  );
  const canSelectSlot = Boolean(isPatientSelected && selectedDoctor && selectedDept);

  const handleDoctorChange = (docName) => {
    setSelectedDoctor(docName);
    if (!docName) {
      setSelectedDept('');
      return;
    }
    const docObj = doctors.find(d => d.name === docName);
    const docDept = docObj?.department || docObj?.specialty;
    if (docDept) {
      setSelectedDept(docDept);
    }
  };

  const handleDeptChange = (deptName) => {
    setSelectedDept(deptName);
    if (!deptName) {
      setSelectedDoctor('');
      return;
    }
    const docObj = doctors.find(d => d.name === selectedDoctor);
    const currentDocDept = docObj?.department || docObj?.specialty;
    if (!docObj || currentDocDept !== deptName) {
      const matchingDoc = doctors.find(d => (d.department || d.specialty) === deptName);
      if (matchingDoc) {
        setSelectedDoctor(matchingDoc.name);
      } else {
        setSelectedDoctor('');
      }
    }
  };

  // View Appointment Details state
  const [viewingAppt, setViewingAppt] = useState(null);
  const [detailTab, setDetailTab] = useState('appt'); // 'appt' or 'patient'

  const BASE_TIME_SLOTS = [
    '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
    '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM',
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM',
    '05:00 PM', '05:30 PM', '06:00 PM'
  ];

  const toMinutes = (timeStr) => {
    const m = String(timeStr || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!m) return null;
    let hours = parseInt(m[1], 10);
    const mins = parseInt(m[2], 10);
    const period = m[3].toUpperCase();
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return hours * 60 + mins;
  };

  const normalizeTimeLabel = (timeStr) => {
    const m = String(timeStr || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!m) return String(timeStr || '').trim().toUpperCase();
    return `${String(parseInt(m[1], 10)).padStart(2, '0')}:${m[2]} ${m[3].toUpperCase()}`;
  };

  const parsedSelectedDate = new Date(selectedDate);
  const selectedWeekdayShort = isNaN(parsedSelectedDate.getTime())
    ? 'Mon'
    : parsedSelectedDate.toLocaleDateString('en-US', { weekday: 'short' });
  const selectedWeekdayLong = isNaN(parsedSelectedDate.getTime())
    ? ''
    : parsedSelectedDate.toLocaleDateString('en-US', { weekday: 'long' });
  const selectedDateIso = toIsoDate(selectedDate);

  const selectedDoctorObj = selectedDoctor
    ? (doctors.find(d => d.name === selectedDoctor) || null)
    : null;
  const bookedTimesForDoctor = new Set(
    selectedDoctor
      ? (appointments || [])
          .filter(a =>
            a.doctor === selectedDoctor &&
            a.status !== 'Cancelled' &&
            toIsoDate(a.date) === selectedDateIso
          )
          .map(a => normalizeTimeLabel(a.time))
      : []
  );

  const hasDoctorSchedule = Boolean(
    selectedDoctorObj?.schedule &&
    typeof selectedDoctorObj.schedule === 'object' &&
    Object.keys(selectedDoctorObj.schedule).length > 0
  );
  const doctorDayRanges = hasDoctorSchedule
    ? selectedDoctorObj.schedule[selectedWeekdayShort]
    : null;

  const slotsForDoctor = (() => {
    if (!selectedDoctor) return BASE_TIME_SLOTS;
    if (!hasDoctorSchedule) return BASE_TIME_SLOTS;
    if (!Array.isArray(doctorDayRanges) || doctorDayRanges.length === 0) return [];
    const parsedRanges = doctorDayRanges
      .map(r => {
        const parts = String(r).split('-').map(p => toMinutes(p));
        return parts.length === 2 && parts[0] !== null && parts[1] !== null ? parts : null;
      })
      .filter(Boolean);
    if (parsedRanges.length === 0) return BASE_TIME_SLOTS;
    return BASE_TIME_SLOTS.filter(slot => {
      const mins = toMinutes(slot);
      return mins !== null && parsedRanges.some(([start, end]) => mins >= start && mins < end);
    });
  })();

  const timeSlotsGrid = slotsForDoctor.map(time => ({
    time,
    status: selectedDoctor && bookedTimesForDoctor.has(normalizeTimeLabel(time)) ? 'Booked' : 'Available'
  }));

  useEffect(() => {
    if (!selectedSlot) return;
    if (!canSelectSlot) {
      setSelectedSlot('');
      return;
    }
    const stillValid = timeSlotsGrid.some(s => s.time === selectedSlot && s.status === 'Available');
    if (!stillValid) {
      setSelectedSlot('');
    }
  }, [canSelectSlot, selectedDoctor, selectedDept, selectedDateIso, appointments]);

  const filteredPatients = (patients || []).filter(p =>
    (p.name || '').toLowerCase().includes(patientSearchText.toLowerCase()) ||
    (p.patientId && p.patientId.toLowerCase().includes(patientSearchText.toLowerCase())) ||
    (p.phone && p.phone.includes(patientSearchText)) ||
    (patientSearchText.toLowerCase().includes('shyam') && (p.name || '').toLowerCase().includes('shyam'))
  );

  const handleBookSubmit = () => {
    const ptName = selectedPatient?.name || 'Shyam Sundar';
    const ptId = selectedPatient?.id || selectedPatient?.patientId || 'P0011';
    const ptCode = selectedPatient?.patientId || 'PT-2026-8801';
    const docName = selectedDoctor || 'Dr. Arjun Patel';

    addAppointment({
      patient: ptName,
      patientId: ptId,
      pid: ptCode,
      phone: selectedPatient?.phone || '+91 63023 28008',
      doctor: docName,
      department: selectedDept || 'Cardiology',
      date: selectedDate,
      time: selectedSlot,
      type: apptType.includes('Follow-up') ? 'Follow-up' : 'Consultation',
      status: 'Confirmed',
      reason: reason,
      notes: notes
    });
    setSelectedPatientId(ptId);

    // Trigger pop-up notification floating right below Admin profile header badge
    setToastNotification({
      show: true,
      patientName: ptName,
      doctorName: docName,
      date: selectedDate,
      time: selectedSlot
    });

    setTimeout(() => {
      setToastNotification({ show: false, patientName: '', doctorName: '', date: '', time: '' });
    }, 4000);

    // Clean reset back to initial Book Appointment form state (Stays on same page)
    setSelectedPatient(null);
    setScanStatus('idle');
    setPatientSearchText('');
    setSelectedDoctor('');
    setSelectedDept('');
    setSelectedSlot('');
    setApptType('');
    setReason('');
    setNotes('');
  };

  // Dynamic Display Date Helpers
  const getTodayDisplayDate = () => {
    if (location.state?.formattedDate) {
      return location.state.formattedDate;
    }
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const now = new Date();
    return `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
  };

  const getUpcomingDisplayDate = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  };

  // Baseline Today's Appointments matching Dashboard exactly
  const baselineTodayAppts = [
    {
      id: 'APT-101',
      time: '09:00 AM',
      patient: 'Shyam Sundar',
      pid: 'PT-2026-8801',
      pIdKey: 'P0011',
      patientMeta: 'PID: P0011 • 32 Yrs',
      phone: '+91 63023 28008',
      doctor: 'Dr. Rahul Sharma',
      doctorDept: 'General Physician',
      dept: 'General Physician',
      type: 'Walk-in',
      typeColor: '#1468EA',
      status: 'Live',
      statusColor: '#7C3AED',
      gender: 'Male',
      age: 32,
      notes: 'Routine general health evaluation and cardiovascular vitals checkup.'
    },
    {
      id: 'APT-102',
      time: '09:20 AM',
      patient: 'Gowtham',
      pid: 'PT-2026-2994',
      pIdKey: 'P0012',
      patientMeta: 'PID: P0012 • 28 Yrs',
      phone: '+91 97032 05459',
      doctor: 'Dr. Vivek Menon',
      doctorDept: 'Cardiology',
      dept: 'Cardiology',
      type: 'Walk-in',
      typeColor: '#1468EA',
      status: 'Live',
      statusColor: '#7C3AED',
      gender: 'Male',
      age: 28,
      notes: 'Cardiology consultation and ECG assessment.'
    },
    {
      id: 'APT-103',
      time: '10:00 AM',
      patient: 'Selva Kumar',
      pid: 'PT-2026-3420',
      pIdKey: 'P0014',
      patientMeta: 'PID: P0014 • 42 Yrs',
      phone: '+91 98405 67890',
      doctor: 'Dr. Anjali Mehta',
      doctorDept: 'Dermatology',
      dept: 'Dermatology',
      type: 'Telephonic',
      typeColor: '#8B5CF6',
      status: 'Confirmed',
      statusColor: '#1468EA',
      gender: 'Male',
      age: 42,
      notes: 'Telephonic dermatology consultation for skin allergies.'
    },
    {
      id: 'APT-104',
      time: '10:30 AM',
      patient: 'Pavithra',
      pid: 'PT-2026-4105',
      pIdKey: 'P0015',
      patientMeta: 'PID: P0015 • 29 Yrs',
      phone: '+91 97901 23456',
      doctor: 'Dr. Rahul Sharma',
      doctorDept: 'General Physician',
      dept: 'General Physician',
      type: 'AI Agents',
      typeColor: '#EC4899',
      status: 'Confirmed',
      statusColor: '#1468EA',
      gender: 'Female',
      age: 29,
      notes: 'AI Agents pre-screened consultation and health assessment.'
    },
    {
      id: 'APT-105',
      time: '11:15 AM',
      patient: 'Kiran Mehta',
      pid: 'PT-2026-2175',
      pIdKey: 'P0013',
      patientMeta: 'PID: P0013 • 35 Yrs',
      phone: '+91 98765 43210',
      doctor: 'Dr. Priya Nair',
      doctorDept: 'Pediatrics',
      dept: 'Pediatrics',
      type: 'Walk-in',
      typeColor: '#1468EA',
      status: 'Waiting',
      statusColor: '#64748B',
      gender: 'Male',
      age: 35,
      notes: 'Pediatric consultation and general wellness evaluation.'
    },
    {
      id: 'APT-106',
      time: '02:00 PM',
      patient: 'Sneha Roy',
      pid: 'PT-2026-5210',
      pIdKey: 'P0016',
      patientMeta: 'PID: P0016 • 26 Yrs',
      phone: '+91 98112 34567',
      doctor: 'Dr. Rajesh Kannan',
      doctorDept: 'Neurology',
      dept: 'Neurology',
      type: 'Walk-in',
      typeColor: '#1468EA',
      status: 'Confirmed',
      statusColor: '#1468EA',
      gender: 'Female',
      age: 26,
      notes: 'Neurology checkup and migraine evaluation.'
    },
    {
      id: 'APT-107',
      time: '03:15 PM',
      patient: 'Ramesh Verma',
      pid: 'PT-2026-6330',
      pIdKey: 'P0017',
      patientMeta: 'PID: P0017 • 51 Yrs',
      phone: '+91 98223 45678',
      doctor: 'Dr. Meenakshi Sundaram',
      doctorDept: 'Orthopedics',
      dept: 'Orthopedics',
      type: 'Telephonic',
      typeColor: '#8B5CF6',
      status: 'Cancelled',
      statusColor: '#64748B',
      gender: 'Male',
      age: 51,
      notes: 'Orthopedic joint consultation.'
    },
    {
      id: 'APT-108',
      time: '04:30 PM',
      patient: 'Divya Nair',
      pid: 'PT-2026-7440',
      pIdKey: 'P0018',
      patientMeta: 'PID: P0018 • 38 Yrs',
      phone: '+91 98334 56789',
      doctor: 'Dr. Vivek Menon',
      doctorDept: 'Cardiology',
      dept: 'Cardiology',
      type: 'Walk-in',
      typeColor: '#1468EA',
      status: 'Confirmed',
      statusColor: '#1468EA',
      gender: 'Female',
      age: 38,
      notes: 'Cardiology follow-up checkup.'
    }
  ];

  // Format YYYY-MM-DD cleanly for display (e.g. "28 Dec 2026")
  const formatAptDate = (d) => {
    if (!d) return '';
    const parsed = new Date(d);
    if (isNaN(parsed.getTime())) return String(d);
    return parsed.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  const todayIso = getTodayIso();

  const mapLiveAppt = (apt) => {
    const matchedPatient = (patients || []).find(p => p.id === apt.patientId || p.patientId === apt.patientId || p.name === apt.patient);
    const pIdKey = matchedPatient?.id || apt.patientId || 'P0011';
    const pid = apt.pid || matchedPatient?.patientId || pIdKey;
    const age = matchedPatient?.age || apt.age || '';
    const dept = apt.department || apt.dept || 'General Medicine';
    const status = apt.status || 'Confirmed';
    const type = apt.type || 'Consultation';
    return {
      id: apt.id,
      patient: apt.patient || matchedPatient?.name || 'Patient',
      pid,
      pIdKey,
      patientMeta: `PID: ${pIdKey}${age ? ` • ${age} Yrs` : ''}`,
      phone: apt.phone || matchedPatient?.phone || '',
      doctor: apt.doctor || 'Dr. Arjun Patel',
      doctorDept: dept,
      dept,
      type,
      typeColor: type === 'Telephonic' ? '#8B5CF6' : type === 'AI Agents' ? '#EC4899' : '#1468EA',
      time: apt.time || '09:30 AM',
      date: apt.date || todayIso,
      dateTime: `${formatAptDate(apt.date || todayIso)} ${apt.time || ''}`.trim(),
      status,
      statusColor: status === 'Live' ? '#7C3AED' : status === 'Confirmed' ? '#7C3AED' : status === 'Cancelled' || status === 'Waiting' ? '#64748B' : '#1468EA',
      age,
      gender: matchedPatient?.gender || apt.gender || '',
      notes: apt.notes || apt.reason || `${type} consultation with ${apt.doctor || 'Doctor'} in ${dept}.`
    };
  };

  // Use live PostgreSQL appointments for Today's tab (with navigation state fallback if present)
  const todayApptsList = useMemo(() => {
    const liveToday = (appointments || []).filter(a => toIsoDate(a.date) === todayIso).map(mapLiveAppt);
    if (liveToday.length > 0) return liveToday;
    if (location.state?.appointments && Array.isArray(location.state.appointments) && location.state.appointments.length > 0) {
      return location.state.appointments.map((apt, idx) => ({
        id: `DASH-APT-${idx + 1}`,
        patient: apt.patient,
        pid: apt.pIdKey ? `PT-2026-${apt.pIdKey.replace(/\D/g, '')}` : 'PT-2026-8801',
        pIdKey: apt.pIdKey || 'P0011',
        patientMeta: apt.patientMeta || `PID: ${apt.pIdKey || 'P0011'}`,
        phone: apt.phone || '+91 63023 28008',
        doctor: apt.doctor,
        doctorDept: apt.dept || apt.doctorDept || 'General Medicine',
        dept: apt.dept || apt.doctorDept || 'General Medicine',
        type: apt.type || 'Walk-in',
        typeColor: apt.typeColor || (apt.type === 'Telephonic' ? '#8B5CF6' : apt.type === 'AI Agents' ? '#EC4899' : '#1468EA'),
        time: apt.time,
        status: apt.status || 'Confirmed',
        statusColor: apt.status === 'Live' ? '#7C3AED' : apt.status === 'Cancelled' ? '#64748B' : apt.status === 'Waiting' ? '#64748B' : '#1468EA',
        notes: `${apt.type} consultation with ${apt.doctor} in ${apt.dept || 'General Medicine'}.`
      }));
    }
    return baselineTodayAppts;
  }, [appointments, patients, location.state?.appointments]);

  // Use live PostgreSQL appointments for Upcoming tab (non-cancelled future/today appointments first, falling back to all live appointments)
  const upcomingApptsList = useMemo(() => {
    const live = (appointments || []).filter(a => a.status !== 'Cancelled' && a.status !== 'Completed');
    const upcomingOnly = live.filter(a => !a.date || toIsoDate(a.date) >= todayIso);
    const chosen = upcomingOnly.length > 0 ? upcomingOnly : live;
    return chosen.map(mapLiveAppt);
  }, [appointments, patients]);

  return (
    <div className="page-content" style={{ padding: '10px 24px 14px 24px', height: 'calc(100vh - 20px)', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 6, boxSizing: 'border-box', position: 'relative' }}>
      {/* Toast Pop-up Notification for Booked Appointment (Floats below Admin header badge) */}
      {toastNotification.show && (
        <div style={{
          position: 'fixed',
          top: 14,
          right: 32,
          zIndex: 9999,
          background: '#FFFFFF',
          padding: '8px 18px',
          borderRadius: 30,
          border: '1.5px solid #DDD6FE',
          boxShadow: '0 8px 25px rgba(124, 58, 237, 0.12), 0 4px 12px rgba(0, 0, 0, 0.05)',
          display: 'flex',
          alignItems: 'center',
          gap: 10
        }}>
          <div style={{
            width: 24, height: 24, borderRadius: '50%', background: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <CheckCircle2 size={14} color="#7C3AED" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#7C3AED' }}>
              Appointment Booked Successfully!
            </span>
            <span style={{ fontSize: 11.5, color: '#475569', fontWeight: 600 }}>
              Name: <strong style={{ color: '#0F172A', fontWeight: 800 }}>{toastNotification.patientName}</strong>
            </span>
          </div>
          <button
            onClick={() => setToastNotification({ show: false, patientName: '', doctorName: '', date: '', time: '' })}
            style={{
              border: 'none', background: 'none', color: '#94A3B8', cursor: 'pointer',
              marginLeft: 6, padding: 2, display: 'flex', alignItems: 'center'
            }}
          >
            <X size={14} color="#64748B" />
          </button>
        </div>
      )}
      {/* Dynamic Keyframes for Laser Face Scanner & Pop-up Match Card Animation */}
      <style>{`
        @keyframes laserScan {
          0% { top: 8%; opacity: 0.7; }
          50% { top: 82%; opacity: 1; }
          100% { top: 8%; opacity: 0.7; }
        }
        @keyframes popupSlideRight {
          0% { opacity: 0; transform: translateX(20px) scale(0.95); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes popupSlideDown {
          0% { opacity: 0; transform: translateY(-14px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes popoverScaleIn {
          0% { opacity: 0; transform: scale(0.92) translateY(-12px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes popoverSlideInRight {
          0% { opacity: 0; transform: translateX(35px) scale(0.95); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes cornerPulse {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; box-shadow: 0 0 8px #1468EA; }
        }
        @keyframes hospitalScanPulse {
          0%, 100% {
            box-shadow: 0 0 0 4px rgba(20, 104, 234, 0.08), 0 4px 14px rgba(15, 23, 42, 0.04);
            border-color: #1468EA;
          }
          50% {
            box-shadow: 0 0 0 8px rgba(20, 104, 234, 0.16), 0 6px 18px rgba(20, 104, 234, 0.10);
            border-color: #3B82F6;
          }
        }
        @keyframes subtleAvatarFade {
          0% { opacity: 0.75; transform: scale(0.96); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes searchPanelSlideIn {
          0%   { opacity: 0; transform: translateY(-14px) scaleY(0.92); }
          60%  { opacity: 1; transform: translateY(2px) scaleY(1.01); }
          100% { opacity: 1; transform: translateY(0) scaleY(1); }
        }
        .appointment-row-hover {
          transition: all 180ms ease;
          cursor: pointer;
        }
        .appointment-row-hover:hover {
          background-color: #F8FAFC !important;
        }
      `}</style>

      {/* Top Header with clean breathing space below */}
      <div style={{ marginBottom: 8 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: 0 }}>Appointments</h1>
      </div>

      {/* Top Navigation Tabs */}
      <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid #E2E8F0', paddingBottom: 2, marginBottom: 6 }}>
        <button
          onClick={() => { setTopTab('book'); setViewingAppt(null); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px',
            border: 'none', background: 'transparent', cursor: 'pointer',
            fontSize: 13.5, fontWeight: topTab === 'book' ? 700 : 500,
            color: topTab === 'book' ? '#1468EA' : '#64748B',
            borderBottom: topTab === 'book' ? '3px solid #1468EA' : '3px solid transparent',
            marginBottom: -2
          }}
        >
          <CalendarIcon size={15} /> Book Appointment
        </button>

        <button
          onClick={() => { setTopTab('today'); setViewingAppt(null); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px',
            border: 'none', background: 'transparent', cursor: 'pointer',
            fontSize: 13.5, fontWeight: topTab === 'today' ? 700 : 500,
            color: topTab === 'today' ? '#1468EA' : '#64748B',
            borderBottom: topTab === 'today' ? '3px solid #1468EA' : '3px solid transparent',
            marginBottom: -2
          }}
        >
          <Clock size={15} /> Today's Appointments
        </button>

        <button
          onClick={() => { setTopTab('upcoming'); setViewingAppt(null); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px',
            border: 'none', background: 'transparent', cursor: 'pointer',
            fontSize: 13.5, fontWeight: topTab === 'upcoming' ? 700 : 500,
            color: topTab === 'upcoming' ? '#1468EA' : '#64748B',
            borderBottom: topTab === 'upcoming' ? '3px solid #1468EA' : '3px solid transparent',
            marginBottom: -2
          }}
        >
          <CalendarIcon size={15} /> Upcoming Appointments
        </button>
      </div>

      {/* TAB 1: BOOK APPOINTMENT (Fits 100% on screen without scrolling) */}
      {topTab === 'book' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minHeight: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: 14, flex: 1, minHeight: 0, alignItems: 'stretch' }}>

            {/* COLUMN 1: SELECT PATIENT & SELECT DATE */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>

              {/* Select Patient Card (Large Face Scanner) */}
              <div ref={patientCardRef} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column' }}>
                    {/* Header Row: Title Left, Sub-modes OR Rescan Option Right */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <UserCheck size={16} color="#1468EA" /> Select Patient
                      </div>

                      {/* Top Right Actions */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {patientSubMode === 'scan' && scanStatus === 'scanned' ? (
                          <button
                            onClick={startScanSequence}
                            style={{
                              border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA',
                              padding: '4px 12px', borderRadius: 9999, fontSize: 11, fontWeight: 700,
                              display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer',
                              boxShadow: '0 2px 6px rgba(20, 104, 234, 0.1)'
                            }}
                            title="Scan face again"
                          >
                            <Scan size={12} color="#1468EA" /> Rescan Face
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => handleSubModeChange('scan')}
                              style={{
                                border: 'none', background: 'transparent', padding: '3px 6px', fontSize: 12,
                                fontWeight: patientSubMode === 'scan' ? 700 : 500,
                                color: patientSubMode === 'scan' ? '#1468EA' : '#64748B',
                                borderBottom: patientSubMode === 'scan' ? '2.5px solid #1468EA' : '2.5px solid transparent',
                                cursor: 'pointer',
                                display: 'flex', alignItems: 'center', gap: 4,
                                transition: 'all 180ms ease'
                              }}
                            >
                              <Scan size={12} color={patientSubMode === 'scan' ? '#1468EA' : '#94A3B8'} />
                              Face Scan
                            </button>

                            <button
                              onClick={() => handleSubModeChange('search')}
                              style={{
                                border: 'none', background: 'transparent', padding: '3px 6px', fontSize: 12,
                                fontWeight: patientSubMode === 'search' ? 700 : 500,
                                color: patientSubMode === 'search' ? '#1468EA' : '#64748B',
                                borderBottom: patientSubMode === 'search' ? '2.5px solid #1468EA' : '2.5px solid transparent',
                                cursor: 'pointer',
                                display: 'flex', alignItems: 'center', gap: 4,
                                transition: 'all 180ms ease'
                              }}
                            >
                              <Search size={12} color={patientSubMode === 'search' ? '#1468EA' : '#94A3B8'} />
                              Search Patient
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Face Scan Sub-mode */}
                    {patientSubMode === 'scan' && (
                      <div>
                        {/* STATE 1: IDLE OR SCANNING -> SHOW LARGE SCANNER FRAME */}
                        {scanStatus !== 'scanned' ? (
                          <div style={{ textAlign: 'center', padding: '4px 0' }}>
                            {/* Large Scanner Box (Rectangular as requested) */}
                            <div
                              onClick={startScanSequence}
                              title="Click to scan face"
                              style={{
                                position: 'relative', width: '100%', height: 140, borderRadius: 14,
                                background: scanStatus === 'scanning' ? 'linear-gradient(180deg, #FFFFFF 0%, #F5F3FF 100%)' : '#FFFFFF',
                                border: scanStatus === 'scanning' ? '2px solid #8B5CF6' : '1.5px solid #E2E8F0',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 8px', cursor: 'pointer', boxSizing: 'border-box',
                                boxShadow: scanStatus === 'scanning' ? '0 0 0 5px rgba(139, 92, 246, 0.14), 0 6px 20px rgba(124, 58, 237, 0.10)' : '0 1px 3px rgba(15, 23, 42, 0.03)',
                                transition: 'all 200ms ease',
                                overflow: 'hidden',
                                animation: scanStatus === 'scanning' ? 'hospitalScanPulse 1.8s ease-in-out infinite' : 'none'
                              }}
                            >
                              {/* High-Tech Blue & Purple Laser Beam */}
                              {scanStatus === 'scanning' && (
                                <div
                                  style={{
                                    position: 'absolute',
                                    left: 14,
                                    right: 14,
                                    height: 2.5,
                                    background: 'linear-gradient(90deg, transparent 0%, #38BDF8 25%, #8B5CF6 50%, #C084FC 75%, transparent 100%)',
                                    boxShadow: '0 0 12px rgba(139, 92, 246, 0.7), 0 0 4px rgba(56, 189, 248, 0.9)',
                                    borderRadius: 9999,
                                    zIndex: 5,
                                    pointerEvents: 'none',
                                    animation: 'laserScan 1.6s ease-in-out infinite'
                                  }}
                                />
                              )}

                              {/* Subtle Clean Inner Dashed Guide Frame */}
                              <div
                                style={{
                                  position: 'absolute',
                                  width: 'calc(100% - 24px)',
                                  height: 'calc(100% - 20px)',
                                  borderRadius: 10,
                                  border: scanStatus === 'scanning' ? '1.5px dashed #DDD6FE' : '1.5px dashed #E2E8F0',
                                  pointerEvents: 'none',
                                  zIndex: 1,
                                  transition: 'border-color 200ms ease'
                                }}
                              />

                              {/* Clean Vector Avatar (Plain when idle, Girl or Boy when scanning) */}
                              <div
                                key={scanStatus === 'scanning' ? scanAvatar : 'plain'}
                                style={{
                                  position: 'relative',
                                  zIndex: 2,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  animation: 'subtleAvatarFade 250ms ease'
                                }}
                              >
                                {scanStatus === 'scanning' ? (
                                  scanAvatar === 'girl' ? (
                                    <GirlAvatar size={92} hairColor="#64748B" faceColor="#FFFFFF" shirtColor="#94A3B8" />
                                  ) : (
                                    <BoyAvatar size={92} hairColor="#64748B" faceColor="#FFFFFF" shirtColor="#94A3B8" />
                                  )
                                ) : (
                                  <PlainAvatar size={78} color="#94A3B8" />
                                )}
                              </div>
                            </div>

                            {/* Single Horizontal Alignment Row: Left Text + Right Action / Status Pill */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, padding: '0 2px' }}>
                              <div style={{ textAlign: 'left' }}>
                                <div style={{ fontSize: 12, fontWeight: 800, color: '#0F172A' }}>Align face in the frame</div>
                                <div style={{ fontSize: 10, color: '#64748B', marginTop: 1 }}>Scan to find existing patient</div>
                              </div>

                              {scanStatus === 'scanning' ? (
                                <div
                                  style={{
                                    padding: '5px 14px', borderRadius: 9999,
                                    background: '#F5F3FF',
                                    border: '1px solid #DDD6FE',
                                    color: '#7C3AED', fontWeight: 700, fontSize: 11,
                                    display: 'flex', alignItems: 'center', gap: 6,
                                    boxShadow: '0 1px 4px rgba(124, 58, 237, 0.12)',
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#8B5CF6', boxShadow: '0 0 6px rgba(139, 92, 246, 0.6)' }} />
                                  Scanning {scanAvatar === 'girl' ? 'Female' : 'Male'} Biometrics...
                                </div>
                              ) : (
                                <button
                                  onClick={startScanSequence}
                                  style={{
                                    padding: '6px 16px', borderRadius: 9999,
                                    background: 'linear-gradient(135deg, #1468EA 0%, #8B5CF6 100%)',
                                    color: '#FFFFFF', border: 'none',
                                    fontWeight: 700, fontSize: 11, cursor: 'pointer',
                                    boxShadow: '0 2px 10px rgba(124, 58, 237, 0.28)',
                                    whiteSpace: 'nowrap',
                                    transition: 'all 150ms ease'
                                  }}
                                >
                                  Click to Scan Face
                                </button>
                              )}
                            </div>
                          </div>
                        ) : (
                          /* STATE 2: SCANNED -> COMPRESS SCANNER & DISPLAY MATCHED PATIENT INSIDE THE BOX */
                          <div
                            style={{
                              padding: '10px 12px', background: '#F8FAFC', border: '1.5px solid #BFDBFE',
                              borderRadius: 12, boxShadow: '0 4px 14px rgba(20, 104, 234, 0.06)',
                              animation: 'popupSlideDown 0.35s ease-out forwards'
                            }}
                          >
                            {/* Match Header Badge */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, paddingBottom: 6, borderBottom: '1px solid #E2E8F0' }}>
                              <span style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 10,
                                background: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE', fontSize: 10.5, fontWeight: 700
                              }}>
                                <CheckCircle2 size={12} color="#7C3AED" /> {selectedPatient?.gender || 'Patient'} Biometrics Matched ✓
                              </span>
                              <span style={{ fontSize: 10, color: '#64748B', fontWeight: 600 }}>ID: {selectedPatient?.patientId || 'PT-2026-8801'}</span>
                            </div>

                            {/* Patient Info Flex */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div style={{
                                  position: 'relative', width: 44, height: 44, borderRadius: '50%',
                                  background: '#EFF6FF',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  border: '2px solid #3B82F6', flexShrink: 0, overflow: 'hidden'
                                }}>
                                  {selectedPatient?.gender === 'Female' ? (
                                    <GirlAvatar size={42} hairColor="#475569" faceColor="#FFFFFF" shirtColor="#64748B" />
                                  ) : (
                                    <BoyAvatar size={42} hairColor="#475569" faceColor="#FFFFFF" shirtColor="#64748B" />
                                  )}
                                  <div style={{
                                    position: 'absolute', bottom: -1, right: -1, width: 14, height: 14, borderRadius: '50%',
                                    background: '#7C3AED', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    border: '1.5px solid #FFF', zIndex: 3
                                  }}>
                                    <Check size={8} strokeWidth={3} />
                                  </div>
                                </div>

                                <div>
                                  <div style={{ fontSize: 14, fontWeight: 800, color: '#0F172A' }}>{selectedPatient?.name || 'Shyam Sundar'}</div>
                                  <div style={{ fontSize: 10.5, color: '#1468EA', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                                    <Phone size={11} color="#1468EA" /> {selectedPatient?.phone || '+91 63023 28008'}
                                  </div>
                                  <div style={{ fontSize: 10, color: '#64748B', marginTop: 2, display: 'flex', alignItems: 'center', gap: 3 }}>
                                    <MapPin size={10} color="#94A3B8" /> {selectedPatient?.address ? (selectedPatient.address.length > 34 ? selectedPatient.address.slice(0, 34) + '...' : selectedPatient.address) : '45, Hospital Road, T. Nagar, Chennai'}
                                  </div>
                                </div>
                              </div>

                              <button
                                onClick={(e) => handleOpenPatientProfile(selectedPatient, e)}
                                style={{
                                  border: 'none', background: 'none', color: '#1468EA',
                                  fontSize: 11.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap'
                                }}
                              >
                                View Profile &gt;
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Search Patient Sub-mode */}
                    {patientSubMode === 'search' && (
                      <div
                        style={{
                          display: 'flex', flexDirection: 'column', gap: 8,
                          animation: 'searchPanelSlideIn 280ms cubic-bezier(0.16, 1, 0.3, 1) both'
                        }}
                      >
                        <div className="header-search" style={{ width: '100%' }}>
                          <Search size={13} className="header-search__icon" />
                          <input
                            type="text"
                            className="header-search__input"
                            style={{ fontSize: 11.5, padding: '5px 8px 5px 28px' }}
                            placeholder="Type Name, Patient ID or Phone to search..."
                            value={patientSearchText}
                            onChange={e => setPatientSearchText(e.target.value)}
                          />
                        </div>

                        {/* Candidate List: When searching or displaying available patients */}
                        {selectedPatient ? (
                          /* Active Selected Patient Box - Exact Same Size & Pill Angle as Previous Options, 2-Line Text */
                          <div
                            style={{
                              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                              padding: '7px 16px', background: '#EFF6FF',
                              border: '1px solid #93C5FD',
                              borderRadius: 9999, transition: 'all 150ms ease'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                              <div style={{
                                width: 28, height: 28, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA',
                                border: '1px solid #BFDBFE',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
                                fontSize: 10.5, flexShrink: 0
                              }}>
                                {(selectedPatient.name || 'Patient').split(' ').map(n => n[0]).join('').slice(0, 2)}
                              </div>
                              <div style={{ textAlign: 'left' }}>
                                <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
                                  {selectedPatient.name}
                                </div>
                                <div style={{ fontSize: 10, color: '#64748B', lineHeight: 1.2, marginTop: 1 }}>
                                  {selectedPatient.patientId || selectedPatient.id}
                                </div>
                                {selectedPatient.phone && (
                                  <div style={{ fontSize: 10, color: '#64748B', lineHeight: 1.2, marginTop: 1, whiteSpace: 'nowrap' }}>
                                    {selectedPatient.phone}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                              <span style={{
                                fontSize: 10.5, color: '#7C3AED', fontWeight: 700, background: '#F5F3FF', border: '1px solid #DDD6FE',
                                padding: '2px 8px', borderRadius: 9999, whiteSpace: 'nowrap',
                                display: 'inline-flex', alignItems: 'center', gap: 3
                              }}>
                                Selected ✓
                              </span>
                              <button
                                onClick={(e) => handleOpenPatientProfile(selectedPatient, e)}
                                style={{
                                  border: 'none', background: 'none', color: '#1468EA',
                                  fontSize: 10.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
                                  padding: '2px 6px'
                                }}
                              >
                                View Profile &gt;
                              </button>
                              <button
                                onClick={() => setSelectedPatient(null)}
                                style={{
                                  border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#475569',
                                  padding: '2px 9px', borderRadius: 9999, fontSize: 10.5, fontWeight: 600,
                                  cursor: 'pointer', transition: 'all 150ms ease', whiteSpace: 'nowrap'
                                }}
                                className="appointment-row-hover"
                              >
                                Change
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Candidate List: Filtered or Available Patients */
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600, paddingLeft: 6, marginBottom: 2 }}>
                              {patientSearchText.trim() !== '' ? 'Search Results' : 'Choose Existing Patient:'}
                            </div>
                            <div style={{ position: 'relative' }}>
                              <div className="scroll-shade-top" />
                              <div
                                className="smooth-fade-scroll"
                                style={{
                                  display: 'flex', flexDirection: 'column', gap: 6,
                                  maxHeight: 125, padding: '4px 2px 8px 2px'
                                }}
                              >
                                {(patientSearchText.trim() !== '' ? filteredPatients : (patients || []).slice(0, 4)).length > 0 ? (
                                  (patientSearchText.trim() !== '' ? filteredPatients : (patients || []).slice(0, 4)).map(p => (
                                    <div
                                      key={p.id}
                                      onClick={() => {
                                        setSelectedPatient(p);
                                        setPatientSearchText('');
                                      }}
                                      style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        padding: '7px 16px', background: selectedPatient?.id === p.id ? '#EFF6FF' : '#F8FAFC',
                                        border: selectedPatient?.id === p.id ? '1px solid #93C5FD' : '1px solid #E2E8F0',
                                        borderRadius: 9999, cursor: 'pointer', transition: 'all 150ms ease'
                                      }}
                                      className="appointment-row-hover"
                                    >
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 10.5 }}>
                                          {(p.name || 'Patient').split(' ').map(n => n[0]).join('')}
                                        </div>
                                        <div>
                                          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A' }}>{p.name}</div>
                                          <div style={{ fontSize: 10, color: '#64748B' }}>{p.patientId || p.id} • {p.phone || ''}</div>
                                        </div>
                                      </div>
                                      <button
                                        style={{
                                          border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA',
                                          padding: '3px 12px', borderRadius: 9999, fontSize: 10.5, fontWeight: 700,
                                          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3
                                        }}
                                      >
                                        Select &gt;
                                      </button>
                                    </div>
                                  ))
                                ) : (
                                  <div style={{ fontSize: 11, color: '#94A3B8', textAlign: 'center', padding: '12px 0' }}>
                                    No matching patients found
                                  </div>
                                )}
                              </div>
                              <div className="scroll-shade-bottom" />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Select Date Card (Calendar with Month/Year Header Dropdowns) */}
                  <div className="card" style={{ padding: 14, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                          <div>
                            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>Select Date</div>
                            <div style={{ fontSize: 10.5, color: '#64748B', marginTop: 1 }}>Choose your preferred date</div>
                          </div>
                        </div>

                        {/* Month / Year Selectors Header Row (Clean, Frameless New UI Design) */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, padding: '0 2px' }}>
                          <button
                            onClick={() => {
                              const newM = currentMonth === 0 ? 11 : currentMonth - 1;
                              const newY = currentMonth === 0 ? currentYear - 1 : currentYear;
                              setCurrentMonth(newM);
                              setCurrentYear(newY);
                              setSelectedDate(`${selectedDay} ${monthNames[newM]} ${newY}`);
                            }}
                            style={{
                              border: 'none', background: 'transparent', borderRadius: '50%',
                              width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
                              cursor: 'pointer', transition: 'all 150ms ease'
                            }}
                            onMouseOver={e => e.currentTarget.style.background = '#EFF6FF'}
                            onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                            title="Previous Month"
                          >
                            <ChevronLeft size={16} color="#475569" />
                          </button>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                              <select
                                value={currentMonth}
                                onChange={e => {
                                  const m = Number(e.target.value);
                                  setCurrentMonth(m);
                                  setSelectedDate(`${selectedDay} ${monthNames[m]} ${currentYear}`);
                                }}
                                style={{
                                  border: 'none', background: 'transparent', fontWeight: 800, fontSize: 14,
                                  color: '#0F172A', cursor: 'pointer', outline: 'none', paddingRight: 18,
                                  appearance: 'none', WebkitAppearance: 'none'
                                }}
                              >
                                {monthNames.map((mName, mIdx) => (
                                  <option key={mIdx} value={mIdx}>{mName}</option>
                                ))}
                              </select>
                              <ChevronDown size={13} color="#1468EA" style={{ position: 'absolute', right: 2, pointerEvents: 'none' }} />
                            </div>

                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                              <select
                                value={currentYear}
                                onChange={e => {
                                  const y = Number(e.target.value);
                                  setCurrentYear(y);
                                  setSelectedDate(`${selectedDay} ${monthNames[currentMonth]} ${y}`);
                                }}
                                style={{
                                  border: 'none', background: 'transparent', fontWeight: 800, fontSize: 14,
                                  color: '#0F172A', cursor: 'pointer', outline: 'none', paddingRight: 18,
                                  appearance: 'none', WebkitAppearance: 'none'
                                }}
                              >
                                {yearOptions.map(yr => (
                                  <option key={yr} value={yr}>{yr}</option>
                                ))}
                              </select>
                              <ChevronDown size={13} color="#1468EA" style={{ position: 'absolute', right: 2, pointerEvents: 'none' }} />
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              const newM = currentMonth === 11 ? 0 : currentMonth + 1;
                              const newY = currentMonth === 11 ? currentYear + 1 : currentYear;
                              setCurrentMonth(newM);
                              setCurrentYear(newY);
                              setSelectedDate(`${selectedDay} ${monthNames[newM]} ${newY}`);
                            }}
                            style={{
                              border: 'none', background: 'transparent', borderRadius: '50%',
                              width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
                              cursor: 'pointer', transition: 'all 150ms ease'
                            }}
                            onMouseOver={e => e.currentTarget.style.background = '#EFF6FF'}
                            onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                            title="Next Month"
                          >
                            <ChevronRight size={16} color="#475569" />
                          </button>
                        </div>
                      </div>

                      {/* Calendar Grid */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, justifyContent: 'space-evenly' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, textAlign: 'center', fontSize: 10, fontWeight: 700, color: '#64748B' }}>
                          <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center', fontSize: 11.5 }}>
                          {generateCalendarDays().map((cell, i) => {
                            const isSelected = cell.currentMonth && cell.day === selectedDay;
                            return (
                              <div
                                key={i}
                                onClick={() => {
                                  if (cell.currentMonth) {
                                    setSelectedDay(cell.day);
                                    setSelectedDate(`${cell.day} ${monthNames[currentMonth]} ${currentYear}`);
                                  }
                                }}
                                style={{
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  width: 28, height: 28, margin: '0 auto', borderRadius: '50%',
                                  cursor: cell.currentMonth ? 'pointer' : 'default',
                                  background: isSelected ? '#1468EA' : 'transparent',
                                  color: isSelected ? '#FFFFFF' : !cell.currentMonth ? '#CBD5E1' : '#334155',
                                  fontWeight: isSelected ? 800 : 500,
                                  boxShadow: isSelected ? '0 3px 8px rgba(20, 104, 234, 0.35)' : 'none',
                                  transition: 'all 160ms ease'
                                }}
                              >
                                {cell.day}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* COLUMN 2: AVAILABLE TIME SLOTS */}
                <div className="card" style={{ padding: 14, height: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
                  {/* Header Row: Title Left, Date Right in Same Line */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>Available Time Slots</div>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B' }}>{selectedWeekdayLong ? `${selectedWeekdayLong}, ` : ''}{selectedDate}</div>
                  </div>

                  <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                    <div className="scroll-shade-top" />
                    <div
                      className="smooth-fade-scroll"
                      style={{
                        display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minHeight: 0,
                        padding: '6px 2px 10px 2px'
                      }}
                    >
                      {timeSlotsGrid.length === 0 ? (
                        <div style={{ padding: '24px 14px', textAlign: 'center', color: '#64748B', fontSize: 12, background: '#F8FAFC', borderRadius: 12, border: '1px dashed #CBD5E1' }}>
                          {selectedDoctor} has no available slots on {selectedWeekdayLong || selectedDate}. Please pick another date.
                        </div>
                      ) : (
                        timeSlotsGrid.map((slot, idx) => {
                          const isSelected = selectedSlot === slot.time && canSelectSlot;
                          const isBooked = slot.status === 'Booked';
                          const isDisabled = isBooked || !canSelectSlot;
                          return (
                            <div
                              key={idx}
                              onClick={() => !isDisabled && setSelectedSlot(slot.time)}
                              title={!canSelectSlot ? 'Select Patient, Doctor, and Department first' : isBooked ? 'Already booked for this doctor' : undefined}
                              style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                padding: '9px 18px', borderRadius: 9999,
                                cursor: isDisabled ? 'not-allowed' : 'pointer',
                                opacity: (!canSelectSlot && !isBooked) ? 0.72 : 1,
                                background: isSelected ? '#1468EA' : isBooked ? '#F1F5F9' : '#F8FAFC',
                                color: isSelected ? '#FFFFFF' : isBooked ? '#94A3B8' : '#0F172A',
                                border: isSelected ? '1px solid #1468EA' : '1px solid #E2E8F0',
                                transition: 'all 150ms ease'
                              }}
                            >
                              <span style={{ fontWeight: 700, fontSize: 12 }}>{slot.time}</span>
                              <span style={{ fontSize: 10.5, fontWeight: 600 }}>{selectedDoctor ? slot.status : 'All Slots'}</span>
                            </div>
                          );
                        })
                      )}
                    </div>
                    <div className="scroll-shade-bottom" />
                  </div>

                  {/* Legend matching reference screenshot */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8, paddingTop: 6, borderTop: '1px solid #F1F5F9', fontSize: 10.5, color: '#64748B' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', border: '1px solid #CBD5E1', background: '#fff' }} /> Available
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#F1F5F9', border: '1px solid #E2E8F0' }} /> Booked
                    </div>
                  </div>
                </div>

                {/* COLUMN 3: APPOINTMENT DETAILS & SUMMARY */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
                  <div className="card" style={{ padding: 14, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                    <div>
                      {/* Header Row: Title Left, Subtitle Right in Same Line */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>Appointment Details</div>
                        <div style={{ fontSize: 11.5, color: '#64748B' }}>Please provide the required details</div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div>
                          <label className="form-label" style={{ fontSize: 11, marginBottom: 2 }}>Select Doctor *</label>
                          <SelectDropdown
                            pill={true}
                            size="small"
                            placeholder="-- Choose Doctor --"
                            value={selectedDoctor}
                            onChange={e => handleDoctorChange(e.target.value)}
                            options={doctors.map(d => ({ value: d.name, label: `${d.name} (${d.specialty})` }))}
                          />
                        </div>

                        <div>
                          <label className="form-label" style={{ fontSize: 11, marginBottom: 2 }}>Department *</label>
                          <SelectDropdown
                            pill={true}
                            size="small"
                            placeholder="-- Choose Department --"
                            value={selectedDept}
                            onChange={e => handleDeptChange(e.target.value)}
                            options={Array.from(
                              new Set([
                                ...(departments || []).filter(d => d.status !== 'Inactive').map(d => d.name),
                                ...(doctors || []).map(d => d.department || d.specialty),
                              ].filter(Boolean))
                            ).map(name => ({ value: name, label: name }))}
                          />
                        </div>

                        <div>
                          <label className="form-label" style={{ fontSize: 11, marginBottom: 2 }}>Appointment Type *</label>
                          <SelectDropdown
                            pill={true}
                            size="small"
                            placeholder="-- Choose Appointment Type --"
                            value={apptType}
                            onChange={e => setApptType(e.target.value)}
                            options={[
                              { value: 'Follow-up Consultation (30 mins)', label: 'Follow-up Consultation (30 mins)' },
                              { value: 'General Consultation (20 mins)', label: 'General Consultation (20 mins)' },
                              { value: 'Routine Checkup (15 mins)', label: 'Routine Checkup (15 mins)' },
                              { value: 'Emergency / Priority (45 mins)', label: 'Emergency / Priority (45 mins)' }
                            ]}
                          />
                        </div>

                        <div>
                          <label className="form-label" style={{ fontSize: 11, marginBottom: 2 }}>Reason for Visit *</label>
                          <input
                            type="text" className="form-input" style={{ padding: '6px 14px', fontSize: 12, borderRadius: 9999 }}
                            placeholder="e.g. Regular follow-up and test review"
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="form-label" style={{ fontSize: 11, marginBottom: 2 }}>Notes (Optional)</label>
                          <input
                            type="text" className="form-input" style={{ padding: '6px 14px', fontSize: 12, borderRadius: 9999 }}
                            placeholder="e.g. Patient notes or special requests"
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                          />
                        </div>

                        {/* Share Option */}
                        <div>
                          <label className="form-label" style={{ fontSize: 11, marginBottom: 2 }}>Share Appointment</label>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                            {[
                              { key: 'whatsapp', label: 'WhatsApp' },
                              { key: 'sms', label: 'SMS' },
                              { key: 'email', label: 'Email' }
                            ].map(opt => (
                              <label key={opt.key} style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', background: shareMethod === opt.key ? '#EFF6FF' : '#F8FAFC', padding: '5px 12px', borderRadius: 9999, border: shareMethod === opt.key ? '1.5px solid #93C5FD' : '1px solid #E2E8F0', fontWeight: 600, color: '#334155', transition: 'all 150ms ease' }}>
                                <input type="radio" name="shareAppt" checked={shareMethod === opt.key} onChange={() => setShareMethod(opt.key)} /> {opt.label}
                              </label>
                            ))}
                          </div>
                        </div>

                        {/* Appointment Summary Box - Clean 2D Vector Icons */}
                        {((patientSubMode === 'scan' && scanStatus === 'scanned') || (patientSubMode === 'search' && selectedPatient)) && selectedDoctor && selectedDept && apptType ? (
                          <div
                            style={{
                              background: 'linear-gradient(135deg, #EFF6FF 0%, #F5F3FF 100%)',
                              border: '1.5px solid #DDD6FE', borderRadius: 8, padding: '9px 11px', marginTop: 4,
                              boxShadow: '0 4px 14px rgba(124, 58, 237, 0.08)',
                              animation: 'popupSlideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards'
                            }}
                          >
                            <div style={{ fontSize: 11.5, color: '#7C3AED', fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #DDD6FE', paddingBottom: 5 }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                <CheckCircle2 size={13} color="#7C3AED" /> Appointment Summary
                              </span>
                              <span style={{ fontSize: 9.5, background: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE', padding: '1px 6px', borderRadius: 8, fontWeight: 700 }}>
                                Verified
                              </span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, color: '#334155' }}>
                              {/* Patient */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <User size={13} color="#8B5CF6" style={{ flexShrink: 0 }} />
                                <span>
                                  Patient: <strong style={{ color: '#0F172A', fontWeight: 700 }}>{selectedPatient?.name || 'Shyam Sundar'}</strong> <span style={{ color: '#64748B', fontSize: 10.5 }}>({selectedPatient?.patientId || selectedPatient?.id || 'PT-2026-8801'})</span>
                                </span>
                              </div>

                              {/* Date & Time */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <CalendarIcon size={13} color="#8B5CF6" style={{ flexShrink: 0 }} />
                                <span style={{ fontWeight: 700, color: '#0F172A' }}>{selectedDate}</span>
                                <span style={{ color: '#94A3B8' }}>•</span>
                                <Clock size={13} color="#1468EA" style={{ flexShrink: 0 }} />
                                <span style={{ fontWeight: 700, color: selectedSlot ? '#1468EA' : '#94A3B8' }}>{selectedSlot || 'Select a time slot'}</span>
                              </div>

                              {/* Doctor & Dept */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Stethoscope size={13} color="#8B5CF6" style={{ flexShrink: 0 }} />
                                <span>
                                  Doctor: <strong style={{ color: '#0F172A', fontWeight: 700 }}>{selectedDoctor || 'Dr. Arjun Patel'}</strong> <span style={{ color: '#7C3AED', fontWeight: 600 }}>({selectedDept})</span>
                                </span>
                              </div>

                              {/* Type */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Tag size={13} color="#1468EA" style={{ flexShrink: 0 }} />
                                <span style={{ color: '#475569', fontSize: 10.5 }}>{apptType}</span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* Empty Prompt State */
                          <div
                            style={{
                              background: '#F8FAFC', border: '1px dashed #CBD5E1', borderRadius: 8,
                              padding: '10px 12px', marginTop: 4, textAlign: 'center', color: '#64748B', fontSize: 10.5
                            }}
                          >
                            <Info size={14} color="#94A3B8" style={{ margin: '0 auto 3px', display: 'block' }} />
                            {!((patientSubMode === 'scan' && scanStatus === 'scanned') || (patientSubMode === 'search' && selectedPatient))
                              ? 'Scan face or select patient to begin'
                              : 'Choose Doctor, Department & Type to unlock summary'}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      className="btn btn--primary"
                      disabled={!(canSelectSlot && apptType && selectedSlot)}
                      style={{
                        width: '100%', padding: '10px 18px', fontSize: 13, fontWeight: 700, borderRadius: 9999, marginTop: 6,
                        background: 'linear-gradient(135deg, #1468EA 0%, #8B5CF6 100%)',
                        color: '#FFFFFF',
                        border: 'none',
                        boxShadow: '0 4px 14px rgba(124, 58, 237, 0.28)',
                        opacity: (canSelectSlot && apptType && selectedSlot) ? 1 : 0.5,
                        cursor: (canSelectSlot && apptType && selectedSlot) ? 'pointer' : 'not-allowed',
                        transition: 'all 200ms ease'
                      }}
                      onClick={handleBookSubmit}
                    >
                      <CalendarIcon size={14} /> Book Appointment
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Tip Bar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#64748B', padding: '6px 16px', background: '#F8FAFC', borderRadius: 9999, border: '1px solid #E2E8F0' }}>
                <Lightbulb size={13} color="#1468EA" style={{ flexShrink: 0 }} />
                <span><strong>Tip:</strong> <span style={{ color: '#1468EA', fontWeight: 600 }}>Light blue</span> dates are available for booking. <span style={{ color: '#7C3AED', fontWeight: 600 }}>Purple</span> dates are fully booked. <span style={{ color: '#64748B', fontWeight: 600 }}>Grey</span> dates are not available.</span>
              </div>
            </div>
          )}

          {/* TAB 2: TODAY'S APPOINTMENTS */}
          {topTab === 'today' && (
            <div className="card" style={{ flex: 1, overflowY: 'auto' }}>
              <div className="card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px' }}>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', margin: 0 }}>Today's Appointments</h3>
                  <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>{getTodayDisplayDate()}</div>
                </div>

                <div className="header-search" style={{ width: 260 }}>
                  <Search size={13} className="header-search__icon" />
                  <input
                    type="text"
                    className="header-search__input"
                    style={{ fontSize: 12 }}
                    placeholder="Search in today's appointments..."
                    value={todaySearchText}
                    onChange={e => setTodaySearchText(e.target.value)}
                  />
                </div>
              </div>

              <div className="table-wrapper" style={{ overflowX: 'auto', paddingRight: 4 }}>
                <table className="data-table" style={{ width: '100%', tableLayout: 'auto' }}>
                  <thead>
                    <tr>
                      <th style={{ width: '12%', textAlign: 'left', padding: '12px 16px' }}>TIME</th>
                      <th style={{ width: '25%', textAlign: 'left', padding: '12px 16px' }}>PATIENT</th>
                      <th style={{ width: '24%', textAlign: 'left', padding: '12px 16px' }}>DOCTOR / DEPT</th>
                      <th style={{ width: '13%', textAlign: 'left', padding: '12px 16px' }}>TYPE</th>
                      <th style={{ width: '12%', textAlign: 'left', padding: '12px 16px' }}>STATUS</th>
                      <th style={{ width: '14%', textAlign: 'right', padding: '12px 16px' }}>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todayApptsList.filter(apt =>
                      apt.patient.toLowerCase().includes(todaySearchText.toLowerCase()) ||
                      (apt.pid && apt.pid.toLowerCase().includes(todaySearchText.toLowerCase())) ||
                      (apt.pIdKey && apt.pIdKey.toLowerCase().includes(todaySearchText.toLowerCase())) ||
                      apt.doctor.toLowerCase().includes(todaySearchText.toLowerCase()) ||
                      (apt.doctorDept && apt.doctorDept.toLowerCase().includes(todaySearchText.toLowerCase())) ||
                      (apt.dept && apt.dept.toLowerCase().includes(todaySearchText.toLowerCase())) ||
                      (apt.type && apt.type.toLowerCase().includes(todaySearchText.toLowerCase())) ||
                      (apt.status && apt.status.toLowerCase().includes(todaySearchText.toLowerCase()))
                    ).length > 0 ? (
                      todayApptsList.filter(apt =>
                        apt.patient.toLowerCase().includes(todaySearchText.toLowerCase()) ||
                        (apt.pid && apt.pid.toLowerCase().includes(todaySearchText.toLowerCase())) ||
                        (apt.pIdKey && apt.pIdKey.toLowerCase().includes(todaySearchText.toLowerCase())) ||
                        apt.doctor.toLowerCase().includes(todaySearchText.toLowerCase()) ||
                        (apt.doctorDept && apt.doctorDept.toLowerCase().includes(todaySearchText.toLowerCase())) ||
                        (apt.dept && apt.dept.toLowerCase().includes(todaySearchText.toLowerCase())) ||
                        (apt.type && apt.type.toLowerCase().includes(todaySearchText.toLowerCase())) ||
                        (apt.status && apt.status.toLowerCase().includes(todaySearchText.toLowerCase()))
                      ).map(apt => (
                        <tr key={apt.id} className="appointment-row-hover">
                          <td style={{ verticalAlign: 'middle', padding: '12px 16px', whiteSpace: 'nowrap' }}>
                            <span style={{ fontSize: 13, color: '#0F172A', fontWeight: 700, letterSpacing: '-0.2px' }}>
                              {apt.time}
                            </span>
                          </td>
                          <td style={{ verticalAlign: 'middle', padding: '12px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12, flexShrink: 0 }}>
                                {apt.patient.split(' ').map(n => n[0]).join('')}
                              </div>
                              <div>
                                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{apt.patient}</div>
                                <div style={{ fontSize: 11, color: '#64748B' }}>
                                  {apt.patientMeta || `PID: ${apt.pid || apt.pIdKey} • ${apt.age ? `${apt.age} Yrs` : apt.phone}`}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td style={{ verticalAlign: 'middle', padding: '12px 16px' }}>
                            <div>
                              <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{apt.doctor}</div>
                              <div style={{ fontSize: 11.5, color: '#64748B' }}>{apt.doctorDept || apt.dept}</div>
                            </div>
                          </td>
                          <td style={{ verticalAlign: 'middle', padding: '12px 16px' }}>
                            {renderTypeBadge(apt.type)}
                          </td>
                          <td style={{ verticalAlign: 'middle', padding: '12px 16px' }}>
                            <span style={{
                              fontSize: 12, fontWeight: 700,
                              color: apt.status === 'Live' ? '#7C3AED' : apt.status === 'Cancelled' ? '#64748B' : apt.status === 'Pending' ? '#D97706' : '#1468EA',
                              background: apt.status === 'Live' ? '#F5F3FF' : apt.status === 'Cancelled' ? '#F1F5F9' : apt.status === 'Pending' ? '#FEF3C7' : '#EFF6FF',
                              border: apt.status === 'Live' ? '1px solid #DDD6FE' : apt.status === 'Cancelled' ? '1px solid #E2E8F0' : '1px solid transparent',
                              padding: '3.5px 10px', borderRadius: 12, display: 'inline-flex', alignItems: 'center', gap: 5,
                              whiteSpace: 'nowrap'
                            }}>
                              <span style={{
                                width: 6, height: 6, borderRadius: '50%',
                                background: apt.status === 'Live' ? '#8B5CF6' : apt.status === 'Cancelled' ? '#94A3B8' : apt.status === 'Pending' ? '#D97706' : '#1468EA'
                              }} />
                              {apt.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '12px 16px' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                              {apt.phone && (
                                <button
                                  onClick={() => window.open(`tel:${apt.phone}`)}
                                  style={{
                                    border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA',
                                    width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer', transition: 'all 150ms ease', flexShrink: 0,
                                    marginRight: 10
                                  }}
                                  onMouseEnter={e => { e.currentTarget.style.background = '#DBEAFE'; e.currentTarget.style.borderColor = '#93C5FD'; }}
                                  onMouseLeave={e => { e.currentTarget.style.background = '#EFF6FF'; e.currentTarget.style.borderColor = '#BFDBFE'; }}
                                  title={`Call ${apt.patient} (${apt.phone})`}
                                >
                                  <Phone size={13} />
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  const targetP = (patients || []).find(p => p.patientId === apt.pid || p.id === apt.pIdKey || p.name.toLowerCase() === apt.patient.toLowerCase()) || patients[0];
                                  setSelectedPatientId(targetP.id);
                                  navigate('/patient-history', { state: { mode: 'detail', patientId: targetP.id } });
                                }}
                                style={{
                                  border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA',
                                  padding: '4.5px 12px', borderRadius: 9999, cursor: 'pointer', fontSize: 11.5,
                                  fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5,
                                  whiteSpace: 'nowrap', transition: 'all 150ms ease'
                                }}
                              >
                                <User size={12} color="#1468EA" /> View Profile
                              </button>
                              <button
                                onClick={() => setViewingAppt(apt)}
                                style={{
                                  border: '1px solid #E2E8F0', background: '#F8FAFC', color: '#475569',
                                  padding: '4.5px 12px', borderRadius: 9999, cursor: 'pointer', fontSize: 11.5,
                                  fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5,
                                  whiteSpace: 'nowrap', transition: 'all 150ms ease'
                                }}
                              >
                                <Eye size={12} color="#64748B" /> Details
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '40px 20px' }}>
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
          )}

          {/* TAB 3: UPCOMING APPOINTMENTS */}
          {topTab === 'upcoming' && (
            <div className="card" style={{ flex: 1, overflowY: 'auto' }}>
              <div className="card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px' }}>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', margin: 0 }}>Upcoming Appointments</h3>
                  <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>{getUpcomingDisplayDate()}</div>
                </div>

                <div className="header-search" style={{ width: 260 }}>
                  <Search size={13} className="header-search__icon" />
                  <input
                    type="text"
                    className="header-search__input"
                    style={{ fontSize: 12 }}
                    placeholder="Search in upcoming appointments..."
                    value={upcomingSearchText}
                    onChange={e => setUpcomingSearchText(e.target.value)}
                  />
                </div>
              </div>

              <div className="table-wrapper" style={{ overflowX: 'auto', paddingRight: 4 }}>
                <table className="data-table" style={{ width: '100%', tableLayout: 'fixed' }}>
                  <thead>
                    <tr>
                      <th style={{ width: '20%', textAlign: 'left' }}>PATIENT</th>
                      <th style={{ width: '18%', textAlign: 'left' }}>DOCTOR</th>
                      <th style={{ width: '12%', textAlign: 'left' }}>TYPE</th>
                      <th style={{ width: '17%', textAlign: 'left' }}>DATE & TIME</th>
                      <th style={{ width: '9%', textAlign: 'left' }}>STATUS</th>
                      <th style={{ width: '24%', textAlign: 'right', paddingRight: 12 }}>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcomingApptsList.filter(apt =>
                      apt.patient.toLowerCase().includes(upcomingSearchText.toLowerCase()) ||
                      apt.pid.toLowerCase().includes(upcomingSearchText.toLowerCase()) ||
                      apt.doctor.toLowerCase().includes(upcomingSearchText.toLowerCase())
                    ).length > 0 ? (
                      upcomingApptsList.filter(apt =>
                        apt.patient.toLowerCase().includes(upcomingSearchText.toLowerCase()) ||
                        apt.pid.toLowerCase().includes(upcomingSearchText.toLowerCase()) ||
                        apt.doctor.toLowerCase().includes(upcomingSearchText.toLowerCase())
                      ).map(apt => (
                        <tr key={apt.id} className="appointment-row-hover">
                          <td style={{ verticalAlign: 'middle' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 11, flexShrink: 0 }}>
                                {apt.patient.split(' ').map(n => n[0]).join('')}
                              </div>
                              <div>
                                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 12.5 }}>{apt.patient}</div>
                                <div style={{ fontSize: 10.5, color: '#64748B' }}>PID: {apt.pid} • {apt.age} Yrs</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ verticalAlign: 'middle' }}>
                            <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 12 }}>{apt.doctor}</div>
                            <div style={{ fontSize: 10.5, color: '#64748B' }}>{apt.doctorDept}</div>
                          </td>
                          <td style={{ verticalAlign: 'middle' }}>
                            {renderTypeBadge(apt.type)}
                          </td>
                          <td style={{ verticalAlign: 'middle' }}>
                            <span style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <CalendarIcon size={12} color="#64748B" /> {apt.dateTime}
                            </span>
                          </td>
                          <td style={{ verticalAlign: 'middle' }}>
                            <span className="badge badge--primary">● {apt.status}</span>
                          </td>
                          <td style={{ textAlign: 'right', verticalAlign: 'middle', paddingRight: 12 }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                              {apt.phone && (
                                <button
                                  onClick={() => window.open(`tel:${apt.phone}`)}
                                  style={{
                                    border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA',
                                    width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer', transition: 'all 150ms ease', flexShrink: 0,
                                    marginRight: 10
                                  }}
                                  onMouseEnter={e => { e.currentTarget.style.background = '#DBEAFE'; e.currentTarget.style.borderColor = '#93C5FD'; }}
                                  onMouseLeave={e => { e.currentTarget.style.background = '#EFF6FF'; e.currentTarget.style.borderColor = '#BFDBFE'; }}
                                  title={`Call ${apt.patient} (${apt.phone})`}
                                >
                                  <Phone size={13} />
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  const targetP = (patients || []).find(p => p.patientId === apt.pid || p.id === apt.pIdKey || p.name.toLowerCase() === apt.patient.toLowerCase()) || patients[0];
                                  setSelectedPatientId(targetP.id);
                                  navigate('/patient-history', { state: { mode: 'detail', patientId: targetP.id } });
                                }}
                                style={{
                                  border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA',
                                  padding: '4.5px 12px', borderRadius: 9999, cursor: 'pointer', fontSize: 11.5,
                                  fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5,
                                  whiteSpace: 'nowrap', transition: 'all 150ms ease'
                                }}
                              >
                                <User size={12} color="#1468EA" /> View Profile
                              </button>
                              <button
                                onClick={() => setViewingAppt(apt)}
                                style={{
                                  border: '1px solid #E2E8F0', background: '#F8FAFC', color: '#475569',
                                  padding: '4.5px 12px', borderRadius: 9999, cursor: 'pointer', fontSize: 11.5,
                                  fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5,
                                  whiteSpace: 'nowrap', transition: 'all 150ms ease'
                                }}
                              >
                                <Eye size={12} color="#64748B" /> Details
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '40px 20px' }}>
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
          )}

      {/* Details Pop-up Card (Right-aligned, medium sleek size, slide from right near ACTION column) */}
      {viewingAppt && (
        <div
          onClick={() => setViewingAppt(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9999,
            background: 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: 40,
            paddingLeft: 20,
            pointerEvents: 'auto'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              width: 390,
              maxWidth: '90vw',
              boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.2), 0 8px 20px -4px rgba(0, 0, 0, 0.08)',
              border: '1.5px solid #E2E8F0',
              overflow: 'hidden',
              animation: 'popoverSlideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards'
            }}
          >
            {/* Card Header */}
            <div style={{
              padding: '12px 16px',
              background: 'linear-gradient(135deg, #F8FAFC 0%, #EFF6FF 100%)',
              borderBottom: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justify: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 8, background: '#EFF6FF', color: '#1468EA',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #BFDBFE'
                }}>
                  <Info size={15} color="#1468EA" />
                </div>
                <div>
                  <h3 style={{ fontSize: 14, fontWeight: 800, color: '#0F172A', margin: 0 }}>
                    Appointment Details
                  </h3>
                  <div style={{ fontSize: 10.5, color: '#64748B', marginTop: 1 }}>Real-time overview & clinical summary</div>
                </div>
              </div>
            </div>

            {/* Card Body */}
            <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {/* Patient Info Banner */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 12px', background: '#F8FAFC', borderRadius: 12,
                border: '1px solid #E2E8F0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg, #1468EA 0%, #2563EB 100%)',
                    color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontSize: 13.5, boxShadow: '0 3px 8px rgba(20, 104, 234, 0.22)', flexShrink: 0
                  }}>
                    {viewingAppt.patient ? viewingAppt.patient.split(' ').map(n => n[0]).join('') : 'PT'}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: '#0F172A' }}>{viewingAppt.patient}</div>
                    <div style={{ fontSize: 11, color: '#475569', marginTop: 1, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 600, color: '#1468EA', background: '#EFF6FF', padding: '1px 6px', borderRadius: 4, border: '1px solid #BFDBFE', fontSize: 10 }}>
                        ID: {viewingAppt.pid || 'PT-2026-8801'}
                      </span>
                      <span>• {viewingAppt.phone || '+91 63023 28008'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid Info Boxes */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div style={{ background: '#F8FAFC', padding: '9px 11px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Doctor</div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{viewingAppt.doctor}</div>
                  <div style={{ fontSize: 10.5, color: '#1468EA', fontWeight: 600, marginTop: 1 }}>{viewingAppt.doctorDept}</div>
                </div>

                <div style={{ background: '#F8FAFC', padding: '9px 11px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Type</div>
                  <div style={{ marginTop: 4 }}>{renderTypeBadge(viewingAppt.type)}</div>
                </div>

                <div style={{ background: '#F8FAFC', padding: '9px 11px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Date & Time</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} color="#1468EA" /> {viewingAppt.time || viewingAppt.dateTime}
                  </div>
                </div>

                <div style={{ background: '#F8FAFC', padding: '9px 11px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Status</div>
                  <div style={{ marginTop: 4 }}>
                    <select
                      aria-label="Update appointment status"
                      value={viewingAppt.status}
                      onChange={(e) => {
                        const newStatus = e.target.value;
                        updateAppointmentStatus(viewingAppt.id, newStatus);
                        setViewingAppt((prev) => (prev ? { ...prev, status: newStatus } : prev));
                      }}
                      style={{
                        fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 8,
                        border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA',
                        cursor: 'pointer', fontFamily: 'inherit', width: '100%'
                      }}
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Pending">Pending</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Reason / Notes */}
              <div style={{ background: '#F8FAFC', padding: '9px 11px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Reason / Clinical Notes</div>
                <div style={{ fontSize: 11.5, color: '#334155', marginTop: 4, lineHeight: '1.4' }}>
                  {viewingAppt.notes || 'Routine consultation and health evaluation.'}
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div style={{ padding: '10px 16px', background: '#F8FAFC', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                onClick={() => {
                  const targetP = (patients || []).find(p => p.patientId === viewingAppt.pid || p.id === viewingAppt.pIdKey || p.name.toLowerCase() === viewingAppt.patient.toLowerCase()) || patients[0];
                  setViewingAppt(null);
                  setSelectedPatientId(targetP.id);
                  navigate('/patient-history', { state: { mode: 'detail', patientId: targetP.id } });
                }}
                style={{
                  border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA',
                  padding: '5.5px 12px', borderRadius: 8, fontSize: 11.5, fontWeight: 700, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 5, transition: 'all 150ms ease',
                  boxShadow: '0 2px 4px rgba(20, 104, 234, 0.08)'
                }}
              >
                <User size={13} color="#1468EA" /> View Full Profile
              </button>

              <button
                onClick={() => setViewingAppt(null)}
                style={{
                  border: 'none', background: '#1468EA', color: '#FFFFFF',
                  padding: '5.5px 18px', fontSize: 11.5, fontWeight: 700, borderRadius: 8, cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(20, 104, 234, 0.22)'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONTEXTUAL PATIENT PROFILE POP-UP (Clean, Shorter Card, No Background Blur, Anchored Near Selected Patient) */}
      {viewingPatientModal && (
        <div
          onClick={() => setViewingPatientModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'transparent', /* 100% CLEAR - NO BLUR, NO DIMMING, ALL PAGE FULLY VISIBLE */
            pointerEvents: 'auto'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: patientProfileCoords ? patientProfileCoords.top : 100,
              left: patientProfileCoords ? patientProfileCoords.left : 540,
              width: 420,
              maxWidth: 'calc(100vw - 32px)',
              maxHeight: 'calc(100vh - 30px)',
              background: '#FFFFFF',
              borderRadius: 16,
              border: '1.5px solid #E2E8F0',
              boxShadow: '0 20px 48px -10px rgba(15, 23, 42, 0.22), 0 2px 8px rgba(0, 0, 0, 0.04)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              animation: 'popoverScaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards'
            }}
          >
            {/* Header: Compact with Profile Icon, Title, ID, and Close Button */}
            <div style={{
              padding: '10px 14px',
              background: 'linear-gradient(135deg, #F8FAFC 0%, #EFF6FF 100%)',
              borderBottom: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 8, background: '#EFF6FF', color: '#1468EA',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #BFDBFE'
                }}>
                  <User size={15} color="#1468EA" />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                    Patient Profile
                  </div>
                  <div style={{ fontSize: 10, color: '#64748B', marginTop: 1 }}>
                    {viewingPatientModal.patientId || 'PT-2026-8801'} • Biometrics Verified
                  </div>
                </div>
              </div>

              <button
                onClick={() => setViewingPatientModal(null)}
                style={{
                  width: 24, height: 24, borderRadius: '50%', border: '1px solid #E2E8F0',
                  background: '#FFFFFF', color: '#64748B', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', cursor: 'pointer', transition: 'all 150ms ease'
                }}
                title="Close pop-up"
              >
                <X size={13} />
              </button>
            </div>

            {/* Shorter Body: Compact Info Stack */}
            <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 9 }}>
              {/* Identity Row */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '8px 10px', background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #1468EA 0%, #2563EB 100%)',
                    color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontSize: 13, boxShadow: '0 2px 8px rgba(20, 104, 234, 0.25)', flexShrink: 0
                  }}>
                    {(viewingPatientModal.name || 'Patient').split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                      {viewingPatientModal.name}
                    </div>
                    <div style={{ fontSize: 10.5, color: '#64748B', marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span>{viewingPatientModal.age} Yrs</span>
                      <span>•</span>
                      <span>{viewingPatientModal.gender}</span>
                      <span>•</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, fontWeight: 600, color: '#1468EA' }}>
                        <Droplet size={10} color="#1468EA" /> {viewingPatientModal.blood || 'O+'}
                      </span>
                    </div>
                  </div>
                </div>

                <span style={{
                  fontSize: 10, fontWeight: 700, color: '#7C3AED', background: '#F5F3FF',
                  border: '1px solid #DDD6FE', padding: '2px 8px', borderRadius: 20
                }}>
                  ● Active
                </span>
              </div>

              {/* 4 Clinical Summary Cards in Compact 2x2 Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <div style={{ background: '#FFFFFF', padding: '7px 9px', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 9.5, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Stethoscope size={11} color="#1468EA" /> Doctor
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                    {viewingPatientModal.doctor || 'Dr. Arjun Patel'}
                  </div>
                  <div style={{ fontSize: 10, color: '#1468EA', fontWeight: 600 }}>
                    {viewingPatientModal.department || 'Cardiology'}
                  </div>
                </div>

                <div style={{ background: '#FFFFFF', padding: '7px 9px', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 9.5, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={11} color="#1468EA" /> Last Visit
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                    {viewingPatientModal.lastVisit || '—'}
                  </div>
                  <div style={{ fontSize: 10, color: '#64748B', fontWeight: 500 }}>
                    {patientRecords?.[viewingPatientModal.id]?.overview?.totalVisits ?? 0} Total Visits
                  </div>
                </div>

                <div style={{ background: '#FFFFFF', padding: '7px 9px', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 9.5, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Activity size={11} color="#1468EA" /> Condition
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                    {viewingPatientModal.condition || 'Routine Checkup'}
                  </div>
                  <div style={{ fontSize: 10, color: '#64748B', fontWeight: 500 }}>
                    Ongoing Care
                  </div>
                </div>

                <div style={{ background: '#FFFFFF', padding: '7px 9px', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 9.5, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <HeartPulse size={11} color="#1468EA" /> Vitals
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                    {patientRecords?.[viewingPatientModal.id]?.overview?.analytics?.recoveryScore
                      ? `${patientRecords[viewingPatientModal.id].overview.analytics.recoveryScore} Score`
                      : 'Not recorded'}
                  </div>
                  <div style={{ fontSize: 10, color: '#64748B', fontWeight: 500 }}>
                    {patientRecords?.[viewingPatientModal.id]?.overview?.vitals || 'No vitals logged yet'}
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div style={{ background: '#F8FAFC', padding: '8px 10px', borderRadius: 8, border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#0F172A', fontWeight: 600 }}>
                    <Phone size={11} color="#1468EA" /> {viewingPatientModal.phone || '—'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748B' }}>
                    <Mail size={11} color="#64748B" /> {viewingPatientModal.email || '—'}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10.5, color: '#475569' }}>
                  <MapPin size={11} color="#94A3B8" style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {viewingPatientModal.address || '—'}
                  </span>
                </div>
              </div>

              {/* Concise Clinical Note */}
              <div style={{
                background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 8,
                padding: '6px 10px', fontSize: 10.5, color: '#1E40AF', lineHeight: 1.4,
                display: 'flex', alignItems: 'center', gap: 6
              }}>
                <FileText size={12} color="#1468EA" style={{ flexShrink: 0 }} />
                <span>
                  {patientRecords?.[viewingPatientModal.id]?.overview?.quickSummary?.[0] ||
                    `Patient ${viewingPatientModal.name} — ${viewingPatientModal.condition || 'No clinical summary recorded yet.'}`}
                </span>
              </div>
            </div>

            {/* Compact Footer */}
            <div style={{
              padding: '8px 14px',
              background: '#F8FAFC',
              borderTop: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <button
                onClick={() => setViewingPatientModal(null)}
                style={{
                  border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#475569',
                  padding: '5px 12px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                  cursor: 'pointer', transition: 'all 150ms ease'
                }}
              >
                Close
              </button>

              <button
                onClick={() => {
                  const targetId = viewingPatientModal.id;
                  setSelectedPatientId(targetId);
                  setViewingPatientModal(null);
                  navigate('/patient-history', { state: { mode: 'detail', patientId: targetId } });
                }}
                style={{
                  border: 'none', background: '#1468EA', color: '#FFFFFF',
                  padding: '5px 14px', borderRadius: 6, fontSize: 11, fontWeight: 700,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                  boxShadow: '0 2px 6px rgba(20, 104, 234, 0.22)', transition: 'all 150ms ease'
                }}
              >
                Open Full Patient History <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
