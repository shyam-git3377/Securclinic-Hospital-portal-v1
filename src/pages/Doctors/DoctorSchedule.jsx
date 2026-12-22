import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Edit, Clock, Trash2, Plus, Copy, Calendar as CalendarIcon,
  CheckCircle2, AlertCircle, Award, ChevronLeft, ChevronRight, Save, Info,
  ShieldCheck, X, Check
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export default function DoctorSchedule() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { doctors, updateDoctorSchedule } = usePortal();

  const doctor = doctors.find(d => d.id === id) || doctors[0];

  // Real dynamic dates & calendar
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [viewDate, setViewDate] = useState(() => new Date());

  const monthNamesLong = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayMapByIndex = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const fullDayNames = {
    Mon: 'Monday',
    Tue: 'Tuesday',
    Wed: 'Wednesday',
    Thu: 'Thursday',
    Fri: 'Friday',
    Sat: 'Saturday',
    Sun: 'Sunday'
  };

  const selectedDayOfWeek = dayMapByIndex[selectedDate.getDay()];
  const selectedDateFormatted = `${selectedDate.getDate()} ${monthNamesLong[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;

  // Weekly schedule with separate slots for each day
  const [weeklySchedule, setWeeklySchedule] = useState({
    Mon: {
      time: '09:00 AM - 05:30 PM',
      active: true,
      slots: [
        { start: '09:00 AM', end: '01:00 PM' },
        { start: '02:00 PM', end: '05:30 PM' }
      ]
    },
    Tue: {
      time: '09:00 AM - 05:30 PM',
      active: true,
      slots: [
        { start: '09:00 AM', end: '11:00 AM' },
        { start: '11:30 AM', end: '01:30 PM' },
        { start: '03:30 PM', end: '05:30 PM' }
      ]
    },
    Wed: {
      time: '09:00 AM - 05:30 PM',
      active: true,
      slots: [
        { start: '09:00 AM', end: '01:00 PM' },
        { start: '02:00 PM', end: '05:30 PM' }
      ]
    },
    Thu: {
      time: '09:00 AM - 05:30 PM',
      active: true,
      slots: [
        { start: '09:00 AM', end: '01:00 PM' },
        { start: '02:00 PM', end: '05:30 PM' }
      ]
    },
    Fri: {
      time: '09:00 AM - 05:30 PM',
      active: true,
      slots: [
        { start: '09:00 AM', end: '01:00 PM' },
        { start: '02:00 PM', end: '05:30 PM' }
      ]
    },
    Sat: {
      time: '09:00 AM - 01:30 PM',
      active: true,
      slots: [
        { start: '09:00 AM', end: '01:30 PM' }
      ]
    },
    Sun: {
      time: 'Unavailable',
      active: false,
      slots: []
    }
  });

  // Copy to Another Day modal state
  const [copyModalOpen, setCopyModalOpen] = useState(false);
  const [targetDays, setTargetDays] = useState(['Wed', 'Thu', 'Fri']);

  // Toast notification
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Month navigation
  const handlePrevMonth = () => {
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleJumpToToday = () => {
    const now = new Date();
    setSelectedDate(now);
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  // Helper date comparisons
  const isSameDay = (d1, d2) => {
    if (!d1 || !d2) return false;
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  const isTodayDate = (d) => {
    const now = new Date();
    return isSameDay(d, now);
  };

  // When clicking a date in the calendar
  const handleSelectCalendarDate = (item) => {
    setSelectedDate(item.dateObj);
    if (!item.currentMonth) {
      setViewDate(new Date(item.dateObj.getFullYear(), item.dateObj.getMonth(), 1));
    }
  };

  // When clicking a day in the Weekly Schedule Overview (Mon, Tue, etc.)
  const handleSelectDayOfWeek = (dayKey) => {
    const targetDayIndex = dayMapByIndex.indexOf(dayKey);
    const currentDayIndex = selectedDate.getDay();
    const diff = targetDayIndex - currentDayIndex;
    const newDate = new Date(selectedDate);
    newDate.setDate(selectedDate.getDate() + diff);
    setSelectedDate(newDate);
    if (newDate.getMonth() !== viewDate.getMonth() || newDate.getFullYear() !== viewDate.getFullYear()) {
      setViewDate(new Date(newDate.getFullYear(), newDate.getMonth(), 1));
    }
  };

  // Slots for the currently selected day
  const currentDayData = weeklySchedule[selectedDayOfWeek] || { time: 'Unavailable', active: false, slots: [] };
  const currentSlots = currentDayData.slots || [];

  const handleAddTimeSlot = () => {
    const updatedSlots = [...currentSlots, { start: '06:00 PM', end: '08:00 PM' }];
    const timeRange = `${updatedSlots[0]?.start} - ${updatedSlots[updatedSlots.length - 1]?.end}`;
    setWeeklySchedule({
      ...weeklySchedule,
      [selectedDayOfWeek]: {
        ...currentDayData,
        active: true,
        time: timeRange,
        slots: updatedSlots
      }
    });
    showToast(`Added new slot for ${fullDayNames[selectedDayOfWeek]}.`);
  };

  const handleDeleteTimeSlot = (idx) => {
    const updatedSlots = currentSlots.filter((_, i) => i !== idx);
    const hasSlots = updatedSlots.length > 0;
    const timeRange = hasSlots ? `${updatedSlots[0]?.start} - ${updatedSlots[updatedSlots.length - 1]?.end}` : 'Unavailable';
    setWeeklySchedule({
      ...weeklySchedule,
      [selectedDayOfWeek]: {
        ...currentDayData,
        active: hasSlots,
        time: timeRange,
        slots: updatedSlots
      }
    });
  };

  const handleUpdateSlot = (idx, field, value) => {
    const updatedSlots = [...currentSlots];
    updatedSlots[idx] = { ...updatedSlots[idx], [field]: value };
    const timeRange = `${updatedSlots[0]?.start} - ${updatedSlots[updatedSlots.length - 1]?.end}`;
    setWeeklySchedule({
      ...weeklySchedule,
      [selectedDayOfWeek]: {
        ...currentDayData,
        time: timeRange,
        slots: updatedSlots
      }
    });
  };

  const handleApplyCopy = () => {
    if (targetDays.length === 0) {
      setCopyModalOpen(false);
      return;
    }
    const updated = { ...weeklySchedule };
    targetDays.forEach(d => {
      updated[d] = {
        ...updated[d],
        active: true,
        time: currentDayData.time,
        slots: JSON.parse(JSON.stringify(currentSlots))
      };
    });
    setWeeklySchedule(updated);
    setCopyModalOpen(false);
    showToast(`Time slots copied from ${fullDayNames[selectedDayOfWeek]} to ${targetDays.join(', ')}!`);
  };

  const handleSaveSchedule = () => {
    if (updateDoctorSchedule) {
      updateDoctorSchedule(doctor.id, weeklySchedule);
    }
    navigate('/doctors');
  };

  // Compute Real Dynamic Calendar Grid for viewDate
  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();

  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();
  const daysInCurrentMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const calendarDays = [];

  // Previous month overflow days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dNum = daysInPrevMonth - i;
    calendarDays.push({
      day: dNum,
      currentMonth: false,
      dateObj: new Date(viewYear, viewMonth - 1, dNum)
    });
  }

  // Current month days
  for (let d = 1; d <= daysInCurrentMonth; d++) {
    calendarDays.push({
      day: d,
      currentMonth: true,
      dateObj: new Date(viewYear, viewMonth, d)
    });
  }

  // Next month overflow days (fill grid to 35 or 42 cells)
  const totalGridCells = calendarDays.length <= 35 ? 35 : 42;
  const remainingCells = totalGridCells - calendarDays.length;
  for (let d = 1; d <= remainingCells; d++) {
    calendarDays.push({
      day: d,
      currentMonth: false,
      dateObj: new Date(viewYear, viewMonth + 1, d)
    });
  }

  const daysOfWeekKeys = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div
      className="page-content"
      style={{
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        padding: '14px 28px 20px 28px',
        gap: 12,
        maxWidth: '100%',
        width: '100%'
      }}
    >
      {/* Keyframe & Hover Styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInDown {
          from { opacity: 0; transform: translate(-50%, -20px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .schedule-animated {
          animation: fadeIn 220ms ease-out forwards;
        }
        .day-tab-card {
          cursor: pointer;
          transition: all 160ms cubic-bezier(0.16, 1, 0.3, 1);
        }
        .day-tab-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(20, 104, 234, 0.12);
        }
      `}</style>

      {/* Toast Notification Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          background: '#0F172A',
          color: '#FFFFFF',
          padding: '10px 22px',
          borderRadius: 10,
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontSize: 13,
          fontWeight: 600,
          animation: 'slideInDown 200ms ease-out forwards'
        }}>
          <ShieldCheck size={17} color="#22C55E" />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            style={{ background: 'transparent', border: 'none', color: '#94A3B8', cursor: 'pointer', marginLeft: 8, display: 'flex' }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="schedule-animated" style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 16,
        minHeight: 'calc(100vh - 125px)',
        boxSizing: 'border-box'
      }}>
        {/* Top Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => navigate('/doctors')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  margin: 0,
                  cursor: 'pointer',
                  color: '#0F172A',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 160ms ease',
                  lineHeight: 1
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.color = '#1468EA';
                  e.currentTarget.style.transform = 'translateX(-3px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.color = '#0F172A';
                  e.currentTarget.style.transform = 'translateX(0)';
                }}
                title="Back to Doctors Profile"
                aria-label="Back to Doctors Profile"
              >
                <ChevronLeft size={24} strokeWidth={2.6} />
              </button>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.3px' }}>Doctor Schedule</h1>
            </div>
            <p style={{ fontSize: 12.5, color: '#64748B', margin: '3px 0 0 32px' }}>Manage availability schedule for appointments</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Save Schedule Button */}
            <button
              onClick={handleSaveSchedule}
              style={{
                padding: '7.5px 22px',
                fontSize: 13,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                borderRadius: 9999,
                border: 'none',
                background: '#1468EA',
                color: '#FFFFFF',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(20, 104, 234, 0.28)',
                transition: 'all 150ms ease'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = '#0E56C9';
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(20, 104, 234, 0.35)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = '#1468EA';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(20, 104, 234, 0.28)';
              }}
            >
              <Save size={14} />
              <span>Save Schedule</span>
            </button>

            {/* Cancel Button */}
            <button
              onClick={() => navigate('/doctors')}
              style={{
                padding: '7.5px 20px',
                fontSize: 13,
                fontWeight: 600,
                borderRadius: 9999,
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#334155',
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                transition: 'all 150ms ease'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = '#F8FAFC';
                e.currentTarget.style.borderColor = '#94A3B8';
                e.currentTarget.style.color = '#0F172A';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = '#FFFFFF';
                e.currentTarget.style.borderColor = '#CBD5E1';
                e.currentTarget.style.color = '#334155';
              }}
            >
              Cancel
            </button>

            {/* Edit Profile Button */}
            <button
              onClick={() => navigate('/doctors', { state: { editDoctorId: doctor.id } })}
              style={{
                padding: '7.5px 18px',
                fontSize: 13,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                borderRadius: 9999,
                border: '1px solid #BFDBFE',
                background: '#EFF6FF',
                color: '#1468EA',
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                transition: 'all 160ms cubic-bezier(0.16, 1, 0.3, 1)'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = '#DBEAFE';
                e.currentTarget.style.borderColor = '#93C5FD';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = '#EFF6FF';
                e.currentTarget.style.borderColor = '#BFDBFE';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
              title="Edit doctor profile details"
            >
              <Edit size={14} color="#1468EA" />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>

        {/* Doctor Info Summary Card Header */}
        <div className="card" style={{ padding: '12px 22px', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, boxShadow: '0 1px 4px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 44, height: 44, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 16,
              border: '2px solid #BFDBFE', flexShrink: 0
            }}>
              {doctor.initials}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <h2 style={{ fontSize: 17, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.2px' }}>{doctor.name}</h2>
                <span className="badge badge--primary" style={{ fontSize: 11, padding: '2.5px 9px', borderRadius: 20 }}>{doctor.department}</span>
              </div>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                {doctor.qualification} • {doctor.title || doctor.specialty} <span style={{ color: '#94A3B8' }}>• {doctor.department} Department</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 28, fontSize: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Award size={18} color="#94A3B8" />
              <div>
                <div style={{ color: '#64748B', fontSize: 10.5, fontWeight: 600 }}>Experience</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', marginTop: 1 }}>{doctor.experience || '12+ Years'}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Clock size={18} color="#94A3B8" />
              <div>
                <div style={{ color: '#64748B', fontSize: 10.5, fontWeight: 600 }}>Consultation Time</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', marginTop: 1 }}>{doctor.consultTime || '20 mins'}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <CalendarIcon size={18} color="#94A3B8" />
              <div>
                <div style={{ color: '#64748B', fontSize: 10.5, fontWeight: 600 }}>Working Days</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', marginTop: 1 }}>{doctor.workingDays || 'Mon - Sat'}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Column Schedule Grid (Fills Vertical Space Generously) */}
        <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: 16, flex: 1, alignItems: 'stretch' }}>
          {/* Left Column: Select Date Calendar with Circular Date Selectors */}
          <div
            className="card"
            style={{
              padding: '16px 18px',
              borderRadius: 14,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxSizing: 'border-box'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div style={{ fontSize: 14.5, fontWeight: 800, color: '#0F172A' }}>Select Date</div>
                {/* Month Navigation */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                  <button
                    onClick={handlePrevMonth}
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B', display: 'flex', padding: 4, borderRadius: 6, transition: 'all 120ms ease' }}
                    onMouseEnter={e => { e.currentTarget.style.color = '#1468EA'; e.currentTarget.style.background = '#EFF6FF'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = '#64748B'; e.currentTarget.style.background = 'transparent'; }}
                    title="Previous Month"
                    aria-label="Previous Month"
                  >
                    <ChevronLeft size={17} />
                  </button>
                  <span style={{ fontWeight: 800, fontSize: 13, color: '#0F172A', minWidth: 120, textAlign: 'center' }}>
                    {monthNamesLong[viewMonth]} {viewYear}
                  </span>
                  <button
                    onClick={handleNextMonth}
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B', display: 'flex', padding: 4, borderRadius: 6, transition: 'all 120ms ease' }}
                    onMouseEnter={e => { e.currentTarget.style.color = '#1468EA'; e.currentTarget.style.background = '#EFF6FF'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = '#64748B'; e.currentTarget.style.background = 'transparent'; }}
                    title="Next Month"
                    aria-label="Next Month"
                  >
                    <ChevronRight size={17} />
                  </button>

                  <button
                    onClick={handleJumpToToday}
                    style={{
                      border: '1px solid #BFDBFE',
                      background: isTodayDate(selectedDate) && viewMonth === (new Date()).getMonth() && viewYear === (new Date()).getFullYear() ? '#EFF6FF' : '#FFFFFF',
                      color: '#1468EA',
                      fontSize: 10.5,
                      fontWeight: 700,
                      padding: '2.5px 8px',
                      borderRadius: 6,
                      cursor: 'pointer',
                      marginLeft: 4,
                      transition: 'all 120ms ease'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#DBEAFE'}
                    onMouseLeave={e => e.currentTarget.style.background = isTodayDate(selectedDate) && viewMonth === (new Date()).getMonth() && viewYear === (new Date()).getFullYear() ? '#EFF6FF' : '#FFFFFF'}
                    title="Jump to Today's Date"
                  >
                    Today
                  </button>
                </div>
              </div>

              {/* Day Headers */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontSize: 11, fontWeight: 700, color: '#64748B', marginBottom: 8 }}>
                <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
              </div>

              {/* Circle Date Selectors Grid (Dynamic & Fully Interactive) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', rowGap: 6, columnGap: 4, textAlign: 'center' }}>
                {calendarDays.map((item, i) => {
                  const isSelected = isSameDay(item.dateObj, selectedDate);
                  const isToday = isTodayDate(item.dateObj);
                  const dayKey = dayMapByIndex[item.dateObj.getDay()];
                  const isAvailable = weeklySchedule[dayKey]?.active && (weeklySchedule[dayKey]?.slots?.length || 0) > 0;

                  return (
                    <div
                      key={i}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 32 }}
                    >
                      <button
                        onClick={() => handleSelectCalendarDate(item)}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          border: isSelected ? '2px solid #1468EA' : isToday ? '2px solid #3B82F6' : 'none',
                          background: isSelected ? '#1468EA' : isToday ? '#EFF6FF' : 'transparent',
                          color: isSelected ? '#FFFFFF' : !item.currentMonth ? '#CBD5E1' : isToday ? '#1468EA' : isAvailable ? '#0F172A' : '#94A3B8',
                          fontWeight: isSelected || isToday ? 800 : item.currentMonth ? 600 : 400,
                          fontSize: 12,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 140ms ease',
                          boxShadow: isSelected ? '0 2px 8px rgba(20, 104, 234, 0.35)' : 'none',
                          padding: 0,
                          position: 'relative'
                        }}
                        onMouseEnter={e => {
                          if (!isSelected) {
                            e.currentTarget.style.background = '#EFF6FF';
                            e.currentTarget.style.color = '#1468EA';
                          }
                        }}
                        onMouseLeave={e => {
                          if (!isSelected) {
                            e.currentTarget.style.background = isToday ? '#EFF6FF' : 'transparent';
                            e.currentTarget.style.color = !item.currentMonth ? '#CBD5E1' : isToday ? '#1468EA' : isAvailable ? '#0F172A' : '#94A3B8';
                          }
                        }}
                        title={`${item.dateObj.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}${isToday ? ' (Today)' : ''}`}
                      >
                        {item.day}
                        {isToday && !isSelected && (
                          <span style={{
                            position: 'absolute',
                            bottom: 2,
                            width: 3.5,
                            height: 3.5,
                            borderRadius: '50%',
                            background: '#1468EA'
                          }} />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              {/* Selected Date Summary Card (Fills space meaningfully) */}
              <div style={{
                marginTop: 14,
                padding: '11px 14px',
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
              }}>
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0F172A' }}>
                    {fullDayNames[selectedDayOfWeek]}, {selectedDateFormatted}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>
                    {weeklySchedule[selectedDayOfWeek]?.time || 'Unavailable'}
                  </div>
                </div>
                <span
                  className={`badge badge--${currentSlots.length > 0 ? 'primary' : 'secondary'}`}
                  style={{ fontSize: 11, padding: '4px 10px', borderRadius: 20 }}
                >
                  {currentSlots.length > 0 ? `${currentSlots.length} Slots` : 'Unavailable'}
                </span>
              </div>

              {/* Legend at bottom of calendar */}
              <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 18, fontSize: 11.5, color: '#64748B', paddingTop: 10, borderTop: '1px solid #F1F5F9' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#1468EA' }} /> Available
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#CBD5E1' }} /> Unavailable
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Set Available Time Slots for Selected Day */}
          <div
            className="card"
            style={{
              padding: '16px 22px',
              borderRadius: 14,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxSizing: 'border-box',
              flex: 1
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CalendarIcon size={17} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14.5, fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 8 }}>
                      Set Available Time Slots
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#1468EA', background: '#EFF6FF', padding: '2px 10px', borderRadius: 20 }}>
                        {currentSlots.length} Slots Active
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                      {fullDayNames[selectedDayOfWeek]}, {selectedDateFormatted}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setCopyModalOpen(true)}
                  style={{
                    border: '1.5px solid #BFDBFE',
                    background: '#EFF6FF',
                    color: '#1468EA',
                    padding: '6px 14px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    transition: 'all 140ms ease'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#DBEAFE'}
                  onMouseLeave={e => e.currentTarget.style.background = '#EFF6FF'}
                >
                  <Copy size={13} /> Copy to another day
                </button>
              </div>

              {/* Time Slot Input Rows Container (Spacious and breathable) */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  maxHeight: 280,
                  overflowY: 'auto',
                  paddingRight: 6,
                  scrollbarWidth: 'thin'
                }}
              >
                {currentSlots.length > 0 ? (
                  currentSlots.map((slot, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: 12,
                        padding: '9px 16px',
                        flexShrink: 0,
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)'
                      }}
                    >
                      <span style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: '#1468EA',
                        background: '#EFF6FF',
                        padding: '4px 10px',
                        borderRadius: 8,
                        flexShrink: 0
                      }}>
                        Slot {idx + 1}
                      </span>

                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ position: 'relative', flex: 1 }}>
                          <input
                            type="text"
                            className="form-input"
                            style={{ paddingRight: 32, fontSize: 13, fontWeight: 600, height: 38, borderRadius: 8 }}
                            value={slot.start}
                            onChange={e => handleUpdateSlot(idx, 'start', e.target.value)}
                          />
                          <Clock size={15} color="#94A3B8" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }} />
                        </div>

                        <span style={{ fontSize: 12, color: '#64748B', fontWeight: 700 }}>to</span>

                        <div style={{ position: 'relative', flex: 1 }}>
                          <input
                            type="text"
                            className="form-input"
                            style={{ paddingRight: 32, fontSize: 13, fontWeight: 600, height: 38, borderRadius: 8 }}
                            value={slot.end}
                            onChange={e => handleUpdateSlot(idx, 'end', e.target.value)}
                          />
                          <Clock size={15} color="#94A3B8" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }} />
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteTimeSlot(idx)}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: '#94A3B8',
                          cursor: 'pointer',
                          padding: 7,
                          display: 'flex',
                          alignItems: 'center',
                          borderRadius: 8,
                          transition: 'all 140ms ease'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.color = '#EF4444';
                          e.currentTarget.style.background = '#FEF2F2';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.color = '#94A3B8';
                          e.currentTarget.style.background = 'transparent';
                        }}
                        title="Delete Time Slot"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div style={{ padding: '20px', textAlign: 'center', background: '#F8FAFC', borderRadius: 12, border: '1px dashed #CBD5E1', fontSize: 12.5, color: '#64748B' }}>
                    Doctor is marked as <strong>Unavailable</strong> on {fullDayNames[selectedDayOfWeek]}. Click <strong>+ Add Time Slot</strong> below to enable appointments.
                  </div>
                )}

                {/* Add Time Slot Button - positioned right under slots */}
                <button
                  onClick={handleAddTimeSlot}
                  style={{
                    width: '100%',
                    border: '1.5px dashed #BFDBFE',
                    background: '#EFF6FF',
                    color: '#1468EA',
                    padding: '9px',
                    borderRadius: 10,
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    flexShrink: 0,
                    transition: 'all 140ms ease'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#DBEAFE'}
                  onMouseLeave={e => e.currentTarget.style.background = '#EFF6FF'}
                >
                  <Plus size={15} /> Add Time Slot
                </button>
              </div>
            </div>

            {/* Note Banner */}
            <div style={{ marginTop: 14, background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 10, padding: '9px 14px', fontSize: 11.5, color: '#1E40AF', display: 'flex', alignItems: 'center', gap: 9, flexShrink: 0 }}>
              <Info size={15} style={{ flexShrink: 0 }} />
              <span><strong>Note:</strong> Time slots will be shown to patients as available for booking appointments.</span>
            </div>
          </div>
        </div>

        {/* Weekly Schedule Overview (Expanded to Fill Screen without Gap) */}
        <div className="card" style={{ padding: '14px 20px', borderRadius: 14, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: 14, fontWeight: 800, color: '#0F172A' }}>
                Weekly Schedule Overview
              </span>
              <span style={{ fontSize: 11.5, color: '#64748B', marginLeft: 8 }}>
                • Quick switch between days to configure hours
              </span>
            </div>
            <div style={{ fontSize: 11.5, color: '#64748B' }}>
              Click any day below to configure its time slots
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10 }}>
            {daysOfWeekKeys.map(dayKey => {
              const dayData = weeklySchedule[dayKey] || { time: 'Unavailable', active: false, slots: [] };
              const isSelectedDay = selectedDayOfWeek === dayKey;
              const slotsCount = dayData.slots?.length || 0;

              return (
                <div
                  key={dayKey}
                  onClick={() => handleSelectDayOfWeek(dayKey)}
                  className="day-tab-card"
                  style={{
                    padding: '9px 14px',
                    borderRadius: 9999,
                    textAlign: 'center',
                    background: isSelectedDay ? '#EFF6FF' : !dayData.active ? '#F8FAFC' : '#FFFFFF',
                    border: isSelectedDay ? '2px solid #1468EA' : '1px solid #CBD5E1',
                    boxShadow: isSelectedDay ? '0 3px 12px rgba(20, 104, 234, 0.18)' : '0 1px 3px rgba(0, 0, 0, 0.03)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: 3,
                    cursor: 'pointer',
                    transition: 'all 160ms cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                  title={`Configure ${fullDayNames[dayKey]}`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: isSelectedDay ? '#1468EA' : !dayData.active ? '#64748B' : '#0F172A' }}>
                      {dayKey}
                    </span>
                    <span style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 9999,
                      background: !dayData.active ? '#E2E8F0' : isSelectedDay ? '#BFDBFE' : '#EFF6FF',
                      color: !dayData.active ? '#64748B' : '#1468EA'
                    }}>
                      {dayData.active ? `${slotsCount} Slots` : 'Off'}
                    </span>
                  </div>
                  <div style={{
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: !dayData.active ? '#94A3B8' : '#334155',
                    marginTop: 1,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    padding: '0 4px'
                  }}>
                    {dayData.time}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Copy to Another Day Modal Dialog */}
      {copyModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.35)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20
          }}
          onClick={() => setCopyModalOpen(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 420,
              padding: 20,
              textAlign: 'left',
              animation: 'fadeIn 180ms ease-out forwards'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>
                Copy Schedule to Other Days
              </div>
              <button
                onClick={() => setCopyModalOpen(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: 12, color: '#64748B', marginBottom: 14 }}>
              Copy time slots from <strong>{fullDayNames[selectedDayOfWeek]}</strong> to the selected days:
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 18 }}>
              {daysOfWeekKeys.filter(d => d !== selectedDayOfWeek).map(dayKey => {
                const isChecked = targetDays.includes(dayKey);
                return (
                  <label
                    key={dayKey}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: isChecked ? '1px solid #1468EA' : '1px solid #E2E8F0',
                      background: isChecked ? '#EFF6FF' : '#FFFFFF',
                      cursor: 'pointer',
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: isChecked ? '#1468EA' : '#334155'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={e => {
                        if (e.target.checked) {
                          setTargetDays([...targetDays, dayKey]);
                        } else {
                          setTargetDays(targetDays.filter(d => d !== dayKey));
                        }
                      }}
                      style={{ accentColor: '#1468EA' }}
                    />
                    <span>{fullDayNames[dayKey]}</span>
                  </label>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                className="btn btn--secondary"
                onClick={() => setCopyModalOpen(false)}
                style={{ padding: '7px 16px', fontSize: 12.5 }}
              >
                Cancel
              </button>
              <button
                className="btn btn--primary"
                onClick={handleApplyCopy}
                style={{ padding: '7px 18px', fontSize: 12.5, fontWeight: 700 }}
              >
                Apply Copy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
