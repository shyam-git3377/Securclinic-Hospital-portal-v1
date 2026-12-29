import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserPlus, UserCheck, Search, Copy, Check, Calendar, Phone, Mail, MapPin,
  Share2, ArrowRight, Scan, Sliders, CheckCircle2, User, X, Droplet
} from 'lucide-react';
import { usePortal, computeNextPatientId } from '../../context/PortalContext';
import SelectDropdown from '../../components/ui/SelectDropdown';

// 1. Plain Avatar Component (Matching Image 4: Minimalist Head Circle + Rounded Pill Body on White)
function PlainAvatar({ size = 95, color = '#94A3B8' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      {/* Circle Head (Image 4) */}
      <circle cx="50" cy="34" r="19" fill={color} />
      {/* Rounded Pill Torso (Image 4) */}
      <rect x="18" y="66" width="64" height="24" rx="12" fill={color} />
    </svg>
  );
}

// 2. Girl Avatar Component (Matching Image 1: Long Wavy Hair, Clean White Face Oval & Neck, Scoop Top)
function GirlAvatar({ size = 115, hairColor = '#64748B', faceColor = '#FFFFFF', shirtColor = '#94A3B8' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      {/* Background Long Wavy Hair Silhouette */}
      <path
        d="M 50 8 C 30 8 16 24 16 46 C 16 58 22 66 18 78 C 15 85 18 96 26 96 C 34 96 38 88 42 80 L 58 80 C 62 88 66 96 74 96 C 82 96 85 85 82 78 C 78 66 84 58 84 46 C 84 24 70 8 50 8 Z"
        fill={hairColor}
      />
      {/* Neck */}
      <path d="M 42 58 L 42 76 C 42 80 34 84 30 88 L 70 88 C 66 84 58 80 58 76 L 58 58 Z" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      {/* Shirt Scoop */}
      <path d="M 12 100 C 16 88 28 84 36 84 C 42 90 58 90 64 84 C 72 84 84 88 88 100 Z" fill={shirtColor} />
      {/* Ears */}
      <ellipse cx="26" cy="44" rx="4" ry="7" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      <ellipse cx="74" cy="44" rx="4" ry="7" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      {/* Face Oval */}
      <path
        d="M 50 18 C 36 18 28 30 28 46 C 28 62 38 72 50 72 C 62 72 72 62 72 46 C 72 30 64 18 50 18 Z"
        fill={faceColor}
        stroke="#CBD5E1"
        strokeWidth="1"
      />
      {/* Front Hair Bangs Swoop */}
      <path
        d="M 28 36 C 33 22 45 16 50 16 C 62 16 70 24 72 36 C 66 26 56 22 48 28 C 42 32 36 34 28 36 Z"
        fill={hairColor}
      />
      {/* Side hair strands */}
      <path d="M 28 36 C 30 45 32 54 28 62 C 26 54 26 44 28 36 Z" fill={hairColor} />
      <path d="M 72 36 C 70 45 68 54 72 62 C 74 54 74 44 72 36 Z" fill={hairColor} />
    </svg>
  );
}

// 3. Boy Avatar Component (Matching Image 3: Short Hair with Tuft & Side Fringe, V-Neck Top)
function BoyAvatar({ size = 115, hairColor = '#64748B', faceColor = '#FFFFFF', shirtColor = '#94A3B8' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      {/* Ears */}
      <ellipse cx="24" cy="46" rx="4.5" ry="7" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      <ellipse cx="76" cy="46" rx="4.5" ry="7" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      {/* Neck */}
      <path d="M 40 58 L 40 76 C 40 82 28 86 24 90 L 76 90 C 72 86 60 82 60 76 L 60 58 Z" fill={faceColor} stroke="#CBD5E1" strokeWidth="1" />
      {/* Shirt with V-Neck */}
      <path d="M 12 100 C 16 86 28 82 36 82 C 42 82 48 88 50 92 C 52 88 58 82 64 82 C 72 82 84 86 88 100 Z" fill={shirtColor} />
      {/* Face Oval */}
      <path
        d="M 50 18 C 35 18 27 30 27 46 C 27 62 38 72 50 72 C 62 72 73 62 73 46 C 73 30 65 18 50 18 Z"
        fill={faceColor}
        stroke="#CBD5E1"
        strokeWidth="1"
      />
      {/* Boy Hair with Top Tuft & Side Fringe */}
      <path
        d="M 26 38 C 24 28 28 18 40 13 C 46 10 54 7 58 4 C 57 9 62 9 68 11 C 76 14 78 23 76 33 C 74 38 72 44 72 44 C 70 34 66 26 58 24 C 48 22 42 28 36 29 C 32 30 28 34 26 38 Z"
        fill={hairColor}
      />
      {/* Sideburns */}
      <path d="M 27 38 L 30 46 L 27 46 Z" fill={hairColor} />
      <path d="M 73 38 L 70 46 L 73 46 Z" fill={hairColor} />
    </svg>
  );
}

// Clean Hospital Circular Biometric Face Scanner Component (Registration Page)
function CircularFaceScanner({
  avatarType = 'plain', // 'plain' | 'boy' | 'girl'
  isScanning = false,
  isCaptured = false,
  onClick = null,
  title = 'Face Scan',
  subtitle = 'Capture patient face',
  statusText = 'Biometric Scanner Ready',
  actionButton = null,
  size = 172
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      {/* Title & Subtitle */}
      {title && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#1468EA', fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
          <Scan size={17} /> {title}
        </div>
      )}
      {subtitle && (
        <div style={{ fontSize: 11.5, color: '#64748B', marginBottom: 12 }}>{subtitle}</div>
      )}

      {/* Clean Hospital Circular Scanner Viewport (Pure White Medical Design) */}
      <div
        onClick={onClick}
        title={onClick ? 'Click to scan face biometrics' : undefined}
        style={{
          position: 'relative',
          width: size,
          height: size,
          borderRadius: '50%',
          margin: '0 auto 12px',
          cursor: onClick ? 'pointer' : 'default',
          // Clean hospital white background with subtle light purple blend on capture
          background: isScanning
            ? 'linear-gradient(180deg, #FFFFFF 0%, #F5F3FF 100%)'
            : (isCaptured ? 'linear-gradient(180deg, #FFFFFF 0%, #F5F3FF 100%)' : '#FFFFFF'),
          border: isScanning
            ? '2.5px solid #8B5CF6'
            : (isCaptured ? '2px solid #C4B5FD' : '2px solid #E2E8F0'),
          boxShadow: isScanning
            ? '0 0 0 6px rgba(139, 92, 246, 0.15), 0 8px 24px rgba(20, 104, 234, 0.12)'
            : (isCaptured ? '0 0 0 4px rgba(196, 181, 253, 0.25), 0 4px 16px rgba(0,0,0,0.03)' : '0 4px 16px rgba(15, 23, 42, 0.04)'),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          transition: 'all 250ms ease',
          animation: isScanning ? 'hospitalScanPulse 1.8s ease-in-out infinite' : 'none'
        }}
      >
        {/* Subtle Clean Inner Guide Ring */}
        <div
          style={{
            position: 'absolute',
            width: size - 32,
            height: size - 32,
            borderRadius: '50%',
            border: isScanning ? '1.5px solid rgba(20, 104, 234, 0.25)' : '1.5px dashed #E2E8F0',
            pointerEvents: 'none',
            zIndex: 1
          }}
        />

        {/* Clean Avatar Display (Plain, Girl, or Boy) */}
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {avatarType === 'girl' ? (
            <GirlAvatar
              size={size - 56}
              hairColor="#64748B"
              faceColor="#FFFFFF"
              shirtColor="#94A3B8"
            />
          ) : avatarType === 'boy' ? (
            <BoyAvatar
              size={size - 56}
              hairColor="#64748B"
              faceColor="#FFFFFF"
              shirtColor="#94A3B8"
            />
          ) : (
            /* Plain Avatar (Image 4 - Clean Hospital Slate Grey on White) */
            <PlainAvatar size={size - 72} color="#94A3B8" />
          )}
        </div>
      </div>

      {/* Clean Hospital Status Pill */}
      {statusText && (
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '4px 14px',
          background: isScanning ? '#EFF6FF' : (isCaptured ? '#F5F3FF' : '#F8FAFC'),
          border: isScanning ? '1px solid #BFDBFE' : (isCaptured ? '1px solid #DDD6FE' : '1px solid #E2E8F0'),
          borderRadius: 9999,
          fontSize: 11.5,
          fontWeight: 600,
          color: isScanning ? '#1D4ED8' : (isCaptured ? '#7C3AED' : '#475569'),
          marginBottom: 8,
          transition: 'all 200ms ease'
        }}>
          <span style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: isScanning ? '#1468EA' : (isCaptured ? '#8B5CF6' : '#C4B5FD'),
            boxShadow: isScanning ? '0 0 6px rgba(20, 104, 234, 0.4)' : 'none',
            display: 'inline-block'
          }} />
          {statusText}
        </div>
      )}

      {/* Optional action button */}
      {actionButton}
    </div>
  );
}

export default function Registration() {
  const navigate = useNavigate();
  const { addPatient, patients, setSelectedPatientId } = usePortal();

  const [activeTab, setActiveTab] = useState('new'); // 'new' or 'existing'
  const [existingSubMode, setExistingSubMode] = useState('scan'); // 'scan' or 'search'
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [shareMethod, setShareMethod] = useState('whatsapp');

  // New Patient Form state (Clean empty state with placeholders and dropdowns)
  const [newPatientForm, setNewPatientForm] = useState({
    fullName: '',
    dob: '',
    phone: '',
    gender: '',
    email: '',
    address: '',
    blood: '',
    allergies: '',
    emergencyContactName: '',
    emergencyPhone: ''
  });

  const generatedPatientId = computeNextPatientId(patients, new Date().getFullYear());
  const [patientIdMode, setPatientIdMode] = useState('auto'); // 'auto' (new) | 'manual' (old)
  const [manualPatientId, setManualPatientId] = useState('');
  const trimmedManualId = manualPatientId.trim();
  const isManualDuplicate = Boolean(
    patientIdMode === 'manual' &&
    trimmedManualId &&
    patients.some(p => (p.patientId || '').trim().toLowerCase() === trimmedManualId.toLowerCase())
  );
  const activePatientId = patientIdMode === 'manual' ? trimmedManualId : generatedPatientId;

  // Selected patient for Existing Patient tab (defaults to null until selected)
  const [selectedPatient, setSelectedPatient] = useState(null);

  const handleCopyId = () => {
    if (!activePatientId) return;
    navigator.clipboard?.writeText(activePatientId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Toast Notification State (with gender for avatar display)
  const [toastNotification, setToastNotification] = useState({ show: false, title: '', name: '', patientId: '', gender: '' });

  // Interactive Face Scan State & Handler (Existing Patient)
  const [isScanning, setIsScanning] = useState(false);
  const [existingScanCount, setExistingScanCount] = useState(0);
  const [existingScanAvatar, setExistingScanAvatar] = useState('plain');

  // Interactive Face Scan State & Handler (New Patient)
  const [isNewScanning, setIsNewScanning] = useState(false);
  const [isNewCaptured, setIsNewCaptured] = useState(false);
  const [newScanAvatar, setNewScanAvatar] = useState('plain');

  const handleNewFaceCapture = () => {
    setIsNewScanning(true);
    // If user already picked Female in gender dropdown, scan as girl, if Male, scan as boy, else randomize
    const isGirl = newPatientForm.gender === 'Female' || (!newPatientForm.gender && Math.random() > 0.5);
    setNewScanAvatar(isGirl ? 'girl' : 'boy');

    setTimeout(() => {
      setIsNewScanning(false);
      setIsNewCaptured(true);
      setToastNotification({
        show: true,
        title: `${isGirl ? 'Female' : 'Male'} Face Biometrics Enrolled!`,
        name: newPatientForm.fullName.trim() || 'New Patient',
        patientId: activePatientId || generatedPatientId,
        gender: isGirl ? 'Female' : 'Male'
      });
      setTimeout(() => {
        setToastNotification({ show: false, title: '', name: '', patientId: '', gender: '' });
      }, 3500);
    }, 1000);
  };

  const handleFaceScan = () => {
    setIsScanning(true);
    // Alternate between boy and girl on each scan
    const isGirl = (existingScanCount % 2 === 1);
    setExistingScanAvatar(isGirl ? 'girl' : 'boy');

    setTimeout(() => {
      setIsScanning(false);
      // Pick matching male or female patient from hospital database
      let matched;
      if (isGirl) {
        matched = patients.find(p => p.gender === 'Female') || {
          id: 'P0015',
          name: 'Pavithra',
          patientId: 'PT-2026-4105',
          phone: '+91 97901 23456',
          address: '15, South Mada Street, Mylapore, Chennai, Tamil Nadu - 600004',
          dob: '18 / 05 / 1997',
          gender: 'Female',
          blood: 'O+'
        };
      } else {
        matched = patients.find(p => p.name.toLowerCase().includes('shyam')) || {
          id: 'P0011',
          name: 'Shyam Sundar',
          patientId: 'PT-2026-8801',
          phone: '+91 63023 28008',
          address: '45, Hospital Road, T. Nagar, Chennai, Tamil Nadu - 600017',
          dob: '15 / 06 / 1997',
          gender: 'Male',
          blood: 'O+'
        };
      }
      setSelectedPatient(matched);
      setExistingScanCount(prev => prev + 1);

      setToastNotification({
        show: true,
        title: `${matched.gender} Face Biometrics Matched!`,
        name: matched.name,
        patientId: matched.patientId || matched.id,
        gender: matched.gender
      });
      setTimeout(() => {
        setToastNotification({ show: false, title: '', name: '', patientId: '', gender: '' });
      }, 4000);
    }, 1100);
  };

  // Form Validation: Enables Save Patient only when all required details are filled
  const isFormValid = Boolean(
    newPatientForm.fullName.trim() &&
    newPatientForm.dob &&
    newPatientForm.phone.trim() &&
    newPatientForm.gender &&
    newPatientForm.blood &&
    newPatientForm.address.trim() &&
    newPatientForm.emergencyContactName.trim() &&
    newPatientForm.emergencyPhone.trim() &&
    (patientIdMode === 'auto' || (trimmedManualId && !isManualDuplicate))
  );

  const handleSaveNewPatient = () => {
    if (!isFormValid) return;

    const ptName = newPatientForm.fullName.trim();
    const created = addPatient({
      ...(patientIdMode === 'manual' && trimmedManualId ? { patientId: trimmedManualId } : {}),
      name: ptName,
      dob: newPatientForm.dob,
      phone: `+91 ${newPatientForm.phone.replace('+91', '').trim()}`,
      gender: newPatientForm.gender,
      email: newPatientForm.email.trim() || 'Not Provided',
      address: newPatientForm.address.trim(),
      blood: newPatientForm.blood,
      allergies: newPatientForm.allergies.trim() || 'None',
      emergencyContactName: newPatientForm.emergencyContactName.trim(),
      emergencyPhone: `+91 ${newPatientForm.emergencyPhone.replace('+91', '').trim()}`
    });

    setPatientIdMode('auto');
    setManualPatientId('');

    setSelectedPatientId(created.id);

    // Show Pop-up Message Notification with Patient Name & ID
    setToastNotification({
      show: true,
      name: created.name,
      patientId: created.patientId || created.id
    });

    // Auto-dismiss notification after 4 seconds
    setTimeout(() => {
      setToastNotification({ show: false, name: '', patientId: '' });
    }, 4000);

    // Reset Form Fields back to empty clean state for next registration
    setNewPatientForm({
      fullName: '',
      dob: '',
      phone: '',
      gender: '',
      email: '',
      address: '',
      blood: '',
      allergies: '',
      emergencyContactName: '',
      emergencyPhone: ''
    });
  };

  const filteredPatientsList = patients.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.patientId && p.patientId.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (p.phone && p.phone.includes(searchQuery))
  );

  return (
    <div className="page-content" style={{ padding: '14px 28px 20px 28px', height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', gap: 12, boxSizing: 'border-box', position: 'relative' }}>
      {/* Toast Pop-up Notification for Saved Patient */}
      {toastNotification.show && (
        <div style={{
          position: 'fixed',
          top: 72,
          right: 28,
          zIndex: 9999,
          background: '#FFFFFF',
          color: '#0F172A',
          padding: '8px 18px',
          borderRadius: 50,
          border: '1.5px solid #DDD6FE',
          boxShadow: '0 8px 25px rgba(124, 58, 237, 0.12), 0 4px 12px rgba(0, 0, 0, 0.05)',
          display: 'flex',
          alignItems: 'center',
          gap: 10
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%', background: '#EFF6FF',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            overflow: 'hidden', border: '1.5px solid #93C5FD'
          }}>
            {toastNotification.gender === 'Female' ? (
              <GirlAvatar size={28} hairColor="#475569" faceColor="#FFFFFF" shirtColor="#2563EB" />
            ) : toastNotification.gender === 'Male' ? (
              <BoyAvatar size={28} hairColor="#475569" faceColor="#FFFFFF" shirtColor="#2563EB" />
            ) : (
              <CheckCircle2 size={15} color="#7C3AED" />
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#7C3AED' }}>
              {toastNotification.title || 'Patient Details Saved!'}
            </span>
            <span style={{ fontSize: 11.5, color: '#475569', fontWeight: 600 }}>
              Name: <strong style={{ color: '#0F172A', fontWeight: 800 }}>{toastNotification.name}</strong> (<span style={{ color: '#1468EA', fontWeight: 700 }}>ID: {toastNotification.patientId}</span>)
            </span>
          </div>
          <button
            onClick={() => setToastNotification({ show: false, name: '', patientId: '' })}
            style={{
              border: 'none', background: 'none', color: '#94A3B8', cursor: 'pointer',
              marginLeft: 6, padding: 2, display: 'flex', alignItems: 'center'
            }}
          >
            <X size={14} color="#64748B" />
          </button>
        </div>
      )}
      {/* Dynamic Keyframes for Clean Hospital Circular Face Scanner */}
      <style>{`
        @keyframes hospitalScanPulse {
          0%, 100% {
            box-shadow: 0 0 0 4px rgba(20, 104, 234, 0.10), 0 4px 16px rgba(124, 58, 237, 0.06);
            border-color: #1468EA;
          }
          50% {
            box-shadow: 0 0 0 10px rgba(139, 92, 246, 0.18), 0 8px 24px rgba(124, 58, 237, 0.14);
            border-color: #8B5CF6;
          }
        }
        @keyframes medicalBracketPulse {
          0%, 100% {
            opacity: 0.6;
            border-color: #94A3B8;
          }
          50% {
            opacity: 1;
            border-color: #8B5CF6;
          }
        }
        @keyframes subtleAvatarFade {
          0% {
            opacity: 0.75;
            transform: scale(0.96);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>

      {/* Page Title & Subtitle with clean breathing space below */}
      <div style={{ marginBottom: 2 }}>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', margin: 0 }}>Patient Registration</h1>
        <p style={{ fontSize: 11.5, color: '#64748B', marginTop: 1, marginBottom: 0 }}>
          Register new patient or search existing patient to quick register for appointments.
        </p>
      </div>

      {/* Main Top Tab Switcher matching reference screenshots */}
      <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid #E2E8F0', paddingBottom: 2, marginBottom: 4 }}>
        <button
          onClick={() => setActiveTab('new')}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px',
            border: 'none', background: 'transparent', cursor: 'pointer',
            fontSize: 14, fontWeight: activeTab === 'new' ? 700 : 500,
            color: activeTab === 'new' ? '#1468EA' : '#64748B',
            borderBottom: activeTab === 'new' ? '3px solid #1468EA' : '3px solid transparent',
            marginBottom: -2
          }}
        >
          <UserPlus size={16} /> New Patient
        </button>

        <button
          onClick={() => setActiveTab('existing')}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px',
            border: 'none', background: 'transparent', cursor: 'pointer',
            fontSize: 14, fontWeight: activeTab === 'existing' ? 700 : 500,
            color: activeTab === 'existing' ? '#1468EA' : '#64748B',
            borderBottom: activeTab === 'existing' ? '3px solid #1468EA' : '3px solid transparent',
            marginBottom: -2
          }}
        >
          <UserCheck size={16} /> Existing Patient
        </button>
      </div>

      {/* TAB 1: NEW PATIENT (Matching Image 1) */}
      {activeTab === 'new' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1, minHeight: 0 }}>
          {/* Main Card Split: Face Scan Left + Patient Details Right */}
          <div className="card" style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: '260px 1fr', gap: 28, alignItems: 'center', flex: 1 }}>

            {/* Left: Modern Circular Face Scan Component */}
            <CircularFaceScanner
              avatarType={isNewScanning ? newScanAvatar : (isNewCaptured ? newScanAvatar : 'plain')}
              isScanning={isNewScanning}
              isCaptured={isNewCaptured}
              onClick={handleNewFaceCapture}
              title="Face Scan"
              subtitle="Capture patient face"
              statusText={
                isNewScanning
                  ? `Calibrating ${newScanAvatar === 'girl' ? 'Female' : 'Male'} Biometrics...`
                  : isNewCaptured
                    ? `${newScanAvatar === 'girl' ? 'Female' : 'Male'} Biometrics Enrolled ✓`
                    : 'Biometric Scanner Ready'
              }
              actionButton={
                <button
                  onClick={handleNewFaceCapture}
                  disabled={isNewScanning}
                  style={{
                    marginTop: 2,
                    padding: '5px 14px',
                    fontSize: 11.5,
                    fontWeight: 700,
                    borderRadius: 9999,
                    border: '1px solid #BFDBFE',
                    background: '#FFFFFF',
                    color: '#1468EA',
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    transition: 'all 150ms ease'
                  }}
                >
                  <Scan size={12} /> {isNewCaptured ? 'Recapture Face' : 'Capture Face'}
                </button>
              }
            />

            {/* Right: Patient Details Form */}
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <User size={16} color="#1468EA" /> Patient Details
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label" style={{ fontSize: 11.5 }}>Full Name *</label>
                  <input
                    type="text" className="form-input" style={{ padding: '8px 12px', fontSize: 13 }}
                    placeholder="Enter patient full name..."
                    value={newPatientForm.fullName}
                    onChange={e => setNewPatientForm({ ...newPatientForm, fullName: e.target.value })}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: 11.5 }}>Date of Birth *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="date" className="form-input" style={{ padding: '8px 12px', fontSize: 13, cursor: 'pointer' }}
                      value={newPatientForm.dob}
                      onChange={e => setNewPatientForm({ ...newPatientForm, dob: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: 11.5 }}>Phone Number *</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <div style={{ width: 88 }}>
                      <SelectDropdown
                        pill={true}
                        size="medium"
                        value="+91"
                        options={['+91', '+1', '+44', '+971']}
                        onChange={() => {}}
                        searchable={false}
                      />
                    </div>
                    <input
                      type="text" className="form-input" style={{ flex: 1, padding: '8px 16px', fontSize: 13, borderRadius: 9999 }}
                      placeholder="Enter phone number..."
                      value={newPatientForm.phone}
                      onChange={e => setNewPatientForm({ ...newPatientForm, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: 11.5 }}>Gender *</label>
                  <SelectDropdown
                    pill={true}
                    placeholder="Select Gender"
                    value={newPatientForm.gender}
                    onChange={e => setNewPatientForm({ ...newPatientForm, gender: e.target.value })}
                    options={[
                      { value: 'Male', label: 'Male' },
                      { value: 'Female', label: 'Female' },
                      { value: 'Other', label: 'Other' }
                    ]}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: 11.5 }}>Email (Optional)</label>
                  <input
                    type="email" className="form-input" style={{ padding: '8px 12px', fontSize: 13 }}
                    placeholder="Enter email address..."
                    value={newPatientForm.email}
                    onChange={e => setNewPatientForm({ ...newPatientForm, email: e.target.value })}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: 11.5 }}>Blood Group *</label>
                  <SelectDropdown
                    pill={true}
                    placeholder="Select Blood Group"
                    value={newPatientForm.blood}
                    onChange={e => setNewPatientForm({ ...newPatientForm, blood: e.target.value })}
                    options={[
                      { value: 'A+', label: 'A+' },
                      { value: 'A-', label: 'A-' },
                      { value: 'B+', label: 'B+' },
                      { value: 'B-', label: 'B-' },
                      { value: 'O+', label: 'O+' },
                      { value: 'O-', label: 'O-' },
                      { value: 'AB+', label: 'AB+' },
                      { value: 'AB-', label: 'AB-' }
                    ]}
                  />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label className="form-label" style={{ fontSize: 11.5 }}>Address *</label>
                  <input
                    type="text" className="form-input" style={{ padding: '8px 12px', fontSize: 13 }}
                    placeholder="Enter street address, area, city, pincode..."
                    value={newPatientForm.address}
                    onChange={e => setNewPatientForm({ ...newPatientForm, address: e.target.value })}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: 11.5 }}>Allergies (Optional)</label>
                  <input
                    type="text" className="form-input" style={{ padding: '8px 12px', fontSize: 13 }}
                    placeholder="Enter allergies..."
                    value={newPatientForm.allergies}
                    onChange={e => setNewPatientForm({ ...newPatientForm, allergies: e.target.value })}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: 11.5 }}>Emergency Contact Name *</label>
                  <input
                    type="text" className="form-input" style={{ padding: '8px 12px', fontSize: 13 }}
                    placeholder="Enter emergency contact name..."
                    value={newPatientForm.emergencyContactName}
                    onChange={e => setNewPatientForm({ ...newPatientForm, emergencyContactName: e.target.value })}
                  />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label className="form-label" style={{ fontSize: 11.5 }}>Emergency Contact Phone *</label>
                  <input
                    type="tel" className="form-input" style={{ padding: '8px 12px', fontSize: 13 }}
                    placeholder="Enter emergency phone number..."
                    value={newPatientForm.emergencyPhone}
                    onChange={e => setNewPatientForm({ ...newPatientForm, emergencyPhone: e.target.value })}
                  />
                </div>
              </div>

              {/* Patient ID Banner (Auto for New Patient / Manual for Old Patient) */}
              <div style={{
                marginTop: 12, padding: '8px 18px', background: '#F5F3FF',
                border: `1.5px solid ${isManualDuplicate ? '#FCA5A5' : '#DDD6FE'}`, borderRadius: patientIdMode === 'manual' ? 16 : 9999,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 220 }}>
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: isManualDuplicate ? '#EF4444' : '#7C3AED', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {isManualDuplicate ? <X size={13} /> : <Check size={13} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, color: isManualDuplicate ? '#DC2626' : '#7C3AED', fontWeight: 600 }}>
                      {patientIdMode === 'manual'
                        ? (isManualDuplicate ? `Patient ID "${trimmedManualId}" already exists!` : 'Enter Old Patient ID Manually')
                        : 'Patient ID Generated Automatically (New Patient)'}
                    </div>
                    {patientIdMode === 'manual' ? (
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Enter existing Patient ID..."
                        value={manualPatientId}
                        onChange={e => setManualPatientId(e.target.value)}
                        style={{
                          marginTop: 4, padding: '5px 12px', fontSize: 14, fontWeight: 700,
                          borderRadius: 9999, maxWidth: 240,
                          borderColor: isManualDuplicate ? '#EF4444' : '#C4B5FD'
                        }}
                      />
                    ) : (
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A' }}>{generatedPatientId}</div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'inline-flex', background: '#EDE9FE', borderRadius: 9999, padding: 2 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setPatientIdMode('auto');
                        setManualPatientId('');
                      }}
                      style={{
                        border: 'none', borderRadius: 9999, padding: '4px 10px',
                        fontSize: 11.5, fontWeight: 700, cursor: 'pointer',
                        background: patientIdMode === 'auto' ? '#7C3AED' : 'transparent',
                        color: patientIdMode === 'auto' ? '#FFFFFF' : '#5B21B6'
                      }}
                    >
                      Auto
                    </button>
                    <button
                      type="button"
                      onClick={() => setPatientIdMode('manual')}
                      style={{
                        border: 'none', borderRadius: 9999, padding: '4px 10px',
                        fontSize: 11.5, fontWeight: 700, cursor: 'pointer',
                        background: patientIdMode === 'manual' ? '#7C3AED' : 'transparent',
                        color: patientIdMode === 'manual' ? '#FFFFFF' : '#5B21B6'
                      }}
                    >
                      Manual
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyId}
                    disabled={!activePatientId}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6, padding: '6px 16px',
                      background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 9999,
                      fontSize: 12, fontWeight: 700, color: '#334155', cursor: activePatientId ? 'pointer' : 'not-allowed', transition: 'all 150ms ease'
                    }}
                  >
                    <Copy size={13} /> {copied ? 'Copied!' : 'Copy ID'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Single-Row Share & Save Bar */}
          <div className="card" style={{ padding: '14px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            {/* Left: Share Options */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Share2 size={16} color="#1468EA" />
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>Share Details:</span>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {[
                  { key: 'whatsapp', label: 'WhatsApp' },
                  { key: 'sms', label: 'SMS' },
                  { key: 'email', label: 'Email' }
                ].map(opt => (
                  <label
                    key={opt.key}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '7px 16px', background: shareMethod === opt.key ? '#EFF6FF' : '#F8FAFC',
                      border: shareMethod === opt.key ? '1.5px solid #93C5FD' : '1px solid #E2E8F0',
                      borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#334155', transition: 'all 150ms ease'
                    }}
                  >
                    <input
                      type="radio"
                      name="shareMethod"
                      checked={shareMethod === opt.key}
                      onChange={() => setShareMethod(opt.key)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Right: Save Patient Button */}
            <button
              className="btn btn--primary"
              disabled={!isFormValid}
              onClick={handleSaveNewPatient}
              style={{
                padding: '10px 36px',
                fontSize: 14,
                fontWeight: 700,
                borderRadius: 9999,
                opacity: isFormValid ? 1 : 0.45,
                cursor: isFormValid ? 'pointer' : 'not-allowed',
                background: isFormValid ? '#1468EA' : '#94A3B8',
                boxShadow: isFormValid ? '0 4px 12px rgba(20, 104, 234, 0.25)' : 'none',
                transition: 'all 200ms ease',
                whiteSpace: 'nowrap'
              }}
            >
              Save Patient
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: EXISTING PATIENT (Matching Images 2 & 3) */}
      {activeTab === 'existing' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1, minHeight: 0 }}>
          <div className="card" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <UserCheck size={16} color="#1468EA" /> Select Patient
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 20, alignItems: 'start' }}>
              {/* Left Box: Sub-mode Switcher (Face Scan vs Search Patient) */}
              <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: 16, background: '#FFFFFF' }}>
                {/* Sub-mode Tab Pills matching Image 2 & 3 */}
                <div style={{ display: 'flex', gap: 16, borderBottom: '1px solid #F1F5F9', paddingBottom: 8, marginBottom: 14 }}>
                  <button
                    onClick={() => {
                      setExistingSubMode('scan');
                      setSelectedPatient(null);
                    }}
                    style={{
                      border: 'none', background: 'transparent', padding: '4px 8px', fontSize: 13,
                      fontWeight: existingSubMode === 'scan' ? 700 : 500,
                      color: existingSubMode === 'scan' ? '#1468EA' : '#64748B',
                      borderBottom: existingSubMode === 'scan' ? '2.5px solid #1468EA' : 'none', cursor: 'pointer'
                    }}
                  >
                    Face Scan
                  </button>

                  <button
                    onClick={() => {
                      setExistingSubMode('search');
                      setSelectedPatient(null);
                      setSearchQuery('');
                    }}
                    style={{
                      border: 'none', background: 'transparent', padding: '4px 8px', fontSize: 13,
                      fontWeight: existingSubMode === 'search' ? 700 : 500,
                      color: existingSubMode === 'search' ? '#1468EA' : '#64748B',
                      borderBottom: existingSubMode === 'search' ? '2.5px solid #1468EA' : 'none', cursor: 'pointer'
                    }}
                  >
                    Search Patient
                  </button>
                </div>

                {/* Sub-mode 1: Interactive Circular Face Scan */}
                {existingSubMode === 'scan' && (
                  <div style={{ textAlign: 'center', padding: '8px 0' }}>
                    <CircularFaceScanner
                      avatarType={isScanning ? existingScanAvatar : (selectedPatient ? (selectedPatient.gender === 'Female' ? 'girl' : 'boy') : 'plain')}
                      isScanning={isScanning}
                      onClick={handleFaceScan}
                      title={null}
                      subtitle={null}
                      statusText={
                        isScanning
                          ? `Scanning & Matching ${existingScanAvatar === 'girl' ? 'Female' : 'Male'} Biometrics...`
                          : (selectedPatient ? `${selectedPatient.gender} Face Matched ✓` : 'Biometric Matcher Ready')
                      }
                    />

                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>
                      {isScanning ? `Scanning ${existingScanAvatar === 'girl' ? 'Female' : 'Male'} Patient...` : (selectedPatient ? `${selectedPatient.name} Selected` : 'Align face in circular frame')}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2, marginBottom: 10 }}>
                      {isScanning ? 'Analyzing facial biometrics in real-time...' : 'Click scanner circle or button to scan face'}
                    </div>

                    <button
                      onClick={handleFaceScan}
                      className="btn btn--primary"
                      disabled={isScanning}
                      style={{
                        padding: '8px 24px',
                        fontSize: 12.5,
                        fontWeight: 700,
                        borderRadius: 9999,
                        background: isScanning ? '#7C3AED' : '#1468EA',
                        boxShadow: '0 3px 10px rgba(20, 104, 234, 0.25)',
                        cursor: 'pointer',
                        transition: 'all 200ms ease'
                      }}
                    >
                      {isScanning ? 'Scanning Face...' : 'Scan Face & Get Details'}
                    </button>
                  </div>
                )}

                {/* Sub-mode 2: Search Patient List (Only shows matches when search query is typed) */}
                {existingSubMode === 'search' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <div className="header-search" style={{ flex: 1, width: '100%' }}>
                        <Search size={14} className="header-search__icon" />
                        <input
                          type="text"
                          className="header-search__input"
                          placeholder="Search by Name, Patient ID or Phone Number"
                          value={searchQuery}
                          onChange={e => {
                            const val = e.target.value;
                            setSearchQuery(val);
                            if (val.trim() === '') {
                              setSelectedPatient(null);
                            }
                          }}
                        />
                      </div>
                      <button style={{ border: '1px solid #E2E8F0', background: '#fff', padding: '6px 10px', borderRadius: 8, cursor: 'pointer', color: '#475569' }}>
                        <Sliders size={14} />
                      </button>
                    </div>

                    {/* Candidate Patient List: Only rendered when user types in search bar */}
                    {searchQuery.trim() === '' ? (
                      <div style={{
                        padding: '24px 16px',
                        border: '1.5px dashed #E2E8F0',
                        borderRadius: 10,
                        textAlign: 'center',
                        background: '#F8FAFC',
                        color: '#64748B',
                        fontSize: 12,
                        fontWeight: 500
                      }}>
                        <Search size={20} color="#94A3B8" style={{ marginBottom: 6 }} />
                        <div>Type Name, Patient ID, or Phone Number to search matching patients</div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 190, overflowY: 'auto' }}>
                        {filteredPatientsList.length === 0 ? (
                          <div style={{ padding: '16px', textAlign: 'center', color: '#94A3B8', fontSize: 12 }}>
                            No matching patients found for "{searchQuery}"
                          </div>
                        ) : (
                          filteredPatientsList.map(p => (
                            <div
                              key={p.id}
                              onClick={() => setSelectedPatient(p)}
                              style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                padding: '7px 16px', background: selectedPatient?.id === p.id ? '#EFF6FF' : '#F8FAFC',
                                border: selectedPatient?.id === p.id ? '1px solid #93C5FD' : '1px solid #E2E8F0',
                                borderRadius: 9999, cursor: 'pointer', transition: 'all 150ms ease'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 11 }}>
                                  {p.name.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div>
                                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0F172A' }}>{p.name}</div>
                                  <div style={{ fontSize: 11, color: '#64748B' }}>
                                    Patient ID: {p.patientId} • {p.phone}
                                  </div>
                                </div>
                              </div>

                              <span style={{ fontSize: 11.5, fontWeight: 700, color: selectedPatient?.id === p.id ? '#7C3AED' : '#1468EA', display: 'flex', alignItems: 'center', gap: 2 }}>
                                {selectedPatient?.id === p.id ? 'Selected ✓' : <>Select <ArrowRight size={12} /></>}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    <div style={{ textAlign: 'center', paddingTop: 4 }}>
                      <button
                        onClick={() => navigate('/patient-history')}
                        style={{ border: 'none', background: 'none', color: '#1468EA', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                      >
                        View all patients &gt;
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Box: Selected Patient Profile Preview Card (Only shown when a patient is selected) */}
              {selectedPatient ? (
                <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: 18, background: '#FFFFFF' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 14 }}>
                    <div style={{ position: 'relative' }}>
                      <div style={{
                        width: 60, height: 60, borderRadius: '50%', background: '#EFF6FF',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        border: '2px solid #BFDBFE', overflow: 'hidden'
                      }}>
                        {selectedPatient.gender === 'Female' ? (
                          <GirlAvatar size={58} hairColor="#475569" faceColor="#FFFFFF" shirtColor="#64748B" />
                        ) : (
                          <BoyAvatar size={58} hairColor="#475569" faceColor="#FFFFFF" shirtColor="#64748B" />
                        )}
                      </div>
                      <div style={{ position: 'absolute', top: 0, right: 0, width: 18, height: 18, borderRadius: '50%', background: '#7C3AED', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Check size={11} />
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A' }}>{selectedPatient.name}</div>
                      <div style={{ fontSize: 12, color: '#64748B', fontWeight: 500, marginTop: 2 }}>
                        Patient ID: {selectedPatient.patientId}
                      </div>
                      <div style={{ fontSize: 12, color: '#1468EA', fontWeight: 600, marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Phone size={13} color="#1468EA" /> {selectedPatient.phone}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, color: '#475569', borderTop: '1px solid #F1F5F9', paddingTop: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <MapPin size={14} color="#94A3B8" /> {selectedPatient.address}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Calendar size={14} color="#94A3B8" /> {selectedPatient.dob}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <User size={14} color="#94A3B8" /> {selectedPatient.gender}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Droplet size={14} color="#94A3B8" /> {selectedPatient.blood}
                    </div>
                  </div>

                  <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid #F1F5F9' }}>
                    <button
                      onClick={() => {
                        setSelectedPatientId(selectedPatient.id);
                        navigate('/patient-history', { state: { mode: 'detail', patientId: selectedPatient.id } });
                      }}
                      style={{
                        background: 'none', border: 'none', color: '#1468EA', fontSize: 12.5,
                        fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4
                      }}
                    >
                      View Profile &gt;
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{
                  border: '1.5px dashed #CBD5E1',
                  borderRadius: 12,
                  padding: 24,
                  background: '#F8FAFC',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  minHeight: 220,
                  color: '#64748B'
                }}>
                  <UserCheck size={36} color="#94A3B8" style={{ marginBottom: 10 }} />
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#334155' }}>No Patient Selected</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 4, maxWidth: 230, lineHeight: '1.4' }}>
                    Search by Name, Patient ID, or Phone Number and click Select to view details.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Single-Row Share & Action Bar */}
          <div className="card" style={{ padding: '14px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            {/* Left: Share Options */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Share2 size={16} color="#1468EA" />
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>Share Details:</span>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {[
                  { key: 'whatsapp', label: 'WhatsApp' },
                  { key: 'sms', label: 'SMS' },
                  { key: 'email', label: 'Email' }
                ].map(opt => (
                  <label
                    key={opt.key}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '7px 16px', background: shareMethod === opt.key ? '#EFF6FF' : '#F8FAFC',
                      border: shareMethod === opt.key ? '1.5px solid #93C5FD' : '1px solid #E2E8F0',
                      borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#334155', transition: 'all 150ms ease'
                    }}
                  >
                    <input
                      type="radio"
                      name="shareMethodExisting"
                      checked={shareMethod === opt.key}
                      onChange={() => setShareMethod(opt.key)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Right: Select / Save Patient Button (Changes to Save Patient when a patient is selected) */}
            <button
              className="btn btn--primary"
              disabled={!selectedPatient}
              onClick={() => {
                if (!selectedPatient) return;
                setSelectedPatientId(selectedPatient.id);
                setToastNotification({
                  show: true,
                  title: 'Patient Details Saved!',
                  name: selectedPatient.name,
                  patientId: selectedPatient.patientId || selectedPatient.id
                });
                setTimeout(() => setToastNotification({ show: false, title: '', name: '', patientId: '' }), 4000);

                // Reset search & patient selection back to clean initial state
                setSelectedPatient(null);
                setSearchQuery('');
              }}
              style={{
                padding: '10px 36px',
                fontSize: 14,
                fontWeight: 700,
                borderRadius: 9999,
                opacity: selectedPatient ? 1 : 0.45,
                cursor: selectedPatient ? 'pointer' : 'not-allowed',
                background: selectedPatient ? '#1468EA' : '#94A3B8',
                boxShadow: selectedPatient ? '0 4px 12px rgba(20, 104, 234, 0.25)' : 'none',
                transition: 'all 200ms ease',
                whiteSpace: 'nowrap'
              }}
            >
              {selectedPatient ? 'Save Patient' : 'Select Patient'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
