import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search, Eye, Plus, Download, Printer, ChevronLeft, Filter, Phone, Mail,
  MapPin, CheckCircle2, ChevronRight, FileText, Calendar, Activity, Pill,
  DollarSign, Shield, HeartPulse, Stethoscope, AlertCircle, Send, MessageSquare, MessageCircle, RotateCcw
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import SelectDropdown from '../../components/ui/SelectDropdown';
import { toIsoDate, getTodayIso, formatDisplayDate } from '../../utils/date';

const WhatsAppIcon = ({ size = 14, color = "currentColor", style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={color}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
  >
    <path d="M12.012 2c-5.506 0-9.98 4.473-9.98 9.978 0 1.761.459 3.479 1.33 5.001l-1.412 5.156 5.275-1.384a9.92 9.92 0 0 0 4.787 1.228h.004c5.505 0 9.98-4.474 9.98-9.979 0-2.665-1.038-5.17-2.924-7.054C17.18 3.06 14.676 2 12.012 2zm.004 18.232h-.003a8.27 8.27 0 0 1-4.218-1.155l-.302-.18-3.134.822.836-3.056-.197-.314a8.243 8.243 0 0 1-1.264-4.372c0-4.56 3.71-8.27 8.275-8.27 2.209 0 4.285.861 5.848 2.425a8.236 8.236 0 0 1 2.42 5.847c0 4.562-3.71 8.273-8.265 8.273z" />
    <path d="M17.472 14.382c-.301-.15-1.776-.877-2.053-.977-.278-.101-.48-.15-.683.15-.202.3-.782.977-.96 1.178-.178.201-.355.226-.656.075-.301-.15-1.272-.469-2.424-1.496-.897-.799-1.503-1.786-1.68-2.087-.177-.3-.019-.462.13-.61.135-.134.302-.352.453-.528.15-.176.201-.301.301-.502.101-.201.051-.377-.025-.527-.076-.15-.683-1.647-.936-2.257-.246-.593-.497-.512-.683-.522l-.583-.01c-.201 0-.527.075-.804.376s-1.055 1.03-1.055 2.515c0 1.484 1.08 2.914 1.231 3.115.15.201 2.126 3.247 5.15 4.554.719.31 1.28.495 1.718.634.723.23 1.38.197 1.902.12.582-.087 1.776-.726 2.027-1.428.252-.703.252-1.304.176-1.428-.076-.124-.278-.201-.579-.351z" />
  </svg>
);

export default function PatientHistory() {
  const navigate = useNavigate();
  const location = useLocation();
  const { patients, appointments, selectedPatientId, setSelectedPatientId, patientRecords } = usePortal();

  // Mode: 'list' (all patients) or 'detail' (selected patient)
  const [mode, setMode] = useState(location.state?.mode || 'list');
  const [searchPatientText, setSearchPatientText] = useState('');
  const [genderFilter, setGenderFilter] = useState('All Genders');
  const [bloodFilter, setBloodFilter] = useState('All Blood Groups');
  const [apptStatusFilter, setApptStatusFilter] = useState('All Status');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const handleResetFilters = () => {
    setSearchPatientText('');
    setGenderFilter('All Genders');
    setBloodFilter('All Blood Groups');
    setApptStatusFilter('All Status');
    setCurrentPage(1);
  };

  // Active tab inside patient view: 'overview' | 'treatments' | 'prescriptions' | 'records' | 'billing'
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'overview');

  useEffect(() => {
    if (location.state?.mode) {
      setMode(location.state.mode);
    }
    if (location.state?.patientId) {
      setSelectedPatientId(location.state.patientId);
    }
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state, setSelectedPatientId]);

  // Selected Patient state with multi-property lookup
  const selectedPatient = (patients && patients.length > 0)
    ? (patients.find(p =>
        p && (p.id === selectedPatientId ||
        p.patientId === selectedPatientId ||
        (p.name && selectedPatientId && p.name.toLowerCase().includes(selectedPatientId.toLowerCase())))
      ) || patients[0])
    : null;
  const pIdKey = selectedPatient?.id || '';

  // Sub-detail states inside tabs
  const [viewingTreatment, setViewingTreatment] = useState(null);
  const [viewingPrescription, setViewingPrescription] = useState(null);
  const [viewingMedicalRecord, setViewingMedicalRecord] = useState(null);
  const [viewingInvoice, setViewingInvoice] = useState(null);
  const [activeDetailDoctor, setActiveDetailDoctor] = useState(null);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [shareNotification, setShareNotification] = useState(null);

  // Interactive Health Recovery Analytics Graph Hover & Organic Wave State
  const [isChartHovered, setIsChartHovered] = useState(false);
  const [chartHoverIndex, setChartHoverIndex] = useState(null);

  const handleSendNotification = (channel = selectedChannel) => {
    const pName = selectedPatient?.name || 'Shyam Sundar';
    const pPhone = selectedPatient?.phone || '+91 91630 28008';
    const targetChannel = channel || 'WhatsApp';
    setShareNotification({
      text: `Patient details sended to ${pName} (${pPhone}) via ${targetChannel}!`,
      channel: targetChannel
    });
    setTimeout(() => {
      setShareNotification(null);
    }, 3500);
  };

  const handleOpenRecordPdf = (recordType, recordItem) => {
    const pid = selectedPatient?.id || pIdKey;
    const recId = recordItem?.id || recordItem?.invoiceNumber;
    if (!pid || !recId) return;
    const url = recordType === 'prescription'
      ? `/api/prescription-pdf/${encodeURIComponent(pid)}/${encodeURIComponent(recId)}`
      : `/api/record-pdf/${encodeURIComponent(pid)}/${encodeURIComponent(recordType)}/${encodeURIComponent(recId)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Synchronized Tab Switching Flow across Doctor Detail Views
  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    if (activeDetailDoctor) {
      const docName = activeDetailDoctor;
      if (tabKey === 'treatments') {
        const trt = (currentPData?.treatments || []).find(t => t.doctor === docName || t.doctor?.includes(docName.split(' ').slice(-1)[0])) || (currentPData?.treatments || [])[0];
        if (trt) setViewingTreatment(trt);
      } else if (tabKey === 'prescriptions') {
        const rx = (currentPData?.prescriptions || []).find(r => r.doctor === docName || r.doctor?.includes(docName.split(' ').slice(-1)[0])) || (currentPData?.prescriptions || [])[0];
        if (rx) setViewingPrescription(rx);
      } else if (tabKey === 'records') {
        const mr = (currentPData?.medicalRecords || []).find(m => m.uploadedBy === docName || m.uploadedBy?.includes(docName.split(' ').slice(-1)[0])) || (currentPData?.medicalRecords || [])[0];
        if (mr) setViewingMedicalRecord(mr);
      } else if (tabKey === 'billing') {
        const inv = (currentPData?.billings || []).find(b => b.doctor === docName || b.doctor?.includes(docName.split(' ').slice(-1)[0])) || (currentPData?.billings || [])[0];
        if (inv) setViewingInvoice(inv);
      }
    } else {
      setViewingTreatment(null);
      setViewingPrescription(null);
      setViewingMedicalRecord(null);
      setViewingInvoice(null);
    }
  };

  // Dynamic records for selected patient (never fall back to another patient's record)
  const emptyPatientRecord = { overview: {}, treatments: [], prescriptions: [], medicalRecords: [], billings: [] };
  const currentPData = (pIdKey && patientRecords[pIdKey]) ? patientRecords[pIdKey] : emptyPatientRecord;

  const defaultAnalytics = {
    recoveryScore: '94%',
    wavePath: 'M 35 145 C 100 120, 130 65, 220 65 C 310 65, 340 125, 430 125 C 520 125, 550 65, 640 65 C 700 65, 730 18, 765 18',
    areaPath: 'M 35 145 C 100 120, 130 65, 220 65 C 310 65, 340 125, 430 125 C 520 125, 550 65, 640 65 C 700 65, 730 18, 765 18 L 765 175 L 35 175 Z',
    chartPoints: [
      { x: 35,  y: 145, pct: '72%', date: '15 Apr 2026', treatment: 'Cardiovascular Risk Assessment', doctor: 'Dr. Arjun Patel' },
      { x: 155, y: 78,  pct: '78%', date: '01 May 2026', treatment: 'Pulmonary Care & SpO2 Sync', doctor: 'Dr. Rahul Verma' },
      { x: 275, y: 80,  pct: '82%', date: '15 May 2026', treatment: 'Endocrinology & Glucose Monitoring', doctor: 'Dr. Meena Iyer' },
      { x: 395, y: 120, pct: '86%', date: '01 Jun 2026', treatment: 'Orthopedic Rehabilitation Therapy', doctor: 'Dr. Rajesh Sharma' },
      { x: 515, y: 110, pct: '90%', date: '15 Jul 2026', treatment: 'Gastroenterology Evaluation', doctor: 'Dr. Ananya Sen' },
      { x: 635, y: 66,  pct: '92%', date: '01 Aug 2026', treatment: 'Neurological Follow-up Audit', doctor: 'Dr. Vikram Malhotra' },
      { x: 765, y: 18,  pct: '94%', date: '04 Sep 2026', treatment: 'Dermatology & Final Recovery Clearance', doctor: 'Dr. Sunita Rao' },
    ]
  };

  const overviewAnalytics = currentPData?.overview?.analytics || defaultAnalytics;
  const healthChartPoints = overviewAnalytics.chartPoints || defaultAnalytics.chartPoints;
  const activeChartPoint = (chartHoverIndex !== null && healthChartPoints && healthChartPoints[chartHoverIndex]) ? healthChartPoints[chartHoverIndex] : null;

  const patientLiveAppointments = (appointments || []).filter(a =>
    selectedPatient && (
      a.patientId === selectedPatient.id ||
      a.patientId === selectedPatient.patientId ||
      (a.patient && selectedPatient.name && a.patient.toLowerCase() === selectedPatient.name.toLowerCase())
    )
  );
  const hasRealClinicalActivity = Boolean(
    patientLiveAppointments.length > 0 ||
    (currentPData?.overview?.recentAppointments || []).length > 0 ||
    (currentPData?.treatments || []).length > 0 ||
    (currentPData?.prescriptions || []).length > 0 ||
    (currentPData?.medicalRecords || []).length > 0 ||
    (currentPData?.billings || []).length > 0
  );
  const realTotalAppointments = hasRealClinicalActivity
    ? Math.max(Number(currentPData?.overview?.totalAppointments || 0), patientLiveAppointments.length)
    : 0;
  const realDoctorsVisitedList = hasRealClinicalActivity
    ? (currentPData?.overview?.doctorsVisitedList || [])
    : [];
  const realDoctorsVisitedCount = hasRealClinicalActivity
    ? (currentPData?.overview?.doctorsVisited ?? realDoctorsVisitedList.length)
    : 0;
  const realTotalVisits = hasRealClinicalActivity
    ? (currentPData?.overview?.totalVisits ?? (currentPData?.treatments || []).length)
    : 0;
  const realLastVisit = hasRealClinicalActivity
    ? (currentPData?.overview?.lastVisit || selectedPatient?.lastVisit || '')
    : '';
  const realLastDoctor = hasRealClinicalActivity
    ? (currentPData?.overview?.lastDoctor || realDoctorsVisitedList[0]?.name || '')
    : '';

  const getNextAppointmentForPatient = (p) => {
    const todayIso = getTodayIso();
    const candidates = [];

    (appointments || [])
      .filter(a => (a.patientId === p.id || a.patientId === p.patientId || a.patient === p.name) && a.status !== 'Cancelled' && a.status !== 'Completed')
      .filter(a => a.date && toIsoDate(a.date) >= todayIso)
      .forEach(a => candidates.push({
        iso: toIsoDate(a.date),
        date: a.date,
        doctor: a.doctor || '—',
      }));

    const rec = patientRecords?.[p.id];
    (rec?.treatments || []).forEach(t => {
      const fDate = t.nextFollowUp;
      if (!fDate || String(fDate).toLowerCase() === 'completed') return;
      const iso = toIsoDate(fDate);
      if (/^\d{4}-\d{2}-\d{2}$/.test(iso) && iso >= todayIso) {
        candidates.push({ iso, date: fDate, doctor: `${t.doctor || '—'} (Follow-up)` });
      }
    });
    (rec?.prescriptions || []).forEach(rx => {
      const fDate = rx.followUpDate;
      if (!fDate || String(fDate).toLowerCase() === 'completed') return;
      const iso = toIsoDate(fDate);
      if (/^\d{4}-\d{2}-\d{2}$/.test(iso) && iso >= todayIso) {
        candidates.push({ iso, date: fDate, doctor: `${rx.doctor || '—'} (Follow-up)` });
      }
    });

    candidates.sort((a, b) => a.iso.localeCompare(b.iso));
    return candidates[0] || null;
  };

  const bloodGroupOptions = [
    'All Blood Groups',
    ...Array.from(new Set([
      'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-',
      ...(patients || []).map(p => p?.blood).filter(b => b && b !== 'Not Specified')
    ]))
  ];

  const filteredPatients = (patients || []).filter(p => {
    const q = searchPatientText.toLowerCase();
    const matchSearch =
      !q ||
      p?.name?.toLowerCase().includes(q) ||
      (p?.patientId && p.patientId.toLowerCase().includes(q)) ||
      (p?.phone && p.phone.includes(searchPatientText)) ||
      (q.includes('shyam') && p?.name?.toLowerCase().includes('shyam'));
    const matchGender =
      genderFilter === 'All Genders' ||
      (p?.gender && p.gender.toLowerCase() === genderFilter.toLowerCase());
    const matchBlood =
      bloodFilter === 'All Blood Groups' ||
      (p?.blood && p.blood.toUpperCase() === bloodFilter.toUpperCase());
    const nextApt = getNextAppointmentForPatient(p);
    const matchStatus =
      apptStatusFilter === 'All Status' ||
      (apptStatusFilter === 'Active' && (p?.status || 'Active') === 'Active') ||
      (apptStatusFilter === 'Upcoming Appointment' && Boolean(nextApt)) ||
      (apptStatusFilter === 'No Upcoming' && !nextApt);
    return matchSearch && matchGender && matchBlood && matchStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / itemsPerPage));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredPatients.length);
  const paginatedPatients = filteredPatients.slice(startIndex, endIndex);

  return (
    <div className="page-content" style={{ padding: '24px 32px' }}>
      {/* Toast Notification Banner for Sent Patient Details */}
      {shareNotification && (() => {
        const notifChannel = typeof shareNotification === 'object' ? shareNotification.channel : 'WhatsApp';
        const notifText = typeof shareNotification === 'object' ? shareNotification.text : shareNotification;
        const accentColor = notifChannel === 'SMS' ? '#8B5CF6' : notifChannel === 'Email' ? '#1468EA' : '#7C3AED';
        return (
          <div style={{
            position: 'fixed',
            top: 24,
            right: 32,
            background: '#FFFFFF',
            color: '#0F172A',
            padding: '12px 20px',
            borderRadius: 10,
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 13,
            fontWeight: 600,
            border: '1px solid #E2E8F0',
            borderLeft: `4px solid ${accentColor}`
          }}>
            <CheckCircle2 size={18} color={accentColor} />
            <span>{notifText}</span>
          </div>
        );
      })()}

      {/* Top Header Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {mode === 'detail' && (
            <button
              onClick={() => setMode('list')}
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
              title="Back to Patient List"
              aria-label="Back to Patient List"
            >
              <ChevronLeft size={26} strokeWidth={2.6} />
            </button>
          )}
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0F172A', margin: 0 }}>Patient History</h1>
        </div>

        {mode === 'detail' && (
          <button
            className="btn btn--primary"
            onClick={() => {
              const targetId = selectedPatient?.id || selectedPatient?.patientId;
              if (selectedPatient?.id) {
                setSelectedPatientId(selectedPatient.id);
              }
              navigate('/patient-records/upload', { state: { patientId: targetId } });
            }}
          >
            <Plus size={16} /> Upload Record
          </button>
        )}
      </div>

      {/* MODE 1: PATIENT HISTORY LIST TABLE */}
      {mode === 'list' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Filter Bar (matching Doctors Profile pattern) */}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr auto', gap: 12, alignItems: 'center' }}>
              <div className="header-search" style={{ width: '100%', maxWidth: '100%' }}>
                <Search size={14} className="header-search__icon" />
                <input
                  type="text"
                  className="header-search__input"
                  placeholder="Search patient by name, phone or ID..."
                  value={searchPatientText}
                  onChange={e => {
                    setSearchPatientText(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>

              <div style={{ width: '100%' }}>
                <SelectDropdown
                  size="small"
                  value={genderFilter}
                  onChange={e => {
                    setGenderFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  options={[
                    { value: 'All Genders', label: 'All Genders' },
                    { value: 'Male', label: 'Male' },
                    { value: 'Female', label: 'Female' },
                    { value: 'Other', label: 'Other' }
                  ]}
                />
              </div>

              <div style={{ width: '100%' }}>
                <SelectDropdown
                  size="small"
                  value={bloodFilter}
                  onChange={e => {
                    setBloodFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  options={bloodGroupOptions.map(b => ({ value: b, label: b }))}
                />
              </div>

              <div style={{ width: '100%' }}>
                <SelectDropdown
                  size="small"
                  value={apptStatusFilter}
                  onChange={e => {
                    setApptStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  options={[
                    { value: 'All Status', label: 'All Status' },
                    { value: 'Active', label: 'Active' },
                    { value: 'Upcoming Appointment', label: 'Upcoming Appointment' },
                    { value: 'No Upcoming', label: 'No Upcoming' }
                  ]}
                />
              </div>

              <button
                type="button"
                onClick={handleResetFilters}
                style={{
                  border: '1px solid #E2E8F0',
                  background: '#fff',
                  padding: '8px 14px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#475569',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6
                }}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>

          <div className="card">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>PATIENT</th>
                  <th>PATIENT ID</th>
                  <th>AGE / GENDER</th>
                  <th>PHONE NUMBER</th>
                  <th>LAST VISIT</th>
                  <th>NEXT APPOINTMENT</th>
                  <th style={{ textAlign: 'right' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {paginatedPatients.length > 0 ? (
                  paginatedPatients.map(p => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>
                            {p.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{p.name}</div>
                            <div style={{ fontSize: 11.5, color: '#64748B' }}>{p.patientId || p.id}</div>
                          </div>
                        </div>
                      </td>
                      <td><span style={{ fontWeight: 600, color: '#475569', fontSize: 13 }}>{p.patientId || 'PAT-1001'}</span></td>
                      <td><span style={{ fontSize: 13, color: '#475569' }}>{p.age || 32} / {p.gender || 'Female'}</span></td>
                      <td><span style={{ fontSize: 13, color: '#475569' }}>{p.phone}</span></td>
                      <td><span style={{ fontSize: 13, color: '#475569' }}>{formatDisplayDate(p.lastVisit)}</span></td>
                      <td>
                        {(() => {
                          const nextApt = getNextAppointmentForPatient(p);
                          if (!nextApt) {
                            return (
                              <>
                                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#94A3B8' }}>—</div>
                                <div style={{ fontSize: 11, color: '#94A3B8' }}>No upcoming</div>
                              </>
                            );
                          }
                          return (
                            <>
                              <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0F172A' }}>{formatDisplayDate(nextApt.date)}</div>
                              <div style={{ fontSize: 11, color: '#64748B' }}>{nextApt.doctor}</div>
                            </>
                          );
                        })()}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => {
                            setSelectedPatientId(p.id);
                            setMode('detail');
                            setActiveTab('overview');
                          }}
                          style={{ border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA', padding: '5px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, transition: 'all 150ms ease' }}
                        >
                          View <ChevronRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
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

          {/* Pagination Footer (matching Doctors Profile pattern) */}
          <div style={{
            padding: '14px 20px',
            borderTop: '1px solid #F1F5F9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12.5,
            color: '#64748B'
          }}>
            <div>
              Showing {filteredPatients.length === 0 ? 0 : startIndex + 1} to {endIndex} of {filteredPatients.length} patients
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, userSelect: 'none' }}>
              <button
                type="button"
                disabled={validCurrentPage <= 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="page-btn"
                title="Previous Page"
                style={{ width: 32, height: 32, borderRadius: '50%' }}
              >
                <ChevronLeft size={14} strokeWidth={2.4} />
              </button>

              {(() => {
                let visiblePages = [];
                if (totalPages <= 3) {
                  visiblePages = Array.from({ length: totalPages }, (_, i) => i + 1);
                } else if (validCurrentPage <= 2) {
                  visiblePages = [1, 2, 3];
                } else if (validCurrentPage >= totalPages - 1) {
                  visiblePages = [totalPages - 2, totalPages - 1, totalPages];
                } else {
                  visiblePages = [validCurrentPage - 1, validCurrentPage, validCurrentPage + 1];
                }

                return visiblePages.map(pageNum => {
                  const isActive = pageNum === validCurrentPage;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`page-btn ${isActive ? 'page-btn--active' : ''}`}
                      title={`Page ${pageNum}`}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        fontWeight: isActive ? 800 : 600
                      }}
                    >
                      {pageNum}
                    </button>
                  );
                });
              })()}

              <button
                type="button"
                disabled={validCurrentPage >= totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="page-btn"
                title="Next Page"
                style={{ width: 32, height: 32, borderRadius: '50%' }}
              >
                <ChevronRight size={14} strokeWidth={2.4} />
              </button>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* MODE 2: SELECTED PATIENT DETAILED VIEW */}
      {mode === 'detail' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Header Patient Card (Matching reference screenshots 2-9 of PDF 3) */}
          <div className="card" style={{ padding: 24, display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
            {/* Left Patient Info */}
            <div style={{ display: 'flex', gap: 20 }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, flexShrink: 0 }}>
                {selectedPatient?.name ? selectedPatient.name.split(' ').map(n => n[0]).join('') : 'PT'}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', margin: 0 }}>{selectedPatient?.name || 'Priya Sharma'}</h2>
                  <span className="badge badge--success">● Active</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginTop: 14, fontSize: 12.5, color: '#475569' }}>
                  <div>
                    <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>Patient ID</div>
                    <div style={{ fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{selectedPatient?.patientId || 'PAT-1001'}</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>Age / Gender</div>
                    <div style={{ fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{selectedPatient?.age || 32} Years / {selectedPatient?.gender || 'Female'}</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>Phone Number</div>
                    <div style={{ fontWeight: 700, color: '#1468EA', marginTop: 2 }}>{selectedPatient?.phone || '+91 91630 28008'}</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>Email Address</div>
                    <div style={{ fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                      {selectedPatient?.email || (selectedPatient?.name === 'Shyam Sundar' ? 'shyam3377it@gmail.com' : 'priya.sharma@email.com')}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 12, fontSize: 12.5, color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={14} color="#94A3B8" /> {selectedPatient?.address || '45, Hospital Road, T. Nagar, Chennai - 600017, Tamil Nadu, India'}
                </div>
              </div>
            </div>

            {/* Right Emergency Contact Card */}
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#1468EA', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Phone size={14} /> Emergency Contact
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>
                {selectedPatient?.emergencyContactName || 'Not Specified'}
              </div>
              <div style={{ fontSize: 12, color: '#1468EA', fontWeight: 600, marginTop: 2 }}>
                {selectedPatient?.emergencyPhone || '+91 98400 00000'}
              </div>

              <div style={{ display: 'flex', gap: 16, marginTop: 10, fontSize: 11.5, borderTop: '1px solid #E2E8F0', paddingTop: 8 }}>
                <div>
                  <span style={{ color: '#64748B' }}>Blood: </span>
                  <div style={{ fontWeight: 700, color: '#0F172A' }}>{selectedPatient?.blood || 'O+'}</div>
                </div>
                <div>
                  <span style={{ color: '#64748B' }}>Allergies: </span>
                  <div style={{ fontWeight: 700, color: '#0F172A' }}>{selectedPatient?.allergies || 'None'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Sub-tabs Navigation Matrix */}
          <div style={{ display: 'flex', gap: 12, borderBottom: '1px solid #E2E8F0' }}>
            {[
              { key: 'overview', label: 'Overview', icon: FileText },
              { key: 'treatments', label: 'Treatments', icon: HeartPulse },
              { key: 'prescriptions', label: 'Prescriptions', icon: Pill },
              { key: 'records', label: 'Medical Records', icon: FileText },
              { key: 'billing', label: 'Billing', icon: DollarSign }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px',
                  border: 'none', background: 'transparent', cursor: 'pointer',
                  fontSize: 14, fontWeight: activeTab === tab.key ? 700 : 500,
                  color: activeTab === tab.key ? '#1468EA' : '#64748B',
                  borderBottom: activeTab === tab.key ? '2.5px solid #1468EA' : '2.5px solid transparent'
                }}
              >
                <tab.icon size={16} /> {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: OVERVIEW & FUTURISTIC HEALTH BETTERMENT ANALYTICS */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Summary Top Cards - Single Line Layout with Full Navigation */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all 150ms ease' }} onClick={() => navigate('/appointments')}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Total Appointments</span>
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{realTotalAppointments}</span>
                </div>
                <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all 150ms ease' }} onClick={() => navigate('/doctors')}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Doctors Visited</span>
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{realDoctorsVisitedCount}</span>
                </div>
                <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all 150ms ease' }} onClick={() => setActiveTab('treatments')}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Total Visits</span>
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{realTotalVisits}</span>
                </div>
                <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all 150ms ease' }} onClick={() => setActiveTab('treatments')}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Last Visit</span>
                  <div style={{ textAlign: 'right', display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span style={{ fontSize: 15, fontWeight: 800, color: '#0F172A' }}>{realLastVisit ? formatDisplayDate(realLastVisit) : '—'}</span>
                    {realLastDoctor && <span style={{ fontSize: 11, fontWeight: 500, color: '#64748B' }}>({realLastDoctor})</span>}
                  </div>
                </div>
              </div>

              {/* ELEGANT INTERACTIVE BLUE WAVE HEALTH RECOVERY ANALYTICS SUITE */}
              <div className="card" style={{ padding: 24, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, boxShadow: '0 4px 24px rgba(0, 0, 0, 0.03)' }}>
                {/* CSS Animations */}
                <style>{`
                  @keyframes drawWaveLine {
                    0% { stroke-dashoffset: 1400; }
                    100% { stroke-dashoffset: 0; }
                  }
                  @keyframes fadeWaveArea {
                    0% { opacity: 0; }
                    100% { opacity: 1; }
                  }
                  @keyframes pulseNodeGlow {
                    0% { r: 7px; opacity: 1; }
                    50% { r: 12px; opacity: 0.3; }
                    100% { r: 7px; opacity: 1; }
                  }
                  .animated-blue-wave {
                    stroke-dasharray: 1400;
                    stroke-dashoffset: 1400;
                    animation: drawWaveLine 2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                  }
                  .animated-blue-area {
                    animation: fadeWaveArea 1.8s ease-in-out forwards;
                  }
                  .node-pulse-ring {
                    animation: pulseNodeGlow 2s infinite ease-in-out;
                  }
                `}</style>

                {/* Clean Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Activity size={18} color="#1468EA" />
                      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', margin: 0 }}>
                        Health Recovery Analytics
                      </h3>
                    </div>
                    <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 3 }}>
                      AI-driven health recovery &amp; vital trajectory tracking
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '6px 14px', borderRadius: 20,
                      fontSize: 12, fontWeight: 700, color: '#1E40AF', display: 'flex', alignItems: 'center', gap: 6
                    }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#1468EA', boxShadow: '0 0 8px #1468EA' }} />
                      Recovery Score ({overviewAnalytics.recoveryScore || '94%'})
                    </div>
                  </div>
                </div>

                {/* Main Interactive Blue Wave Graph */}
                <div style={{ display: 'flex', position: 'relative', width: '100%', height: 230 }}>
                  {/* Left Y-Axis Health Range Ticks */}
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingRight: 16, fontSize: 10.5, color: '#94A3B8', fontWeight: 600, userSelect: 'none', height: 180, paddingTop: 2 }}>
                    <span>100% <span style={{ fontSize: 9, color: '#7C3AED' }}>(Optimal)</span></span>
                    <span>85% <span style={{ fontSize: 9, color: '#1468EA' }}>(Good)</span></span>
                    <span>70% <span style={{ fontSize: 9, color: '#D97706' }}>(Fair)</span></span>
                    <span>55% <span style={{ fontSize: 9, color: '#64748B' }}>(Baseline)</span></span>
                  </div>

                  {/* SVG Canvas Area with Mouse Travel Tracking */}
                  <div
                    style={{ flex: 1, position: 'relative', height: 230, cursor: 'crosshair' }}
                    onMouseEnter={() => setIsChartHovered(true)}
                    onMouseLeave={() => {
                      setIsChartHovered(false);
                      setChartHoverIndex(null);
                    }}
                    onMouseMove={(e) => {
                      setIsChartHovered(true);
                      const rect = e.currentTarget.getBoundingClientRect();
                      const mouseX = e.clientX - rect.left;
                      const ratio = mouseX / rect.width;
                      const svgX = ratio * 800;
                      // Find closest point in healthChartPoints
                      let closestIdx = 0;
                      let minDiff = 99999;
                      healthChartPoints.forEach((pt, i) => {
                        const diff = Math.abs(pt.x - svgX);
                        if (diff < minDiff) {
                          minDiff = diff;
                          closestIdx = i;
                        }
                      });
                      setChartHoverIndex(closestIdx);
                    }}
                  >
                    <svg width="100%" height="190" viewBox="0 0 800 190" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
                      <defs>
                        {/* Soft Blue Gradient Fill */}
                        <linearGradient id="blueSoftGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#1468EA" stopOpacity="0.22" />
                          <stop offset="60%" stopColor="#2563EB" stopOpacity="0.05" />
                          <stop offset="100%" stopColor="#1468EA" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Dashed Horizontal Gridlines */}
                      <line x1="0" y1="18" x2="800" y2="18" stroke="#F8FAFC" strokeWidth="1" strokeDasharray="4 4" />
                      <line x1="0" y1="70" x2="800" y2="70" stroke="#F8FAFC" strokeWidth="1" strokeDasharray="4 4" />
                      <line x1="0" y1="120" x2="800" y2="120" stroke="#F8FAFC" strokeWidth="1" strokeDasharray="4 4" />
                      <line x1="0" y1="175" x2="800" y2="175" stroke="#F1F5F9" strokeWidth="1" />

                      {/* Blue Area Fill Under Wave Curve */}
                      <path
                        className="animated-blue-area"
                        d={overviewAnalytics.areaPath}
                        fill="url(#blueSoftGradient)"
                      />

                      {/* Main Smooth Organic Blue Wave Curve */}
                      <path
                        className="animated-blue-wave"
                        d={overviewAnalytics.wavePath}
                        fill="none"
                        stroke="#1468EA"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />

                      {/* Hover Indicator Line & Node - VISIBLE ONLY ON MOUSE HOVER */}
                      {isChartHovered && activeChartPoint && (
                        <>
                          <line
                            x1={activeChartPoint.x}
                            y1={activeChartPoint.y}
                            x2={activeChartPoint.x}
                            y2="175"
                            stroke="#1468EA"
                            strokeWidth="1.8"
                            strokeDasharray="3 3"
                          />
                          <circle
                            cx={activeChartPoint.x}
                            cy={activeChartPoint.y}
                            r="9"
                            fill="#1468EA"
                            opacity="0.25"
                            className="node-pulse-ring"
                          />
                          <circle
                            cx={activeChartPoint.x}
                            cy={activeChartPoint.y}
                            r="5.5"
                            fill="#1468EA"
                            stroke="#FFFFFF"
                            strokeWidth="2.5"
                          />
                        </>
                      )}
                    </svg>

                    {/* Floating Popover Tooltip displaying Clinical Treatment Details - VISIBLE ONLY ON MOUSE HOVER ABOVE THE LINE */}
                    {isChartHovered && activeChartPoint && (
                      <div style={{
                        position: 'absolute',
                        left: `${(activeChartPoint.x / 800) * 100}%`,
                        top: `${activeChartPoint.y - 26}px`,
                        transform: 'translate(-50%, -100%)',
                        background: '#FFFFFF',
                        border: '1px solid #BFDBFE',
                        borderRadius: 12,
                        padding: '10px 14px',
                        boxShadow: '0 12px 28px -4px rgba(20, 104, 234, 0.22)',
                        zIndex: 20,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3,
                        minWidth: 210,
                        pointerEvents: 'none',
                        transition: 'left 120ms ease-out, top 120ms ease-out'
                      }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap' }}>
                          {activeChartPoint.treatment}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, fontSize: 10.5 }}>
                          <span style={{ color: '#1468EA', fontWeight: 700 }}>
                            {activeChartPoint.date}
                          </span>
                          <span style={{ background: '#EFF6FF', color: '#1E40AF', padding: '1px 7px', borderRadius: 8, fontWeight: 800 }}>
                            {activeChartPoint.pct} Recovery
                          </span>
                        </div>
                        <div style={{ fontSize: 10, color: '#64748B', fontWeight: 500, borderTop: '1px solid #F1F5F9', paddingTop: 3, marginTop: 1 }}>
                          Attending: <span style={{ fontWeight: 600, color: '#334155' }}>{activeChartPoint.doctor}</span>
                        </div>

                        {/* Tooltip Pointer Triangle pointing straight down to node dot */}
                        <div style={{
                          position: 'absolute',
                          bottom: '-5px',
                          left: '50%',
                          transform: 'translateX(-50%) rotate(45deg)',
                          width: 8,
                          height: 8,
                          background: '#FFFFFF',
                          borderRight: '1px solid #BFDBFE',
                          borderBottom: '1px solid #BFDBFE'
                        }} />
                      </div>
                    )}

                    {/* Timeline X-Axis Dates */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94A3B8', fontWeight: 500, marginTop: 14, padding: '0 10px' }}>
                      {healthChartPoints.map((pt, i) => (
                        <span
                          key={i}
                          style={{
                            color: i === chartHoverIndex ? '#1468EA' : '#94A3B8',
                            fontWeight: i === chartHoverIndex ? 700 : 500,
                            cursor: 'pointer',
                            transition: 'all 150ms ease'
                          }}
                          onClick={() => setChartHoverIndex(i)}
                        >
                          {pt.date.split(' ').slice(0, 2).join(' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Middle 3 Columns */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gap: 16 }}>
                {/* Doctors Visited */}
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Doctors Visited</span>
                    <span
                      onClick={() => navigate('/doctors')}
                      style={{ fontSize: 12, color: '#1468EA', fontWeight: 600, cursor: 'pointer' }}
                    >
                      View all &gt;
                    </span>
                  </div>
                  {realDoctorsVisitedList.length === 0 ? (
                    <div style={{ fontSize: 12.5, color: '#94A3B8', padding: '16px 0' }}>
                      No doctors visited yet.
                    </div>
                  ) : realDoctorsVisitedList.map((doc, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        setActiveDetailDoctor(doc.name);
                        const trt = (currentPData?.treatments || []).find(t => t.doctor === doc.name || t.doctor?.includes(doc.name.split(' ').slice(-1)[0])) || (currentPData?.treatments || [])[0];
                        if (trt) setViewingTreatment(trt);
                        setActiveTab('treatments');
                      }}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: idx < 2 ? '1px solid #F1F5F9' : 'none', cursor: 'pointer' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#F1F5F9', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                          {doc.name.split(' ').slice(-1)[0][0]}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{doc.name}</div>
                          <div style={{ fontSize: 11, color: '#64748B' }}>{doc.department}</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', fontSize: 11 }}>
                        <div style={{ fontWeight: 600, color: '#0F172A' }}>{doc.date}</div>
                        <div style={{ color: '#64748B' }}>{doc.label}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recent Appointments */}
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Recent Appointments</span>
                    <span
                      onClick={() => navigate('/appointments')}
                      style={{ fontSize: 12, color: '#1468EA', fontWeight: 600, cursor: 'pointer' }}
                    >
                      View all &gt;
                    </span>
                  </div>
                  {(currentPData?.overview?.recentAppointments || []).length === 0 ? (
                    <div style={{ fontSize: 12.5, color: '#94A3B8', padding: '16px 0' }}>
                      No appointments yet.
                    </div>
                  ) : (currentPData?.overview?.recentAppointments || []).map((apt, idx) => (
                    <div
                      key={idx}
                      onClick={() => navigate('/appointments')}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: idx < 2 ? '1px solid #F1F5F9' : 'none', cursor: 'pointer' }}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{apt.fullDate}</div>
                        <div style={{ fontSize: 11.5, color: '#64748B' }}>{apt.doctor} • {apt.department}</div>
                      </div>
                      <span className={`badge badge--${apt.status === 'Completed' ? 'success' : 'primary'}`} style={{ fontSize: 11 }}>
                        {apt.status}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Quick Summary */}
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>Quick Summary</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5, color: '#334155' }}>
                    {(currentPData?.overview?.quickSummary || []).map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                        <CheckCircle2 size={15} color="#1468EA" style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Nav Cards Matrix — Linked to dynamic patient tabs */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                <div className="card" style={{ padding: 20, cursor: 'pointer', transition: 'all 150ms ease' }} onClick={() => handleTabChange('treatments')}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Treatments</span>
                    <span style={{ fontSize: 12, color: '#1468EA', fontWeight: 600 }}>View all {(currentPData?.treatments || []).length} &gt;</span>
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#0F172A', marginTop: 10 }}>{(currentPData?.treatments || []).length}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Treatments Recorded</div>
                </div>

                <div className="card" style={{ padding: 20, cursor: 'pointer', transition: 'all 150ms ease' }} onClick={() => handleTabChange('prescriptions')}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Prescriptions</span>
                    <span style={{ fontSize: 12, color: '#1468EA', fontWeight: 600 }}>View all {(currentPData?.prescriptions || []).length} &gt;</span>
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#0F172A', marginTop: 10 }}>{(currentPData?.prescriptions || []).length}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Prescriptions Recorded</div>
                </div>

                <div className="card" style={{ padding: 20, cursor: 'pointer', transition: 'all 150ms ease' }} onClick={() => handleTabChange('records')}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Medical Records</span>
                    <span style={{ fontSize: 12, color: '#1468EA', fontWeight: 600 }}>View all {(currentPData?.medicalRecords || []).length} &gt;</span>
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#0F172A', marginTop: 10 }}>{(currentPData?.medicalRecords || []).length}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Medical Records Uploaded</div>
                </div>

                <div className="card" style={{ padding: 20, cursor: 'pointer', transition: 'all 150ms ease' }} onClick={() => handleTabChange('billing')}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Billing Summary</span>
                    <span style={{ fontSize: 12, color: '#1468EA', fontWeight: 600 }}>View all {(currentPData?.billings || []).length} &gt;</span>
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#0F172A', marginTop: 10 }}>{(currentPData?.billings || []).length} Invoices</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                    Total Paid: ₹ {(currentPData?.billings || []).reduce((sum, inv) => sum + (inv.paidAmount || inv.totalAmount || inv.amount || 0), 0).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TREATMENTS */}
          {activeTab === 'treatments' && (
            <div>
              {viewingTreatment ? (
                /* Treatment Details View (Screen 3 of PDF 3) */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <button
                      onClick={() => { setViewingTreatment(null); setActiveDetailDoctor(null); }}
                      style={{ border: 'none', background: 'none', color: '#1468EA', padding: 0, cursor: 'pointer', fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      <ChevronLeft size={18} strokeWidth={2.6} /> Back to Treatment List
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        onClick={() => setSelectedChannel('WhatsApp')}
                        style={{
                          border: selectedChannel === 'WhatsApp' ? '2px solid #C4B5FD' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'WhatsApp' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'WhatsApp' ? '0 0 10px rgba(139, 92, 246, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <WhatsAppIcon size={14} color={selectedChannel === 'WhatsApp' ? '#7C3AED' : '#64748B'} /> WhatsApp
                      </button>

                      <button
                        onClick={() => setSelectedChannel('SMS')}
                        style={{
                          border: selectedChannel === 'SMS' ? '2px solid #8B5CF6' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'SMS' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'SMS' ? '0 0 10px rgba(139, 92, 246, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <MessageCircle size={14} color={selectedChannel === 'SMS' ? '#8B5CF6' : '#64748B'} /> SMS
                      </button>

                      <button
                        onClick={() => setSelectedChannel('Email')}
                        style={{
                          border: selectedChannel === 'Email' ? '2px solid #1468EA' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'Email' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'Email' ? '0 0 10px rgba(20, 104, 234, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <Mail size={14} color={selectedChannel === 'Email' ? '#1468EA' : '#64748B'} /> Email
                      </button>

                      <button
                        onClick={() => handleSendNotification(selectedChannel)}
                        style={{
                          border: 'none', background: '#1468EA', color: '#FFFFFF',
                          padding: '6.5px 16px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 2px 8px rgba(20, 104, 234, 0.25)'
                        }}
                      >
                        <Send size={13} /> Send
                      </button>

                      <button className="btn btn--secondary" onClick={() => handleOpenRecordPdf('treatment', viewingTreatment)} style={{ padding: '6.5px 14px', fontSize: 12, fontWeight: 700, marginLeft: 4 }}>
                        <Printer size={14} /> Print / Download
                      </button>
                    </div>
                  </div>

                  {/* Header Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Treatment Name</div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>{viewingTreatment.name}</div>
                      <div style={{ fontSize: 12, color: '#1468EA', fontWeight: 600 }}>{viewingTreatment.subName}</div>
                    </div>
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Doctor</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>{viewingTreatment.doctor}</div>
                      <div style={{ fontSize: 12, color: '#64748B' }}>{viewingTreatment.doctorDept} • {viewingTreatment.doctorReg}</div>
                    </div>
                    <div className="card" style={{ padding: 20, display: 'flex', gap: 20 }}>
                      <div>
                        <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Start Date</div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                          <Calendar size={14} color="#64748B" /> {viewingTreatment.startDate}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Next Follow-up</div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: '#1468EA', marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                          <Calendar size={14} color="#1468EA" /> {viewingTreatment.nextFollowUp}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3 Columns content */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gap: 16 }}>
                    {/* Treatment Information */}
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>Treatment Information</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5 }}>
                        <div><span style={{ color: '#64748B' }}>Condition:</span> <strong style={{ color: '#0F172A' }}>{viewingTreatment.condition}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Treatment Type:</span> <strong style={{ color: '#0F172A' }}>{viewingTreatment.subName}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Frequency:</span> <strong style={{ color: '#0F172A' }}>{viewingTreatment.frequency}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Planned Duration:</span> <strong style={{ color: '#0F172A' }}>{viewingTreatment.plannedDuration}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Started On:</span> <strong style={{ color: '#0F172A' }}>{viewingTreatment.startedOn}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Expected End Date:</span> <strong style={{ color: '#0F172A' }}>{viewingTreatment.endDate}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Notes:</span> <strong style={{ color: '#0F172A' }}>{viewingTreatment.notes}</strong></div>
                      </div>
                    </div>

                    {/* Treatment Notes & Therapy Plan */}
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Treatment Notes</div>
                      <p style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.5, margin: 0 }}>{viewingTreatment.treatmentNotes}</p>

                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginTop: 18, marginBottom: 10 }}>Therapy Plan</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                        {(viewingTreatment.therapyPlan || []).map((tp, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <CheckCircle2 size={15} color="#7C3AED" />
                            <span>{tp}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Progress Summary & Chart */}
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 12 }}>Progress Summary</div>
                      <div style={{ background: '#F5F3FF', border: '1px solid #DDD6FE', borderRadius: 8, padding: 12, marginBottom: 14 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#7C3AED', fontSize: 13 }}>
                          <CheckCircle2 size={16} /> {viewingTreatment.progressSummary?.title || 'Steady Recovery Progress'}
                        </div>
                        <div style={{ fontSize: 11.5, color: '#7C3AED', marginTop: 4 }}>
                          {viewingTreatment.progressSummary?.desc || 'Patient showing positive response to treatment plan.'}
                        </div>
                      </div>

                      <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>Pain Level Tracking</div>
                      {/* SVG Line Chart */}
                      <svg width="100%" height="80" viewBox="0 0 200 80">
                        <path d="M 10 20 L 70 35 L 130 55 L 190 65" fill="none" stroke="#8B5CF6" strokeWidth="2" />
                        <circle cx="10" cy="20" r="4" fill="#8B5CF6" /><text x="10" y="12" fontSize="9" fill="#7C3AED" fontWeight="bold">7</text>
                        <circle cx="70" cy="35" r="4" fill="#8B5CF6" /><text x="70" y="27" fontSize="9" fill="#7C3AED" fontWeight="bold">6</text>
                        <circle cx="130" cy="55" r="4" fill="#8B5CF6" /><text x="130" y="47" fontSize="9" fill="#7C3AED" fontWeight="bold">4</text>
                        <circle cx="190" cy="65" r="4" fill="#8B5CF6" /><text x="190" y="57" fontSize="9" fill="#7C3AED" fontWeight="bold">3</text>
                      </svg>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#64748B', marginTop: 4 }}>
                        <span>05 May</span><span>12 May</span><span>19 May</span><span>02 Jun</span>
                      </div>
                    </div>
                  </div>

                  {/* Doctor's Remarks Footer */}
                  <div className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>Doctor's Remarks</div>
                      <div style={{ fontSize: 12.5, color: '#475569', marginTop: 4 }}>{viewingTreatment.doctorRemarks}</div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: 12, color: '#64748B' }}>
                      <div>Last Updated: {viewingTreatment.lastUpdated}</div>
                      <div>Updated By: {viewingTreatment.updatedBy}</div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Treatments List View (Screen 2 of PDF 3) */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Ongoing Treatments</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{(currentPData?.treatments || []).filter(t => t.status === 'Ongoing').length}</span>
                    </div>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Completed Treatments</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{(currentPData?.treatments || []).filter(t => t.status === 'Completed').length}</span>
                    </div>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Upcoming Follow-ups</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{(currentPData?.treatments || []).filter(t => t.nextFollowUp && t.nextFollowUp !== 'Completed').length}</span>
                    </div>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Total Treatments</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{(currentPData?.treatments || []).length}</span>
                    </div>
                  </div>

                  <div className="card">
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', margin: 0 }}>Treatments</h3>
                      <div className="header-search" style={{ width: 280 }}>
                        <Search size={14} className="header-search__icon" />
                        <input type="text" className="header-search__input" placeholder="Search treatments..." />
                      </div>
                    </div>

                    <div className="table-wrapper">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>TREATMENT NAME</th>
                            <th>CONDITION</th>
                            <th>DOCTOR</th>
                            <th>START DATE</th>
                            <th>END DATE</th>
                            <th>STATUS</th>
                            <th>NEXT FOLLOW-UP</th>
                            <th style={{ textAlign: 'right' }}>ACTION</th>
                          </tr>
                        </thead>
                        <tbody>
                          {currentPData.treatments.map((trt, idx) => (
                            <tr key={idx}>
                              <td>
                                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{trt.name}</div>
                                <div style={{ fontSize: 11.5, color: '#64748B' }}>{trt.subName}</div>
                              </td>
                              <td><span style={{ fontSize: 13, color: '#475569' }}>{trt.condition}</span></td>
                              <td>
                                <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 13 }}>{trt.doctor}</div>
                                <div style={{ fontSize: 11.5, color: '#64748B' }}>{trt.doctorDept}</div>
                              </td>
                              <td><span style={{ fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{trt.startDate}</span></td>
                              <td><span style={{ fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{trt.endDate}</span></td>
                              <td>
                                <span className={`badge badge--${trt.status === 'Ongoing' ? 'primary' : 'success'}`} style={{ whiteSpace: 'nowrap' }}>
                                  ● {trt.status}
                                </span>
                              </td>
                              <td><span style={{ fontSize: 13, fontWeight: 600, color: '#1468EA', whiteSpace: 'nowrap' }}>{trt.nextFollowUp}</span></td>
                              <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                <button
                                  onClick={() => {
                                    setViewingTreatment(trt);
                                    setActiveDetailDoctor(trt.doctor);
                                  }}
                                  style={{ border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA', padding: '5px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', transition: 'all 150ms ease' }}
                                >
                                  View Details
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PRESCRIPTIONS */}
          {activeTab === 'prescriptions' && (
            <div>
              {viewingPrescription ? (
                /* Prescription Details View (Screen 5 of PDF 3) */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <button
                      onClick={() => { setViewingPrescription(null); setActiveDetailDoctor(null); }}
                      style={{ border: 'none', background: 'none', color: '#1468EA', padding: 0, cursor: 'pointer', fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      <ChevronLeft size={18} strokeWidth={2.6} /> Back to Prescription List
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        onClick={() => setSelectedChannel('WhatsApp')}
                        style={{
                          border: selectedChannel === 'WhatsApp' ? '2px solid #C4B5FD' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'WhatsApp' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'WhatsApp' ? '0 0 10px rgba(139, 92, 246, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <WhatsAppIcon size={14} color={selectedChannel === 'WhatsApp' ? '#7C3AED' : '#64748B'} /> WhatsApp
                      </button>

                      <button
                        onClick={() => setSelectedChannel('SMS')}
                        style={{
                          border: selectedChannel === 'SMS' ? '2px solid #8B5CF6' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'SMS' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'SMS' ? '0 0 10px rgba(139, 92, 246, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <MessageCircle size={14} color={selectedChannel === 'SMS' ? '#8B5CF6' : '#64748B'} /> SMS
                      </button>

                      <button
                        onClick={() => setSelectedChannel('Email')}
                        style={{
                          border: selectedChannel === 'Email' ? '2px solid #1468EA' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'Email' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'Email' ? '0 0 10px rgba(20, 104, 234, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <Mail size={14} color={selectedChannel === 'Email' ? '#1468EA' : '#64748B'} /> Email
                      </button>

                      <button
                        onClick={() => handleSendNotification(selectedChannel)}
                        style={{
                          border: 'none', background: '#1468EA', color: '#FFFFFF',
                          padding: '6.5px 16px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 2px 8px rgba(20, 104, 234, 0.25)'
                        }}
                      >
                        <Send size={13} /> Send
                      </button>

                      <button className="btn btn--secondary" onClick={() => handleOpenRecordPdf('prescription', viewingPrescription)} style={{ padding: '6.5px 14px', fontSize: 12, fontWeight: 700, marginLeft: 4 }}>
                        <Printer size={14} /> Print / Download
                      </button>
                    </div>
                  </div>

                  {/* Header Card */}
                  <div className="card" style={{ padding: 20, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Prescription ID</div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>{viewingPrescription.id}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Doctor</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>{viewingPrescription.doctor}</div>
                      <div style={{ fontSize: 12, color: '#64748B' }}>{viewingPrescription.doctorDept} • {viewingPrescription.doctorReg}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Date & Time</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Calendar size={14} color="#64748B" /> {viewingPrescription.date}, {viewingPrescription.time}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Follow-up Date</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#1468EA', marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Calendar size={14} color="#1468EA" /> {viewingPrescription.followUpDate}
                      </div>
                    </div>
                  </div>

                  {/* 3 Columns Layout with Expanded Medications Card */}
                  <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr 250px', gap: 16 }}>
                    {/* Column 1: Diagnosis */}
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>Diagnosis</div>
                      <div style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>Primary Diagnosis</div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A', marginBottom: 12 }}>{viewingPrescription.diagnosis}</div>
                      <div style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>ICD Code</div>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: '#1468EA', marginBottom: 12 }}>{viewingPrescription.icdCode}</div>
                      <div style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>Notes</div>
                      <div style={{ fontSize: 12, color: '#334155', lineHeight: 1.4 }}>{viewingPrescription.diagnosisNotes}</div>
                    </div>

                    {/* Column 2: Medications Table - Wide Clean Fitting */}
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>Medications</div>
                      <div style={{ overflowX: 'auto' }}>
                        <table className="data-table" style={{ width: '100%', fontSize: 12 }}>
                          <thead>
                            <tr>
                              <th style={{ padding: '8px 6px', width: 28, textAlign: 'center' }}>#</th>
                              <th style={{ padding: '8px 10px' }}>MEDICATION</th>
                              <th style={{ padding: '8px 10px', whiteSpace: 'nowrap' }}>DOSAGE</th>
                              <th style={{ padding: '8px 10px', whiteSpace: 'nowrap' }}>FREQUENCY</th>
                              <th style={{ padding: '8px 10px', whiteSpace: 'nowrap' }}>DURATION</th>
                              <th style={{ padding: '8px 10px' }}>INSTRUCTIONS</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(viewingPrescription?.medications || viewingPrescription?.medicines || []).map((m, idx) => (
                              <tr key={idx}>
                                <td style={{ padding: '10px 6px', textAlign: 'center', color: '#64748B', fontWeight: 600 }}>{m.id || idx + 1}</td>
                                <td style={{ padding: '10px 10px', fontWeight: 700, color: '#0F172A', minWidth: 120 }}>{m.name}</td>
                                <td style={{ padding: '10px 10px', whiteSpace: 'nowrap', color: '#334155' }}>{m.dosage}</td>
                                <td style={{ padding: '10px 10px', whiteSpace: 'nowrap', color: '#334155' }}>{m.frequency}</td>
                                <td style={{ padding: '10px 10px', whiteSpace: 'nowrap', color: '#334155' }}>{m.duration}</td>
                                <td style={{ padding: '10px 10px', color: '#475569', fontSize: 11.5, lineHeight: 1.35 }}>{m.instructions}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Column 3: Prescription Notes & Doctor Remarks */}
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Prescription Notes</div>
                      <p style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.5, margin: 0, marginBottom: 16 }}>{viewingPrescription.notes}</p>

                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Doctor's Remarks</div>
                      <p style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.5, margin: 0 }}>{viewingPrescription.doctorRemarks}</p>
                    </div>
                  </div>

                  <div className="card" style={{ padding: 18, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748B' }}>
                    <div>Created By: <strong>{viewingPrescription.createdBy}</strong></div>
                    <div>Last Updated: <strong>{viewingPrescription.lastUpdated}</strong></div>
                  </div>
                </div>
              ) : (
                /* Prescriptions List View (Screen 4 of PDF 3) */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Total Prescriptions</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{(currentPData?.prescriptions || []).length}</span>
                    </div>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>This Year</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{(currentPData?.prescriptions || []).length}</span>
                    </div>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Last 6 Months</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{Math.ceil((currentPData?.prescriptions || []).length * 0.7)}</span>
                    </div>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Active Medications</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{(currentPData?.prescriptions || []).reduce((acc, rx) => acc + (rx.medications || rx.medicines || []).length, 0)}</span>
                    </div>
                  </div>

                  <div className="card">
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', margin: 0 }}>Prescriptions</h3>
                      <div className="header-search" style={{ width: 280 }}>
                        <Search size={14} className="header-search__icon" />
                        <input type="text" className="header-search__input" placeholder="Search prescriptions..." />
                      </div>
                    </div>

                    <div className="table-wrapper">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>PRESCRIPTION ID</th>
                            <th>DOCTOR</th>
                            <th>DATE</th>
                            <th>DIAGNOSIS</th>
                            <th>MEDICATIONS</th>
                            <th>FOLLOW-UP DATE</th>
                            <th>STATUS</th>
                            <th style={{ textAlign: 'right' }}>ACTION</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(currentPData?.prescriptions || []).map((rx, idx) => (
                            <tr key={idx}>
                              <td><strong style={{ color: '#0F172A' }}>{rx.id}</strong></td>
                              <td>
                                <div style={{ fontWeight: 600, color: '#0F172A' }}>{rx.doctor}</div>
                                <div style={{ fontSize: 11, color: '#64748B' }}>{rx.doctorDept}</div>
                              </td>
                              <td>{rx.date}</td>
                              <td>{rx.diagnosis || rx.name || 'General Consultation'}</td>
                              <td>{(rx.medications || rx.medicines || []).length} Medications</td>
                              <td style={{ color: '#1468EA', fontWeight: 600 }}>{rx.followUpDate || 'N/A'}</td>
                              <td><span className={`badge badge--${rx.status === 'Active' ? 'success' : 'secondary'}`}>● {rx.status || 'Active'}</span></td>
                              <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                <button onClick={() => { setViewingPrescription(rx); setActiveDetailDoctor(rx.doctor); }} style={{ border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA', padding: '5px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', transition: 'all 150ms ease' }}>
                                  View Details
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: MEDICAL RECORDS */}
          {activeTab === 'records' && (
            <div>
              {viewingMedicalRecord ? (
                /* Medical Record Details View (Screen 7 of PDF 3) */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <button
                      onClick={() => { setViewingMedicalRecord(null); setActiveDetailDoctor(null); }}
                      style={{ border: 'none', background: 'none', color: '#1468EA', padding: 0, cursor: 'pointer', fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      <ChevronLeft size={18} strokeWidth={2.6} /> Back to Medical Record List
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        onClick={() => setSelectedChannel('WhatsApp')}
                        style={{
                          border: selectedChannel === 'WhatsApp' ? '2px solid #C4B5FD' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'WhatsApp' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'WhatsApp' ? '0 0 10px rgba(139, 92, 246, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <WhatsAppIcon size={14} color={selectedChannel === 'WhatsApp' ? '#7C3AED' : '#64748B'} /> WhatsApp
                      </button>

                      <button
                        onClick={() => setSelectedChannel('SMS')}
                        style={{
                          border: selectedChannel === 'SMS' ? '2px solid #8B5CF6' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'SMS' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'SMS' ? '0 0 10px rgba(139, 92, 246, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <MessageCircle size={14} color={selectedChannel === 'SMS' ? '#8B5CF6' : '#64748B'} /> SMS
                      </button>

                      <button
                        onClick={() => setSelectedChannel('Email')}
                        style={{
                          border: selectedChannel === 'Email' ? '2px solid #1468EA' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'Email' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'Email' ? '0 0 10px rgba(20, 104, 234, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <Mail size={14} color={selectedChannel === 'Email' ? '#1468EA' : '#64748B'} /> Email
                      </button>

                      <button
                        onClick={() => handleSendNotification(selectedChannel)}
                        style={{
                          border: 'none', background: '#1468EA', color: '#FFFFFF',
                          padding: '6.5px 16px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 2px 8px rgba(20, 104, 234, 0.25)'
                        }}
                      >
                        <Send size={13} /> Send
                      </button>

                      <button className="btn btn--secondary" onClick={() => handleOpenRecordPdf('medical-record', viewingMedicalRecord)} style={{ padding: '6.5px 14px', fontSize: 12, fontWeight: 700, marginLeft: 4 }}>
                        <Printer size={14} /> Print / Download
                      </button>
                    </div>
                  </div>

                  <div className="card" style={{ padding: 20, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A' }}>{viewingMedicalRecord.title || viewingMedicalRecord.name || 'Medical Record Report'}</div>
                      <div style={{ fontSize: 12, color: '#64748B' }}>ID: {viewingMedicalRecord.id}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Date</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{viewingMedicalRecord.date || '15 Aug 2026'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Uploaded By</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{viewingMedicalRecord.uploadedBy || 'Attending Physician'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Category / Type</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{viewingMedicalRecord.category || viewingMedicalRecord.fileType || viewingMedicalRecord.type || 'Diagnostic Report'}</div>
                    </div>
                  </div>

                  {/* Lab Results / Key Findings & Remarks Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16 }}>
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>
                        {viewingMedicalRecord.labResults ? 'Lab Results' : 'Key Findings & Clinical Observations'}
                      </div>
                      {viewingMedicalRecord.labResults && viewingMedicalRecord.labResults.length > 0 ? (
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>TEST NAME</th>
                              <th>RESULT</th>
                              <th>UNIT</th>
                              <th>REFERENCE RANGE</th>
                              <th>STATUS</th>
                            </tr>
                          </thead>
                          <tbody>
                            {viewingMedicalRecord.labResults.map((t, i) => (
                              <tr key={i}>
                                <td style={{ fontWeight: 700, color: '#0F172A' }}>{t.testName}</td>
                                <td>{t.result}</td>
                                <td>{t.unit}</td>
                                <td>{t.refRange}</td>
                                <td><span className="badge badge--success">● {t.status}</span></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : viewingMedicalRecord.keyFindings && viewingMedicalRecord.keyFindings.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          <div style={{ fontSize: 13, color: '#334155', fontWeight: 600, marginBottom: 4 }}>
                            {viewingMedicalRecord.summary || 'Clinical observation and diagnostic findings.'}
                          </div>
                          {viewingMedicalRecord.keyFindings.map((finding, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#F8FAFC', padding: '10px 14px', borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                              <CheckCircle2 size={16} color="#7C3AED" />
                              <span>{finding}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ padding: 20, color: '#64748B', fontSize: 13 }}>
                          {viewingMedicalRecord.summary || 'Standard diagnostic report & image package attached.'}
                        </div>
                      )}
                    </div>

                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>Doctor's Remarks</div>
                      <p style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.5, margin: 0, marginBottom: 16 }}>
                        {viewingMedicalRecord.notes || viewingMedicalRecord.doctorRemarks || 'Vitals and clinical parameters within expected recovery limits. Clear clearance issued.'}
                      </p>

                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Record Information</div>
                      <div style={{ fontSize: 12, color: '#475569', display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div>Category: <strong>{viewingMedicalRecord.category || viewingMedicalRecord.type || 'Diagnostic Report'}</strong></div>
                        <div>File Size: <strong>{viewingMedicalRecord.fileSize || '2.4 MB'} ({viewingMedicalRecord.fileType || 'PDF'})</strong></div>
                        <div>Status: <strong><span className="badge badge--success" style={{ marginLeft: 4 }}>● {viewingMedicalRecord.status || 'Verified & Signed'}</span></strong></div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Medical Records List View (Screen 6 of PDF 3) */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Total Records</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{(currentPData?.medicalRecords || []).length}</span>
                    </div>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Lab Reports</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{(currentPData?.medicalRecords || []).filter(r => (r.category || r.type || '').toLowerCase().includes('lab') || (r.category || r.type || '').toLowerCase().includes('test') || (r.category || r.type || '').toLowerCase().includes('hematology') || (r.category || r.type || '').toLowerCase().includes('blood')).length}</span>
                    </div>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Imaging Reports</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{(currentPData?.medicalRecords || []).filter(r => (r.category || r.type || '').toLowerCase().includes('radiology') || (r.category || r.type || '').toLowerCase().includes('scan') || (r.category || r.type || '').toLowerCase().includes('x-ray') || (r.category || r.type || '').toLowerCase().includes('mri') || (r.category || r.type || '').toLowerCase().includes('ultrasound')).length}</span>
                    </div>
                    <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Other Documents</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{Math.max(0, (currentPData?.medicalRecords || []).length - (currentPData?.medicalRecords || []).filter(r => (r.category || r.type || '').toLowerCase().includes('lab') || (r.category || r.type || '').toLowerCase().includes('test') || (r.category || r.type || '').toLowerCase().includes('hematology') || (r.category || r.type || '').toLowerCase().includes('blood') || (r.category || r.type || '').toLowerCase().includes('radiology') || (r.category || r.type || '').toLowerCase().includes('scan') || (r.category || r.type || '').toLowerCase().includes('x-ray') || (r.category || r.type || '').toLowerCase().includes('mri') || (r.category || r.type || '').toLowerCase().includes('ultrasound')).length)}</span>
                    </div>
                  </div>

                  <div className="card">
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', margin: 0 }}>Medical Records</h3>
                      <div className="header-search" style={{ width: 280 }}>
                        <Search size={14} className="header-search__icon" />
                        <input type="text" className="header-search__input" placeholder="Search records..." />
                      </div>
                    </div>

                    <div className="table-wrapper">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>RECORD NAME</th>
                            <th>TYPE</th>
                            <th>DATE</th>
                            <th>UPLOADED BY</th>
                            <th>DESCRIPTION</th>
                            <th style={{ textAlign: 'right' }}>ACTION</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(currentPData?.medicalRecords || []).map((mr, idx) => (
                            <tr key={idx}>
                              <td><strong style={{ color: '#0F172A' }}>{mr.title || mr.name || 'Medical Report'}</strong></td>
                              <td><span className="badge badge--primary">{mr.category || mr.type || 'Diagnostic'}</span></td>
                              <td>{mr.date}</td>
                              <td>{mr.uploadedBy}</td>
                              <td>{mr.summary || mr.description || 'Medical Record File'}</td>
                              <td style={{ textAlign: 'right' }}>
                                <button onClick={() => { setViewingMedicalRecord(mr); setActiveDetailDoctor(mr.uploadedBy); }} style={{ border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA', padding: '5px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', transition: 'all 150ms ease' }}>
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: BILLING */}
          {activeTab === 'billing' && (
            <div>
              {viewingInvoice ? (
                /* Invoice Details View (Screen 9 of PDF 3) */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <button
                      onClick={() => { setViewingInvoice(null); setActiveDetailDoctor(null); }}
                      style={{ border: 'none', background: 'none', color: '#1468EA', padding: 0, cursor: 'pointer', fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      <ChevronLeft size={18} strokeWidth={2.6} /> Back to Billing List
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        onClick={() => setSelectedChannel('WhatsApp')}
                        style={{
                          border: selectedChannel === 'WhatsApp' ? '2px solid #C4B5FD' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'WhatsApp' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'WhatsApp' ? '0 0 10px rgba(139, 92, 246, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <WhatsAppIcon size={14} color={selectedChannel === 'WhatsApp' ? '#7C3AED' : '#64748B'} /> WhatsApp
                      </button>

                      <button
                        onClick={() => setSelectedChannel('SMS')}
                        style={{
                          border: selectedChannel === 'SMS' ? '2px solid #8B5CF6' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'SMS' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'SMS' ? '0 0 10px rgba(139, 92, 246, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <MessageCircle size={14} color={selectedChannel === 'SMS' ? '#8B5CF6' : '#64748B'} /> SMS
                      </button>

                      <button
                        onClick={() => setSelectedChannel('Email')}
                        style={{
                          border: selectedChannel === 'Email' ? '2px solid #1468EA' : '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          color: selectedChannel === 'Email' ? '#0F172A' : '#475569',
                          boxShadow: selectedChannel === 'Email' ? '0 0 10px rgba(20, 104, 234, 0.35)' : 'none',
                          padding: '6px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 200ms ease'
                        }}
                      >
                        <Mail size={14} color={selectedChannel === 'Email' ? '#1468EA' : '#64748B'} /> Email
                      </button>

                      <button
                        onClick={() => handleSendNotification(selectedChannel)}
                        style={{
                          border: 'none', background: '#1468EA', color: '#FFFFFF',
                          padding: '6.5px 16px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 2px 8px rgba(20, 104, 234, 0.25)'
                        }}
                      >
                        <Send size={13} /> Send
                      </button>

                      <button className="btn btn--secondary" onClick={() => handleOpenRecordPdf('billing', viewingInvoice)} style={{ padding: '6.5px 14px', fontSize: 12, fontWeight: 700, marginLeft: 4 }}>
                        <Printer size={14} /> Print / Download
                      </button>
                    </div>
                  </div>

                  <div className="card" style={{ padding: 20, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Invoice ID</div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>{viewingInvoice.id}</div>
                      <span className="badge badge--success" style={{ marginTop: 4 }}>● {viewingInvoice.status}</span>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Invoice Date</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Calendar size={14} color="#64748B" /> {viewingInvoice.date}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Billed By</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>{viewingInvoice.billedBy}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Payment Date</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#7C3AED', marginTop: 4 }}>{viewingInvoice.paymentDate}</div>
                    </div>
                  </div>

                  {/* 2 Columns Bill Breakdown */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>Bill Summary</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, borderBottom: '1px solid #F1F5F9', pb: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Consultation Fee</span><strong>₹ 1,000</strong></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Treatment Charges</span><strong>₹ 2,000</strong></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Lab Tests</span><strong>₹ 500</strong></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Medication</span><strong>₹ 450</strong></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Other Charges</span><strong>₹ 50</strong></div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, marginTop: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><strong>₹ 4,000</strong></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#7C3AED' }}><span>Discount</span><strong>- ₹ 500</strong></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>CGST (6%)</span><strong>₹ 210</strong></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>SGST (6%)</span><strong>₹ 210</strong></div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 800, color: '#0F172A', marginTop: 14, paddingTop: 12, borderTop: '2px solid #E2E8F0' }}>
                        <span>Total Amount</span>
                        <span style={{ color: '#1468EA' }}>₹ 3,920</span>
                      </div>
                    </div>

                    <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>Payment Information</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                          <div>Payment Method: <strong>{viewingInvoice.paymentMethod}</strong></div>
                          <div>Transaction ID: <strong>{viewingInvoice.transactionId}</strong></div>
                          <div>Paid Amount: <strong style={{ color: '#7C3AED' }}>{viewingInvoice.paidAmount}</strong></div>
                          <div>Status: <span className="badge badge--success">● {viewingInvoice.status}</span></div>
                        </div>
                      </div>
                      <div style={{ fontSize: 12, color: '#64748B', fontStyle: 'italic', background: '#F8FAFC', padding: 12, borderRadius: 8 }}>
                        "{viewingInvoice.notes}"
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Billing List View (Screen 8 of PDF 3) */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {(() => {
                    const bills = currentPData?.billings || [];
                    const totInv = bills.length;
                    const totAmount = bills.reduce((acc, b) => acc + (b.totalAmount || b.amount || 0), 0);
                    const paidAmount = bills.reduce((acc, b) => acc + (b.status === 'Paid' ? (b.paidAmount || b.totalAmount || b.amount || 0) : (b.paidAmount || 0)), 0);
                    const pendingAmount = Math.max(0, totAmount - paidAmount);
                    return (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                        <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Total Invoices</span>
                          <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{totInv}</span>
                        </div>
                        <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Total Amount</span>
                          <span style={{ fontSize: 18, fontWeight: 800, color: '#0F172A' }}>₹ {totAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Paid Amount</span>
                          <span style={{ fontSize: 18, fontWeight: 800, color: '#7C3AED' }}>₹ {paidAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>Pending Amount</span>
                          <span style={{ fontSize: 18, fontWeight: 800, color: '#64748B' }}>₹ {pendingAmount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="card">
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', margin: 0 }}>Billing & Invoices</h3>
                      <div className="header-search" style={{ width: 280 }}>
                        <Search size={14} className="header-search__icon" />
                        <input type="text" className="header-search__input" placeholder="Search invoices..." />
                      </div>
                    </div>

                    <div className="table-wrapper">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>INVOICE ID</th>
                            <th>DATE</th>
                            <th>VISIT / TREATMENT</th>
                            <th>DOCTOR</th>
                            <th>AMOUNT</th>
                            <th>PAID AMOUNT</th>
                            <th>STATUS</th>
                            <th style={{ textAlign: 'right' }}>ACTION</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(currentPData?.billings || []).map((inv, idx) => (
                            <tr key={idx}>
                              <td><strong style={{ color: '#0F172A' }}>{inv.id}</strong></td>
                              <td>{inv.date}</td>
                              <td>{inv.visit}</td>
                              <td>{inv.doctor}</td>
                              <td><strong style={{ color: '#0F172A' }}>{inv.amount}</strong></td>
                              <td><strong style={{ color: '#7C3AED' }}>{inv.paidAmount}</strong></td>
                              <td>
                                <span className={`badge badge--${inv.status === 'Paid' ? 'success' : inv.status === 'Partial' ? 'warning' : 'danger'}`}>
                                  ● {inv.status}
                                </span>
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                <button onClick={() => { setViewingInvoice(inv); setActiveDetailDoctor(inv.doctor); }} style={{ border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA', padding: '5px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', transition: 'all 150ms ease' }}>
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
