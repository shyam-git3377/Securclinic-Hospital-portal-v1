import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Plus, Search, Eye, Edit, MoreVertical, MoreHorizontal, Stethoscope, Users, Building2,
  AlertCircle, Upload, Check, RotateCcw, User, UserCheck, UserX,
  X, Save, FileText, Calendar, Clock, DollarSign, Award, ChevronLeft, ChevronRight,
  Trash2, Star, Mail, Phone, ShieldCheck
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import SelectDropdown from '../../components/ui/SelectDropdown';
import MedicalBannerArt from '../../components/ui/MedicalBannerArt';

export default function Doctors() {
  const navigate = useNavigate();
  const location = useLocation();
  const { doctors, departments, addDoctor, updateDoctor, deleteDoctor } = usePortal();

  // Mode: 'directory' | 'create' | 'edit'
  const [mode, setMode] = useState('directory');
  const [editingDocId, setEditingDocId] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All Departments');
  const [specFilter, setSpecFilter] = useState('All Specializations');
  const [statusFilter, setStatusFilter] = useState('All Status');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Active 3-dots action menu dropdown
  const [openMenuDoctorId, setOpenMenuDoctorId] = useState(null);
  const menuRef = useRef(null);

  // Selected Doctor for Profile Quick View Modal (Eye button)
  const [selectedDoctorForView, setSelectedDoctorForView] = useState(null);

  // Doctor to Delete (Confirm Modal)
  const [doctorToDelete, setDoctorToDelete] = useState(null);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Close 3-dots dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuDoctorId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close doctor quick view panel or delete dialog on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (selectedDoctorForView) {
          setSelectedDoctorForView(null);
        }
        if (doctorToDelete) {
          setDoctorToDelete(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedDoctorForView, doctorToDelete]);

  // Lock background scroll when doctor quick view drawer is open so page sticks firmly in place
  useEffect(() => {
    if (selectedDoctorForView) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [selectedDoctorForView]);

  // Add/Edit Doctor Form state
  const [doctorForm, setDoctorForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    dob: '1985-06-15',
    gender: 'Male',
    qualification: '',
    department: 'Cardiology',
    specialization: 'Interventional Cardiology',
    experience: '8',
    consultationFee: '800',
    rating: '4.8',
    patients: '0',
    availability: 'Mon - Sat (10:00 AM - 04:00 PM)',
    about: '',
    status: 'Active'
  });

  const handleResetFilters = () => {
    setSearchQuery('');
    setDeptFilter('All Departments');
    setSpecFilter('All Specializations');
    setStatusFilter('All Status');
    setCurrentPage(1);
  };

  const handleOpenEdit = (doc) => {
    setOpenMenuDoctorId(null);
    setSelectedDoctorForView(null);
    setEditingDocId(doc.id);
    setDoctorForm({
      fullName: doc.name || '',
      email: doc.email || 'doctor@securclinic.com',
      phone: doc.phone || '+91 98000 00000',
      dob: '1985-06-15',
      gender: 'Male',
      qualification: doc.qualification || 'MBBS, MD',
      department: doc.department || 'Cardiology',
      specialization: doc.specialty || doc.department || 'Cardiology',
      experience: doc.experience ? String(doc.experience).replace(/[^0-9]/g, '') : '8',
      consultationFee: doc.consultationFee ? String(doc.consultationFee).replace(/[^0-9]/g, '') : '800',
      rating: doc.rating !== undefined && doc.rating !== null ? String(doc.rating) : '4.8',
      patients: doc.patients !== undefined && doc.patients !== null ? String(doc.patients) : '0',
      availability: `${doc.workingDays || 'Mon - Sat'} (${doc.workingHours || '10:00 AM - 04:00 PM'})`,
      about: doc.title || doc.about || 'Senior Specialist with extensive clinical experience.',
      status: doc.status || 'Active'
    });
    setMode('create');
  };

  // Automatically trigger edit mode if navigated with editDoctorId (e.g. from Doctor Schedule "Edit Profile")
  useEffect(() => {
    if (location.state?.editDoctorId) {
      const doc = doctors.find(d => d.id === location.state.editDoctorId);
      if (doc) {
        handleOpenEdit(doc);
      }
    }
  }, [location.state, doctors]);

  // Automatically filter by department if navigated with selectedDepartment (e.g. from Departments "Department Doctors")
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const queryDept = params.get('department');
    const targetDept = location.state?.selectedDepartment || location.state?.department || queryDept;

    if (targetDept) {
      const allDepts = [...new Set([...departments.map(d => d.name), ...doctors.map(d => d.department)].filter(Boolean))];
      const matched = allDepts.find(d => d.toLowerCase() === targetDept.toLowerCase()) || targetDept;
      setDeptFilter(matched);
      setSearchQuery('');
      setSpecFilter('All Specializations');
      setStatusFilter('All Status');
      setMode('directory');
      setCurrentPage(1);
    }

    if (location.state?.viewDoctorId) {
      const doc = doctors.find(d => d.id === location.state.viewDoctorId);
      if (doc) {
        setSelectedDoctorForView(doc);
      }
    }
  }, [location.state, location.search, departments, doctors]);

  const handleSaveDoctor = () => {
    if (editingDocId) {
      // Updating existing doctor
      updateDoctor(editingDocId, {
        name: doctorForm.fullName || 'Dr. Doctor',
        email: doctorForm.email || 'doctor@securclinic.com',
        phone: doctorForm.phone || '+91 98000 00000',
        specialty: doctorForm.specialization,
        department: doctorForm.department,
        qualification: doctorForm.qualification || 'MBBS, MD',
        experience: `${doctorForm.experience || 8} Years`,
        consultationFee: doctorForm.consultationFee || '800',
        rating: doctorForm.rating !== '' ? Math.min(5, Math.max(0, parseFloat(doctorForm.rating) || 0)) : 0,
        patients: doctorForm.patients !== '' ? Math.max(0, parseInt(doctorForm.patients, 10) || 0) : 0,
        title: doctorForm.about || 'Senior Specialist',
        status: doctorForm.status || 'Active'
      });
      showToast(`Doctor ${doctorForm.fullName} updated successfully!`);
    } else {
      // Adding new doctor
      addDoctor({
        name: doctorForm.fullName || 'Dr. New Doctor',
        email: doctorForm.email || 'doctor@securclinic.com',
        phone: doctorForm.phone || '+91 98000 00000',
        specialty: doctorForm.specialization,
        department: doctorForm.department,
        qualification: doctorForm.qualification || 'MBBS, MD',
        experience: `${doctorForm.experience || 8} Years`,
        consultationFee: doctorForm.consultationFee || '800',
        rating: doctorForm.rating !== '' ? Math.min(5, Math.max(0, parseFloat(doctorForm.rating) || 0)) : 0,
        patients: doctorForm.patients !== '' ? Math.max(0, parseInt(doctorForm.patients, 10) || 0) : 0,
        title: doctorForm.about || 'Consultant Specialist',
        workingDays: 'Mon - Sat',
        status: doctorForm.status || 'Active'
      });
      showToast(`Doctor ${doctorForm.fullName} added successfully!`);
    }
    setMode('directory');
    setEditingDocId(null);
  };

  const handleToggleStatus = (doc) => {
    const newStatus = doc.status === 'Active' ? 'Inactive' : 'Active';
    updateDoctor(doc.id, { status: newStatus });
    setOpenMenuDoctorId(null);
    showToast(`${doc.name} marked as ${newStatus === 'Active' ? 'Available' : 'Unavailable'}.`);
  };

  const handleDeleteDoctor = (doc) => {
    deleteDoctor(doc.id);
    setDoctorToDelete(null);
    setOpenMenuDoctorId(null);
    if (selectedDoctorForView?.id === doc.id) {
      setSelectedDoctorForView(null);
    }
    showToast(`${doc.name} was removed from the doctors directory.`);
  };

  // Filter doctors
  const filteredDoctors = doctors.filter(d => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      d.name.toLowerCase().includes(q) ||
      (d.specialty && d.specialty.toLowerCase().includes(q)) ||
      (d.department && d.department.toLowerCase().includes(q)) ||
      (d.qualification && d.qualification.toLowerCase().includes(q));
    const matchDept =
      deptFilter === 'All Departments' ||
      (d.department && d.department.toLowerCase() === deptFilter.toLowerCase());
    const matchSpec = specFilter === 'All Specializations' || d.specialty === specFilter;
    const matchStatus =
      statusFilter === 'All Status' ||
      (statusFilter === 'Active' && d.status === 'Active') ||
      (statusFilter === 'Inactive' && d.status !== 'Active');
    return matchSearch && matchDept && matchSpec && matchStatus;
  });

  // Calculate dynamic stats
  const totalDoctorsCount = doctors.length;
  const activeDoctorsCount = doctors.filter(d => d.status === 'Active').length;
  const uniqueDepartmentsCount = new Set(doctors.map(d => d.department)).size;
  const unavailableDoctorsCount = doctors.filter(d => d.status !== 'Active').length;

  // Department and Specialization lists for filter dropdowns
  const deptList = [
    'All Departments',
    ...new Set([
      ...departments.map(d => d.name),
      ...doctors.map(d => d.department)
    ].filter(Boolean))
  ];
  const specList = ['All Specializations', ...new Set(doctors.map(d => d.specialty).filter(Boolean))];

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredDoctors.length / itemsPerPage));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredDoctors.length);
  const paginatedDoctors = filteredDoctors.slice(startIndex, endIndex);

  return (
    <div
      className="page-content"
      style={mode === 'create' ? {
        padding: '12px 28px 18px 28px',
        height: 'calc(100vh - 24px)',
        maxHeight: 'calc(100vh - 24px)',
        boxSizing: 'border-box',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        maxWidth: '100%',
        width: '100%'
      } : {
        padding: '24px 32px'
      }}
    >
      {/* Keyframe Fade In Animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInDown {
          from { opacity: 0; transform: translate(-50%, -20px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .doctors-animated {
          animation: fadeIn 250ms ease-out forwards;
        }
        .plain-action-btn {
          width: 32px;
          height: 32px;
          border-radius: 50% !important;
          background: transparent;
          border: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 150ms ease;
        }
        .plain-action-btn:hover {
          background-color: #F1F5F9 !important;
          color: #0F172A !important;
        }
        .action-btn-hover:hover {
          background-color: #F1F5F9 !important;
          color: #1468EA !important;
          border-color: #BFDBFE !important;
        }
        .menu-item-hover:hover {
          background-color: #F8FAFC !important;
          color: #1468EA !important;
        }
        .menu-item-danger:hover {
          background-color: #FEF2F2 !important;
          color: #EF4444 !important;
        }
        .doctor-list-scroll {
          scrollbar-width: thin;
          scrollbar-color: #CBD5E1 transparent;
          scroll-behavior: smooth;
        }
        .doctor-list-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .doctor-list-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .doctor-list-scroll::-webkit-scrollbar-thumb {
          background: #CBD5E1;
          border-radius: 10px;
        }
        .doctor-list-scroll::-webkit-scrollbar-thumb:hover {
          background: #1468EA;
        }
        .doctor-preview-item {
          transition: all 180ms cubic-bezier(0.16, 1, 0.3, 1);
        }
        .doctor-preview-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(20, 104, 234, 0.08);
          border-color: #BFDBFE !important;
          background-color: #F8FAFC !important;
        }
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0.7;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>

      {/* Toast Notification Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          background: '#0F172A',
          color: '#FFFFFF',
          padding: '12px 24px',
          borderRadius: 10,
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontSize: 13.5,
          fontWeight: 600,
          animation: 'slideInDown 200ms ease-out forwards'
        }}>
          <ShieldCheck size={18} color="#22C55E" />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            style={{ background: 'transparent', border: 'none', color: '#94A3B8', cursor: 'pointer', marginLeft: 8, display: 'flex' }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* MODE 1: DOCTORS DIRECTORY */}
      {mode === 'directory' && (
        <div className="doctors-animated" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Header Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0F172A', margin: 0 }}>Doctors Profile</h1>
              <p style={{ fontSize: 13, color: '#64748B', marginTop: 4 }}>
                Manage and view doctor information and their departments
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                className="btn btn--primary"
                onClick={() => {
                  setEditingDocId(null);
                  setDoctorForm({
                    fullName: '', email: '', phone: '', dob: '1985-06-15', gender: 'Male',
                    qualification: '', department: 'Cardiology', specialization: 'Interventional Cardiology',
                    experience: '8', consultationFee: '800', rating: '4.8', patients: '0', availability: 'Mon - Sat (10:00 AM - 04:00 PM)',
                    about: '', status: 'Active'
                  });
                  setMode('create');
                }}
                style={{ padding: '10px 18px', fontSize: 13.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Plus size={16} /> Add Doctor
              </button>
            </div>
          </div>

          {/* Top 4 Summary Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            <div className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Total Doctors</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>{totalDoctorsCount}</div>
              </div>
            </div>

            <div className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <UserCheck size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Active Doctors</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>{activeDoctorsCount}</div>
              </div>
            </div>

            <div className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Departments</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>{uniqueDepartmentsCount}</div>
              </div>
            </div>

            <div className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <UserX size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Unavailable</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>{unavailableDoctorsCount}</div>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr auto', gap: 12, alignItems: 'center' }}>
              <div className="header-search" style={{ width: '100%', maxWidth: '100%' }}>
                <Search size={14} className="header-search__icon" />
                <input
                  type="text"
                  className="header-search__input"
                  placeholder="Search doctor by name, specialty..."
                  value={searchQuery}
                  onChange={e => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>

              <div style={{ width: 175 }}>
                <SelectDropdown
                  size="small"
                  value={deptFilter}
                  onChange={e => {
                    setDeptFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  options={deptList.map(dep => ({ value: dep, label: dep }))}
                />
              </div>

              <div style={{ width: 175 }}>
                <SelectDropdown
                  size="small"
                  value={specFilter}
                  onChange={e => {
                    setSpecFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  options={specList.map(spec => ({ value: spec, label: spec }))}
                />
              </div>

              <div style={{ width: 165 }}>
                <SelectDropdown
                  size="small"
                  value={statusFilter}
                  onChange={e => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  options={[
                    { value: 'All Status', label: 'All Status' },
                    { value: 'Active', label: 'Active (Available)' },
                    { value: 'Inactive', label: 'Inactive (Unavailable)' }
                  ]}
                />
              </div>

              <button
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

          {/* Doctors Data Table */}
          <div className="card">
            <div className="table-wrapper" style={{ overflowX: 'visible' }}>
              <table className="data-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>DOCTOR NAME</th>
                    <th>DEPARTMENT</th>
                    <th>SPECIALIZATION</th>
                    <th>AVAILABILITY</th>
                    <th>STATUS</th>
                    <th style={{ textAlign: 'right', paddingRight: 24 }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedDoctors.length > 0 ? (
                    paginatedDoctors.map(doc => (
                      <tr key={doc.id} style={{ position: 'relative' }}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{
                              width: 40, height: 40, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13.5,
                              border: '1.5px solid #BFDBFE', flexShrink: 0
                            }}>
                              {doc.initials}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{doc.name}</div>
                              <div style={{ fontSize: 11.5, color: '#64748B' }}>{doc.qualification}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="badge badge--primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', fontSize: 12 }}>
                            <Building2 size={12} /> {doc.department}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: 13, color: '#334155', fontWeight: 500 }}>{doc.specialty}</span>
                        </td>
                        <td>
                          <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0F172A' }}>{doc.workingDays || 'Mon - Sat'}</div>
                          <div style={{ fontSize: 11, color: '#64748B' }}>{doc.workingHours || '10:00 AM - 04:00 PM'}</div>
                        </td>
                        <td>
                          <span className={`badge badge--${doc.status === 'Active' ? 'success' : 'danger'}`} style={{ padding: '4px 10px', fontSize: 12 }}>
                            ● {doc.status === 'Active' ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', paddingRight: 24 }}>
                          <div style={{ display: 'inline-flex', gap: 8, position: 'relative' }}>
                            {/* Horizontal Three Dots (Plain / Borderless Circle Hover) */}
                            <button
                              className="plain-action-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuDoctorId(openMenuDoctorId === doc.id ? null : doc.id);
                              }}
                              style={{
                                border: 'none',
                                background: openMenuDoctorId === doc.id ? '#EFF6FF' : 'transparent',
                                color: openMenuDoctorId === doc.id ? '#1468EA' : '#64748B',
                                width: 32,
                                height: 32,
                                borderRadius: '50%',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 150ms ease'
                              }}
                              onMouseEnter={e => {
                                if (openMenuDoctorId !== doc.id) {
                                  e.currentTarget.style.background = '#F1F5F9';
                                  e.currentTarget.style.color = '#0F172A';
                                }
                              }}
                              onMouseLeave={e => {
                                if (openMenuDoctorId !== doc.id) {
                                  e.currentTarget.style.background = 'transparent';
                                  e.currentTarget.style.color = '#64748B';
                                }
                              }}
                              title="More Options"
                              aria-label="More Options"
                            >
                              <MoreHorizontal size={18} />
                            </button>

                            {/* 3-Dots Dropdown Popover */}
                            {openMenuDoctorId === doc.id && (
                              <div
                                ref={menuRef}
                                style={{
                                  position: 'absolute',
                                  right: 0,
                                  top: '110%',
                                  width: 210,
                                  background: '#FFFFFF',
                                  border: '1px solid #E2E8F0',
                                  borderRadius: 10,
                                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.08)',
                                  zIndex: 100,
                                  padding: '6px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 2,
                                  textAlign: 'left'
                                }}
                              >
                                <button
                                  className="menu-item-hover"
                                  onClick={() => {
                                    setOpenMenuDoctorId(null);
                                    setSelectedDoctorForView(doc);
                                  }}
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    padding: '8px 12px',
                                    borderRadius: 6,
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                    color: '#334155',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    width: '100%',
                                    textAlign: 'left'
                                  }}
                                >
                                  <Eye size={14} color="#1468EA" />
                                  <span>View Profile</span>
                                </button>

                                <button
                                  className="menu-item-hover"
                                  onClick={() => {
                                    setOpenMenuDoctorId(null);
                                    navigate(`/doctors/${doc.id}/schedule`);
                                  }}
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    padding: '8px 12px',
                                    borderRadius: 6,
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                    color: '#334155',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    width: '100%',
                                    textAlign: 'left'
                                  }}
                                >
                                  <Calendar size={14} color="#1468EA" />
                                  <span>Weekly Schedule</span>
                                </button>

                                <button
                                  className="menu-item-hover"
                                  onClick={() => handleOpenEdit(doc)}
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    padding: '8px 12px',
                                    borderRadius: 6,
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                    color: '#334155',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    width: '100%',
                                    textAlign: 'left'
                                  }}
                                >
                                  <Edit size={14} color="#64748B" />
                                  <span>Edit Details</span>
                                </button>

                                <button
                                  className="menu-item-hover"
                                  onClick={() => handleToggleStatus(doc)}
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    padding: '8px 12px',
                                    borderRadius: 6,
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                    color: doc.status === 'Active' ? '#D97706' : '#16A34A',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    width: '100%',
                                    textAlign: 'left'
                                  }}
                                >
                                  {doc.status === 'Active' ? (
                                    <>
                                      <UserX size={14} color="#D97706" />
                                      <span>Set Unavailable</span>
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck size={14} color="#16A34A" />
                                      <span>Set Available</span>
                                    </>
                                  )}
                                </button>

                                <div style={{ height: 1, background: '#E2E8F0', margin: '4px 0' }} />

                                <button
                                  className="menu-item-danger"
                                  onClick={() => {
                                    setOpenMenuDoctorId(null);
                                    setDoctorToDelete(doc);
                                  }}
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    padding: '8px 12px',
                                    borderRadius: 6,
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                    color: '#EF4444',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    width: '100%',
                                    textAlign: 'left'
                                  }}
                                >
                                  <Trash2 size={14} color="#EF4444" />
                                  <span>Delete Doctor</span>
                                </button>
                              </div>
                            )}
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
                            No Doctors Found
                          </div>
                          <div style={{ fontSize: 12.5, color: '#94A3B8', marginTop: 4, fontWeight: 500 }}>
                            Try adjusting your filters or search keywords
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer Pagination */}
            <div style={{
              padding: '14px 20px',
              borderTop: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12.5,
              color: '#64748B'
            }}>
              <div>
                Showing {filteredDoctors.length === 0 ? 0 : startIndex + 1} to {endIndex} of {filteredDoctors.length} doctors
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
                  // Sliding window: strictly maximum 3 visible pages (e.g. 1, 2, 3)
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

      {/* MODE 2: ADD / EDIT DOCTOR (Fills screen cleanly without extra void below) */}
      {mode === 'create' && (
        <div className="doctors-animated" style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1, minHeight: 0, height: '100%' }}>
          {/* Header Bar (Clean, without box, with smooth '<' chevron directly before title) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  onClick={() => setMode('directory')}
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
                <h1 style={{ fontSize: 21, fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  {editingDocId ? 'Edit Doctor Profile' : 'Add Doctor'}
                </h1>
              </div>
              <p style={{ fontSize: 12.5, color: '#64748B', margin: '3px 0 0 30px' }}>
                {editingDocId ? 'Update doctor credentials, department and clinical info' : 'Fill in the details to add a new doctor to the hospital'}
              </p>
            </div>
          </div>

          {/* Two Column Form Layout (Expands to Cover Screen Cleanly) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.42fr 1fr', gap: 18, flex: 1, minHeight: 0 }}>
            {/* Left Column: Form Card */}
            <div
              className="card"
              style={{
                padding: '24px 28px 24px 28px',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                minHeight: 0,
                boxSizing: 'border-box'
              }}
            >
              {/* Scrollable form sections with generous internal spacing */}
              <div
                className="doctor-list-scroll"
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 15,
                  paddingRight: 6
                }}
              >
                {/* Section 1: Personal Information */}
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1468EA', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <User size={15} /> Personal Information
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 14px' }}>
                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Full Name</label>
                      <input
                        type="text"
                        className="form-input"
                        style={{ fontSize: 13, padding: '8px 12px', height: 38 }}
                        placeholder="e.g. Dr. Arjun Patel"
                        value={doctorForm.fullName}
                        onChange={e => setDoctorForm({ ...doctorForm, fullName: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Email Address</label>
                      <input
                        type="email"
                        className="form-input"
                        style={{ fontSize: 13, padding: '8px 12px', height: 38 }}
                        placeholder="doctor@securclinic.com"
                        value={doctorForm.email}
                        onChange={e => setDoctorForm({ ...doctorForm, email: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Phone Number</label>
                      <input
                        type="text"
                        className="form-input"
                        style={{ fontSize: 13, padding: '8px 12px', height: 38 }}
                        placeholder="+91 98765 43210"
                        value={doctorForm.phone}
                        onChange={e => setDoctorForm({ ...doctorForm, phone: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Gender</label>
                      <SelectDropdown
                        size="small"
                        value={doctorForm.gender}
                        onChange={e => setDoctorForm({ ...doctorForm, gender: e.target.value })}
                        options={[
                          { value: 'Male', label: 'Male' },
                          { value: 'Female', label: 'Female' },
                          { value: 'Other', label: 'Other' }
                        ]}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Professional Details */}
                <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: 14 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1468EA', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Award size={15} /> Professional Details
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px 12px' }}>
                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Qualification</label>
                      <input
                        type="text"
                        className="form-input"
                        style={{ fontSize: 13, padding: '8px 12px', height: 38 }}
                        placeholder="e.g. MBBS, MD"
                        value={doctorForm.qualification}
                        onChange={e => setDoctorForm({ ...doctorForm, qualification: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Department</label>
                      <SelectDropdown
                        size="small"
                        value={doctorForm.department}
                        onChange={e => setDoctorForm({ ...doctorForm, department: e.target.value })}
                        options={deptList.filter(d => d !== 'All Departments').map(dept => ({ value: dept, label: dept }))}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Specialization</label>
                      <input
                        type="text"
                        className="form-input"
                        style={{ fontSize: 13, padding: '8px 12px', height: 38 }}
                        placeholder="e.g. Cardiology"
                        value={doctorForm.specialization}
                        onChange={e => setDoctorForm({ ...doctorForm, specialization: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Experience (Years)</label>
                      <input
                        type="number"
                        className="form-input"
                        style={{ fontSize: 13, padding: '8px 12px', height: 38 }}
                        placeholder="e.g. 8"
                        value={doctorForm.experience}
                        onChange={e => setDoctorForm({ ...doctorForm, experience: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Consult Fee (₹)</label>
                      <input
                        type="number"
                        className="form-input"
                        style={{ fontSize: 13, padding: '8px 12px', height: 38 }}
                        placeholder="e.g. 800"
                        value={doctorForm.consultationFee}
                        onChange={e => setDoctorForm({ ...doctorForm, consultationFee: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Status</label>
                      <SelectDropdown
                        size="small"
                        value={doctorForm.status}
                        onChange={e => setDoctorForm({ ...doctorForm, status: e.target.value })}
                        options={[
                          { value: 'Active', label: 'Active (Available)' },
                          { value: 'Inactive', label: 'Inactive (Unavailable)' }
                        ]}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Rating (0 - 5)</label>
                      <input
                        className="form-input"
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        style={{ height: 36, fontSize: 12.5 }}
                        placeholder="e.g. 4.8"
                        value={doctorForm.rating}
                        onChange={e => setDoctorForm({ ...doctorForm, rating: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>Total Patients</label>
                      <input
                        className="form-input"
                        type="number"
                        min="0"
                        step="1"
                        style={{ height: 36, fontSize: 12.5 }}
                        placeholder="e.g. 120"
                        value={doctorForm.patients}
                        onChange={e => setDoctorForm({ ...doctorForm, patients: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Additional Information */}
                <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: 14 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1468EA', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FileText size={15} /> Additional Information
                  </div>

                  <div>
                    <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>About Doctor / Title</label>
                    <textarea
                      className="form-textarea"
                      style={{ fontSize: 12.5, padding: '8px 12px', height: 58, minHeight: 58, resize: 'none' }}
                      rows={2}
                      placeholder="Enter short clinical background, title or specialization notes..."
                      value={doctorForm.about}
                      onChange={e => setDoctorForm({ ...doctorForm, about: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Form Bottom Action Row - Generous Breathing Room & Never Cut Off */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  paddingTop: 18,
                  marginTop: 14,
                  borderTop: '1px solid #F1F5F9',
                  flexShrink: 0
                }}
              >
                <button
                  className="btn btn--primary"
                  onClick={handleSaveDoctor}
                  style={{
                    flex: 1,
                    height: 44,
                    padding: '0 20px',
                    fontSize: 13.5,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    borderRadius: 8,
                    boxShadow: '0 2px 8px rgba(20, 104, 234, 0.22)'
                  }}
                >
                  <Save size={16} /> {editingDocId ? 'Update Doctor Profile' : 'Save Doctor Profile'}
                </button>
                <button
                  onClick={() => setMode('directory')}
                  style={{
                    height: 44,
                    padding: '0 24px',
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    color: '#475569',
                    borderRadius: 8,
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 120ms ease'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>

            {/* Right Column: Existing Doctors Preview Card */}
            <div
              className="card"
              style={{
                padding: '24px 24px 24px 24px',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                minHeight: 0,
                boxSizing: 'border-box'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexShrink: 0 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>
                    Existing Doctors ({doctors.length})
                  </div>
                  <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>Click any doctor to edit details</div>
                </div>
                <span className="badge badge--primary" style={{ fontSize: 11.5, padding: '4px 10px' }}>
                  {activeDoctorsCount} Active
                </span>
              </div>

              {/* Scrollable Container with Soft Blue Fade Gradient Vignettes at Top & Bottom */}
              <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* Top Soft Blue Fade Vignette (Removes harsh cut line) */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 6,
                    height: 24,
                    background: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.98) 0%, rgba(239, 246, 255, 0.8) 45%, rgba(255, 255, 255, 0) 100%)',
                    pointerEvents: 'none',
                    zIndex: 5
                  }}
                />

                {/* The Doctor List with Slim Scrollbar & Smooth Transitions */}
                <div
                  className="doctor-list-scroll"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 9,
                    overflowY: 'auto',
                    flex: 1,
                    minHeight: 0,
                    paddingTop: 6,
                    paddingBottom: 26,
                    paddingRight: 6
                  }}
                >
                  {doctors.map(doc => (
                    <div
                      key={doc.id}
                      className="doctor-preview-item"
                      onClick={() => handleOpenEdit(doc)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        background: editingDocId === doc.id ? '#EFF6FF' : '#F8FAFC',
                        border: editingDocId === doc.id ? '1.5px solid #1468EA' : '1px solid #E2E8F0',
                        borderRadius: 8,
                        cursor: 'pointer'
                      }}
                      title="Click to edit"
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12,
                          flexShrink: 0, border: '1px solid #BFDBFE'
                        }}>
                          {doc.initials}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {doc.name}
                          </div>
                          <div style={{ fontSize: 11, color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {doc.qualification || 'MBBS, MD'} • {doc.department}
                          </div>
                        </div>
                      </div>
                      <span className={`badge badge--${doc.status === 'Active' ? 'success' : 'danger'}`} style={{ fontSize: 10.5, padding: '2px 8px', flexShrink: 0 }}>
                        {doc.status === 'Active' ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Bottom Soft Blue Fade Vignette (Removes harsh cut line) */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 6,
                    height: 34,
                    background: 'linear-gradient(to top, rgba(255, 255, 255, 0.98) 0%, rgba(239, 246, 255, 0.88) 50%, rgba(255, 255, 255, 0) 100%)',
                    pointerEvents: 'none',
                    zIndex: 5
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DOCTOR DETAILS QUICK SIDE PANEL (Eye Button Action - Clean Right-Side Drawer, Portal Mounted, Zero Background Blur, Fixed Screen Fit & Pinned Footer) */}
      {selectedDoctorForView && createPortal(
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(15, 23, 42, 0.18)',
            backdropFilter: 'none',
            WebkitBackdropFilter: 'none',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'stretch',
            justifyContent: 'flex-end',
            overflow: 'hidden'
          }}
          onClick={() => setSelectedDoctorForView(null)}
        >
          <div
            style={{
              width: 480,
              maxWidth: '100vw',
              height: '100vh',
              maxHeight: '100vh',
              background: '#FFFFFF',
              boxShadow: '-14px 0 40px rgba(15, 23, 42, 0.16)',
              borderLeft: '1.5px solid #E2E8F0',
              borderTopLeftRadius: 24,
              borderBottomLeftRadius: 24,
              borderTopRightRadius: 0,
              borderBottomRightRadius: 0,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxSizing: 'border-box',
              animation: 'slideInRight 200ms cubic-bezier(0.16, 1, 0.3, 1) forwards'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header: Dark Glittery Blue Banner with Hospital Building Art */}
            <div style={{
              background: 'radial-gradient(ellipse at 30% 50%, #0D2A6B 0%, #071642 45%, #030D2A 100%)',
              borderBottom: '1px solid #1E3A8A',
              color: '#FFFFFF',
              padding: '13px 18px',
              position: 'relative',
              flexShrink: 0,
              overflow: 'hidden'
            }}>
              {/* Medical 2D Anatomical Organ Art, Hospital Clinic Skyline & Animated Vital ECG Line */}
              <MedicalBannerArt
                department={selectedDoctorForView.department || selectedDoctorForView.specialty}
                type="doctor"
                doctorName={selectedDoctorForView.name}
              />

              {/* Close Button */}
              <button
                onClick={() => setSelectedDoctorForView(null)}
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 14,
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.22)',
                  color: '#BFDBFE',
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
                  transition: 'all 150ms ease',
                  zIndex: 3
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.22)';
                  e.currentTarget.style.color = '#FFFFFF';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)';
                  e.currentTarget.style.transform = 'scale(1.06)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
                  e.currentTarget.style.color = '#BFDBFE';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.22)';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
                title="Close (Esc)"
                aria-label="Close"
              >
                <X size={14} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative', zIndex: 2 }}>
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.15)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                  fontWeight: 800,
                  boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
                  flexShrink: 0,
                  border: '2px solid rgba(255,255,255,0.3)'
                }}>
                  {selectedDoctorForView.initials}
                </div>
                <div style={{ minWidth: 0, flex: 1, paddingRight: 28 }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {selectedDoctorForView.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#93C5FD', marginTop: 1, fontWeight: 500 }}>
                    {selectedDoctorForView.qualification || 'MBBS, MD'} • {selectedDoctorForView.department}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 5, flexWrap: 'wrap' }}>
                    <span style={{
                      background: 'rgba(255,255,255,0.14)',
                      padding: '2.5px 9px',
                      borderRadius: 20,
                      fontSize: 10.5,
                      fontWeight: 600,
                      color: '#BFDBFE',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      border: '1px solid rgba(255,255,255,0.2)',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.15)'
                    }}>
                      <Building2 size={11} color="#93C5FD" /> {selectedDoctorForView.department}
                    </span>
                    <span style={{
                      background: selectedDoctorForView.status === 'Active' ? '#22C55E' : '#EF4444',
                      padding: '2.5px 9px',
                      borderRadius: 20,
                      fontSize: 10.5,
                      fontWeight: 700,
                      color: '#FFF',
                      boxShadow: selectedDoctorForView.status === 'Active' ? '0 2px 6px rgba(34, 197, 94, 0.25)' : 'none'
                    }}>
                      ● {selectedDoctorForView.status === 'Active' ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Metrics Banner (Individual Full Curve Metric Cards) */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 6,
              background: '#F8FAFC',
              borderBottom: '1px solid #E2E8F0',
              padding: '8px 12px',
              flexShrink: 0
            }}>
              <div style={{ background: '#FFFFFF', borderRadius: 12, border: '1px solid #E2E8F0', padding: '6px 4px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                <div style={{ fontSize: 8.5, color: '#64748B', fontWeight: 700, letterSpacing: '0.4px' }}>EXPERIENCE</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#0F172A', marginTop: 1 }}>
                  {(() => {
                    const exp = selectedDoctorForView.experience ? String(selectedDoctorForView.experience) : '12+ Years';
                    return exp.toLowerCase().includes('year') ? exp : `${exp} Years`;
                  })()}
                </div>
              </div>
              <div style={{ background: '#FFFFFF', borderRadius: 12, border: '1px solid #E2E8F0', padding: '6px 4px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                <div style={{ fontSize: 8.5, color: '#64748B', fontWeight: 700, letterSpacing: '0.4px' }}>RATING</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#0F172A', marginTop: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
                  <Star size={11} fill="#F59E0B" color="#F59E0B" /> {selectedDoctorForView.rating ?? '—'}
                </div>
              </div>
              <div style={{ background: '#FFFFFF', borderRadius: 12, border: '1px solid #E2E8F0', padding: '6px 4px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                <div style={{ fontSize: 8.5, color: '#64748B', fontWeight: 700, letterSpacing: '0.4px' }}>PATIENTS</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#0F172A', marginTop: 1 }}>
                  {selectedDoctorForView.patients ?? 0}
                </div>
              </div>
              <div style={{ background: '#FFFFFF', borderRadius: 12, border: '1px solid #E2E8F0', padding: '6px 4px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                <div style={{ fontSize: 8.5, color: '#64748B', fontWeight: 700, letterSpacing: '0.4px' }}>CONSULT FEE</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#1468EA', marginTop: 1 }}>
                  ₹{selectedDoctorForView.consultationFee || '800'}
                </div>
              </div>
            </div>

            {/* Details Body (fits comfortably on screen without scrolling) */}
            <div style={{
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              overflowY: 'auto',
              flex: 1,
              minHeight: 0,
              scrollbarWidth: 'thin'
            }}>
              {/* Contact Information (Full Curve Boxes) */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', marginBottom: 5 }}>
                  Contact Details
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 11px', background: '#F8FAFC', borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                    <div style={{ width: 28, height: 28, borderRadius: 10, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Phone size={13} color="#1468EA" />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 9, color: '#64748B', fontWeight: 600 }}>Phone</div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {selectedDoctorForView.phone || '+91 98001 12345'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 11px', background: '#F8FAFC', borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                    <div style={{ width: 28, height: 28, borderRadius: 10, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Mail size={13} color="#1468EA" />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 9, color: '#64748B', fontWeight: 600 }}>Email</div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={selectedDoctorForView.email || 'arjun.patel@securclinic.com'}>
                        {selectedDoctorForView.email || 'arjun.patel@securclinic.com'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Working Hours & Availability Card (Full Curve Box) */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', marginBottom: 5 }}>
                  Schedule & OPD Timings
                </div>
                <div style={{ padding: '9px 12px', background: '#EFF6FF', borderRadius: 16, border: '1px solid #BFDBFE', boxShadow: '0 1px 4px rgba(20, 104, 234, 0.05)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div style={{ width: 30, height: 30, borderRadius: 10, background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Clock size={15} color="#1E3A8A" />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: '#1E3A8A' }}>
                          {selectedDoctorForView.workingDays || 'Mon - Sat'}
                        </div>
                        <div style={{ fontSize: 10, color: '#475569', marginTop: 1 }}>
                          Shift Hours: {selectedDoctorForView.workingHours || '10:00 AM - 04:00 PM'} (Avg. 20 min slot)
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#1E3A8A', background: '#DBEAFE', padding: '3px 9px', borderRadius: 20 }}>
                      Regular OPD
                    </span>
                  </div>
                </div>
              </div>

              {/* Clinical Description (Full Curve Box) */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', marginBottom: 5 }}>
                  About & Specialization
                </div>
                <div style={{
                  padding: '9px 12px',
                  background: '#F8FAFC',
                  borderRadius: 14,
                  border: '1px solid #E2E8F0',
                  fontSize: 11.5,
                  color: '#334155',
                  lineHeight: 1.4,
                  fontWeight: 500,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                }}>
                  {selectedDoctorForView.specialization || selectedDoctorForView.specialty || selectedDoctorForView.title || 'Interventional Cardiologist'}
                </div>
              </div>

              {/* Department & Clinic Highlights (Full Curve Boxes) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div style={{ padding: '9px 12px', background: '#F8FAFC', borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: 9, color: '#64748B', fontWeight: 600 }}>OPD Room</div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                    Room 204 • Wing B
                  </div>
                </div>
                <div style={{ padding: '9px 12px', background: '#F8FAFC', borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: 9, color: '#64748B', fontWeight: 600 }}>Consultation Mode</div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1468EA', marginTop: 2 }}>
                    In-Person & Teleconsult
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions (Full Curve Pill Buttons) */}
            <div style={{
              padding: '11px 18px',
              borderTop: '1px solid #E2E8F0',
              background: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              flexShrink: 0,
              marginTop: 'auto',
              zIndex: 10
            }}>
              <button
                onClick={() => handleToggleStatus(selectedDoctorForView)}
                style={{
                  border: '1.5px solid #CBD5E1',
                  background: '#FFF',
                  color: selectedDoctorForView.status === 'Active' ? '#D97706' : '#16A34A',
                  padding: '7px 15px',
                  borderRadius: 20,
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  transition: 'all 150ms ease'
                }}
              >
                {selectedDoctorForView.status === 'Active' ? <UserX size={13} /> : <UserCheck size={13} />}
                <span>{selectedDoctorForView.status === 'Active' ? 'Set Unavailable' : 'Set Available'}</span>
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  onClick={() => handleOpenEdit(selectedDoctorForView)}
                  style={{
                    border: '1.5px solid #CBD5E1',
                    background: '#FFF',
                    color: '#334155',
                    padding: '7px 16px',
                    borderRadius: 20,
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    transition: 'all 150ms ease'
                  }}
                >
                  <Edit size={13} /> <span>Edit</span>
                </button>

                <button
                  onClick={() => {
                    const id = selectedDoctorForView.id;
                    setSelectedDoctorForView(null);
                    navigate(`/doctors/${id}/schedule`);
                  }}
                  style={{
                    background: '#1468EA',
                    border: 'none',
                    color: '#FFFFFF',
                    padding: '7px 16px',
                    borderRadius: 20,
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    boxShadow: '0 2px 8px rgba(20, 104, 234, 0.25)',
                    transition: 'all 150ms ease'
                  }}
                >
                  <Calendar size={13} /> <span>Weekly Schedule</span>
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {doctorToDelete && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.35)',
            backdropFilter: 'none',
            WebkitBackdropFilter: 'none',
            zIndex: 1050,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20
          }}
          onClick={() => setDoctorToDelete(null)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 420,
              padding: 24,
              animation: 'fadeIn 180ms ease-out forwards',
              textAlign: 'center'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: '#FEF2F2',
              color: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <AlertCircle size={26} />
            </div>

            <div style={{ fontSize: 17, fontWeight: 700, color: '#0F172A', marginBottom: 6 }}>
              Delete Doctor Profile?
            </div>
            <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5, marginBottom: 20 }}>
              Are you sure you want to remove <strong>{doctorToDelete.name}</strong> from the portal? This action cannot be undone.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <button
                onClick={() => setDoctorToDelete(null)}
                style={{
                  border: '1px solid #E2E8F0',
                  background: '#FFF',
                  color: '#475569',
                  padding: '9px 18px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>

              <button
                onClick={() => handleDeleteDoctor(doctorToDelete)}
                style={{
                  border: 'none',
                  background: '#EF4444',
                  color: '#FFF',
                  padding: '9px 18px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6
                }}
              >
                <Trash2 size={15} /> Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
