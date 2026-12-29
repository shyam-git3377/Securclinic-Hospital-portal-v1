import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Eye, Edit, MoreHorizontal, Building2, Users, AlertCircle,
  ChevronLeft, Check, RotateCcw, Heart, Stethoscope, ChevronRight,
  Trash2, UserX, CheckCircle2, X, ShieldCheck, ArrowRight, Award, Clock, Save
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import SelectDropdown from '../../components/ui/SelectDropdown';
import MedicalBannerArt from '../../components/ui/MedicalBannerArt';

export default function Departments() {
  const navigate = useNavigate();
  const { departments, doctors, addDepartment, updateDepartment, deleteDepartment } = usePortal();

  // Mode: 'directory' | 'create' | 'edit'
  const [mode, setMode] = useState('directory');
  const [editingDept, setEditingDept] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');

  // Active 3-dots dropdown menu
  const [openMenuDeptId, setOpenMenuDeptId] = useState(null);
  const menuRef = useRef(null);

  // Selected Department for Quick View Drawer
  const [selectedDeptForView, setSelectedDeptForView] = useState(null);

  // Department to Delete (Confirm Modal)
  const [deptToDelete, setDeptToDelete] = useState(null);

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
        setOpenMenuDeptId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close modals on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedDeptForView(null);
        setDeptToDelete(null);
        setOpenMenuDeptId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Lock background scroll when department quick view drawer is open so page sticks firmly in place
  useEffect(() => {
    if (selectedDeptForView) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [selectedDeptForView]);

  // Add / Edit Form State
  const [deptForm, setDeptForm] = useState({
    name: '',
    code: '',
    description: '',
    head: '',
    type: 'Clinical',
    status: 'Active',
    displayOrder: 1,
    doctorsCount: 8
  });

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All Status');
  };

  const handleSaveDepartment = () => {
    if (mode === 'create') {
      const created = addDepartment({
        name: deptForm.name || 'Cardiology',
        code: deptForm.code || 'DEPT001',
        description: deptForm.description || 'Department Description will appear here',
        head: deptForm.head || 'Dr. Arjun Patel',
        status: deptForm.status,
        type: deptForm.type || 'Clinical',
        doctors: deptForm.doctorsCount || 8
      });
      showToast(`Department "${created.name}" created successfully.`);
    } else if (mode === 'edit' && editingDept) {
      const currentEffective = getEffectiveDeptStatus(editingDept);
      updateDepartment(editingDept.id, {
        name: deptForm.name,
        code: deptForm.code,
        description: deptForm.description,
        head: deptForm.head,
        status: deptForm.status,
        manualStatusOverride: deptForm.status !== currentEffective ? true : Boolean(editingDept.manualStatusOverride),
        type: deptForm.type,
        order: deptForm.displayOrder,
        doctors: deptForm.doctorsCount
      });
      showToast(`Department "${deptForm.name}" updated successfully.`);
    }
    setMode('directory');
  };

  const openEditMode = (dept) => {
    setEditingDept(dept);
    setDeptForm({
      name: dept.name,
      code: dept.code || 'CARD',
      description: dept.description,
      head: dept.head || 'Dr. Arjun Patel',
      type: dept.type || 'Clinical',
      status: getEffectiveDeptStatus(dept),
      displayOrder: dept.order || 1,
      doctorsCount: dept.doctors || 8
    });
    setMode('edit');
  };

  const handleSwitchToCreate = () => {
    setEditingDept(null);
    setDeptForm({
      name: '',
      code: '',
      description: '',
      head: '',
      type: 'Clinical',
      status: 'Active',
      displayOrder: departments.length + 1,
      doctorsCount: 8
    });
    setMode('create');
  };

  const getDeptInitials = (dept) => {
    if (!dept || !dept.name) return 'DP';
    const parts = dept.name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return dept.name.substring(0, 2).toUpperCase();
  };

  // Find doctors belonging to any department
  const getDoctorsForDept = (dept) => {
    if (!dept || !dept.name) return [];
    return doctors.filter(doc => doc.department && doc.department.toLowerCase() === dept.name.toLowerCase());
  };

  // Derive department availability from assigned doctors unless manually overridden
  const getEffectiveDeptStatus = (dept) => {
    if (!dept) return 'Active';
    if (dept.manualStatusOverride) return dept.status || 'Active';
    const assigned = getDoctorsForDept(dept);
    if (assigned.length > 0) {
      return assigned.some(doc => doc.status === 'Active') ? 'Active' : 'Unavailable';
    }
    return dept.status || 'Active';
  };

  const handleToggleStatus = (dept) => {
    const currentStatus = getEffectiveDeptStatus(dept);
    const newStatus = currentStatus === 'Active' ? 'Unavailable' : 'Active';
    updateDepartment(dept.id, { status: newStatus, manualStatusOverride: true });
    if (selectedDeptForView?.id === dept.id) {
      setSelectedDeptForView(prev => (prev ? { ...prev, status: newStatus, manualStatusOverride: true } : prev));
    }
    setOpenMenuDeptId(null);
    showToast(`Department "${dept.name}" marked as ${newStatus}.`);
  };

  const handleDeleteDepartment = (dept) => {
    deleteDepartment(dept.id);
    setDeptToDelete(null);
    setOpenMenuDeptId(null);
    if (selectedDeptForView?.id === dept.id) {
      setSelectedDeptForView(null);
    }
    showToast(`Department "${dept.name}" was deleted successfully.`);
  };

  const filteredDepts = departments.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.description && d.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const effectiveStatus = getEffectiveDeptStatus(d);
    const matchStatus = statusFilter === 'All Status' || effectiveStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  // Dynamic counts for top cards
  const totalDepartmentsCount = departments.length;
  const activeDepartmentsCount = departments.filter(d => getEffectiveDeptStatus(d) === 'Active').length;
  const unavailableDepartmentsCount = departments.filter(d => getEffectiveDeptStatus(d) !== 'Active').length;
  const totalDoctorsCount = doctors.length;

  // Find doctors belonging to the selected department
  const deptDoctors = selectedDeptForView
    ? getDoctorsForDept(selectedDeptForView)
    : [];
  const selectedDeptStatus = selectedDeptForView ? getEffectiveDeptStatus(selectedDeptForView) : 'Active';

  return (
    <div
      className="page-content"
      style={(mode === 'create' || mode === 'edit') ? {
        padding: '12px 28px 18px 28px',
        height: '100vh',
        maxHeight: '100vh',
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
      {/* Keyframe & Hover Styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0.7; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideInDown {
          from { opacity: 0; transform: translate(-50%, -20px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .depts-animated {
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
        .menu-item-hover:hover {
          background-color: #F8FAFC !important;
          color: #1468EA !important;
        }
        .menu-item-danger:hover {
          background-color: #FEF2F2 !important;
          color: #EF4444 !important;
        }
        .dept-list-scroll {
          scrollbar-width: thin;
          scrollbar-color: #CBD5E1 transparent;
          scroll-behavior: smooth;
        }
        .dept-list-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .dept-list-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .dept-list-scroll::-webkit-scrollbar-thumb {
          background: #CBD5E1;
          border-radius: 10px;
        }
        .dept-list-scroll::-webkit-scrollbar-thumb:hover {
          background: #1468EA;
        }
        .dept-preview-item {
          transition: all 180ms cubic-bezier(0.16, 1, 0.3, 1);
        }
        .dept-preview-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(20, 104, 234, 0.08);
          border-color: #BFDBFE !important;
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

      {/* MODE 1: DEPARTMENTS DIRECTORY */}
      {mode === 'directory' && (
        <div className="depts-animated" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Header Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0F172A', margin: 0 }}>Departments</h1>
              <p style={{ fontSize: 13, color: '#64748B', marginTop: 4 }}>
                Manage and view all departments in the hospital
              </p>
            </div>

            <button
              className="btn btn--primary"
              onClick={() => {
                setDeptForm({
                  name: '', code: '', description: '', head: '',
                  type: 'Clinical', status: 'Active', displayOrder: 1, doctorsCount: 8
                });
                setMode('create');
              }}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Plus size={16} /> Add Department
            </button>
          </div>

          {/* Top 4 Dynamic Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            <div className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Total Departments</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>{totalDepartmentsCount}</div>
              </div>
            </div>

            <div className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Active Departments</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>{activeDepartmentsCount}</div>
              </div>
            </div>

            <div className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AlertCircle size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Unavailable</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>{unavailableDepartmentsCount}</div>
              </div>
            </div>

            <div className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Total Doctors</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>{totalDoctorsCount}</div>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr auto', gap: 12, alignItems: 'center' }}>
              <div className="header-search" style={{ width: '100%', maxWidth: '100%' }}>
                <Search size={14} className="header-search__icon" />
                <input
                  type="text"
                  className="header-search__input"
                  placeholder="Search department..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>

              <div style={{ width: 160 }}>
                <SelectDropdown
                  size="small"
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  options={[
                    { value: 'All Status', label: 'All Status' },
                    { value: 'Active', label: 'Active' },
                    { value: 'Unavailable', label: 'Unavailable' },
                    { value: 'Inactive', label: 'Inactive' }
                  ]}
                />
              </div>

              <button
                onClick={handleResetFilters}
                style={{ border: '1px solid #E2E8F0', background: '#fff', padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>

          {/* Departments Table */}
          <div className="card">
            <div className="table-wrapper" style={{ overflowX: 'visible' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>DEPARTMENT NAME</th>
                    <th>DESCRIPTION</th>
                    <th>TOTAL DOCTORS</th>
                    <th>STATUS</th>
                    <th style={{ textAlign: 'right' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDepts.length > 0 ? (
                    filteredDepts.map(dept => (
                      <tr key={dept.id} style={{ position: 'relative' }}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 36, height: 36, borderRadius: 8, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Building2 size={18} />
                            </div>
                            <span style={{ fontWeight: 700, color: '#0F172A', fontSize: 14 }}>{dept.name}</span>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontSize: 13, color: '#64748B' }}>{dept.description}</span>
                        </td>
                        <td>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate('/doctors', { state: { selectedDepartment: dept.name } });
                            }}
                            style={{
                              border: '1px solid #BFDBFE',
                              background: '#EFF6FF',
                              color: '#1468EA',
                              padding: '3px 12px',
                              borderRadius: 9999,
                              fontSize: 13,
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              transition: 'all 150ms ease'
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.background = '#DBEAFE';
                              e.currentTarget.style.transform = 'translateY(-1px)';
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.background = '#EFF6FF';
                              e.currentTarget.style.transform = 'translateY(0)';
                            }}
                            title={`View ${dept.name} Doctors in Directory`}
                          >
                            <Users size={12} />
                            <span>{getDoctorsForDept(dept).length || dept.doctors || 0}</span>
                          </button>
                        </td>
                        <td>
                          <span className={`badge badge--${getEffectiveDeptStatus(dept) === 'Active' ? 'success' : 'danger'}`}>
                            ● {getEffectiveDeptStatus(dept)}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', position: 'relative' }}>
                          {/* Clean 3-Dots Action Button & Dropdown Menu (Exact Reference Image 1) */}
                          <div style={{ display: 'inline-block', position: 'relative' }}>
                            <button
                              className="plain-action-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuDeptId(openMenuDeptId === dept.id ? null : dept.id);
                              }}
                              style={{
                                border: 'none',
                                background: openMenuDeptId === dept.id ? '#EFF6FF' : 'transparent',
                                color: openMenuDeptId === dept.id ? '#1468EA' : '#64748B',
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
                                if (openMenuDeptId !== dept.id) {
                                  e.currentTarget.style.background = '#F1F5F9';
                                  e.currentTarget.style.color = '#0F172A';
                                }
                              }}
                              onMouseLeave={e => {
                                if (openMenuDeptId !== dept.id) {
                                  e.currentTarget.style.background = 'transparent';
                                  e.currentTarget.style.color = '#64748B';
                                }
                              }}
                              title="Actions"
                              aria-label="Actions"
                            >
                              <MoreHorizontal size={18} />
                            </button>

                            {/* Dropdown Popover */}
                            {openMenuDeptId === dept.id && (
                              <div
                                ref={menuRef}
                                style={{
                                  position: 'absolute',
                                  right: 0,
                                  top: '110%',
                                  width: 200,
                                  background: '#FFFFFF',
                                  border: '1px solid #E2E8F0',
                                  borderRadius: 10,
                                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.08)',
                                  zIndex: 100,
                                  padding: '6px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 2,
                                  textAlign: 'left',
                                  animation: 'fadeIn 140ms ease-out'
                                }}
                                onClick={e => e.stopPropagation()}
                              >
                                {/* View Department */}
                                <button
                                  className="menu-item-hover"
                                  onClick={() => {
                                    setOpenMenuDeptId(null);
                                    setSelectedDeptForView(dept);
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
                                  <span>View Department</span>
                                </button>

                                {/* Department Doctors */}
                                <button
                                  className="menu-item-hover"
                                  onClick={() => {
                                    const deptName = dept.name;
                                    setOpenMenuDeptId(null);
                                    navigate('/doctors', { state: { selectedDepartment: deptName } });
                                  }}
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    padding: '8px 12px',
                                    borderRadius: 6,
                                    fontSize: 12.5,
                                    fontWeight: 600,
                                    color: '#1468EA',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    width: '100%',
                                    textAlign: 'left'
                                  }}
                                >
                                  <Users size={14} color="#1468EA" />
                                  <span>Department Doctors</span>
                                </button>

                                {/* Edit Details */}
                                <button
                                  className="menu-item-hover"
                                  onClick={() => {
                                    setOpenMenuDeptId(null);
                                    openEditMode(dept);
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
                                  <Edit size={14} color="#64748B" />
                                  <span>Edit Details</span>
                                </button>

                                {/* Toggle Status */}
                                <button
                                  className="menu-item-hover"
                                  onClick={() => handleToggleStatus(dept)}
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    padding: '8px 12px',
                                    borderRadius: 6,
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                    color: getEffectiveDeptStatus(dept) === 'Active' ? '#D97706' : '#16A34A',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    width: '100%',
                                    textAlign: 'left'
                                  }}
                                >
                                  {getEffectiveDeptStatus(dept) === 'Active' ? <UserX size={14} /> : <CheckCircle2 size={14} />}
                                  <span>{getEffectiveDeptStatus(dept) === 'Active' ? 'Set Unavailable' : 'Set Available'}</span>
                                </button>

                                <div style={{ height: 1, background: '#F1F5F9', margin: '3px 0' }} />

                                {/* Delete Department */}
                                <button
                                  className="menu-item-hover menu-item-danger"
                                  onClick={() => {
                                    setOpenMenuDeptId(null);
                                    setDeptToDelete(dept);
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
                                  <span>Delete Department</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '40px 20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                          <div style={{ position: 'relative', width: 140, height: 120, marginBottom: 12 }}>
                            <svg width="140" height="120" viewBox="0 0 160 140" fill="none">
                              <path
                                d="M35 65C20 45 40 18 78 20C116 22 145 48 135 78C125 108 85 118 55 108C25 98 50 85 35 65Z"
                                fill="#F1F5F9"
                                fillOpacity="0.8"
                              />
                              <circle cx="98" cy="20" r="1.5" fill="#CBD5E1" />
                              <circle cx="28" cy="70" r="1.5" fill="#CBD5E1" />
                              <rect x="42" y="32" width="60" height="68" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                              <rect x="52" y="24" width="56" height="72" rx="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
                              <circle cx="102" cy="45" r="17" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.5" />
                              <path d="M114 57L130 73" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
                              <ellipse cx="80" cy="116" rx="35" ry="3" fill="#E2E8F0" />
                            </svg>
                          </div>
                          <div style={{ fontSize: 16, fontWeight: 700, color: '#475569', margin: 0 }}>
                            No Departments Found
                          </div>
                          <div style={{ fontSize: 12.5, color: '#94A3B8', marginTop: 4, fontWeight: 500 }}>
                            Try adjusting your search query or status filter.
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
      )}

      {/* MODE 2 & 3: ADD / EDIT DEPARTMENT WITH EXISTING DEPARTMENTS PREVIEW */}
      {(mode === 'create' || mode === 'edit') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1, minHeight: 0 }}>
          {/* Header Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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
                  title="Back to Departments Directory"
                  aria-label="Back to Departments Directory"
                >
                  <ChevronLeft size={24} strokeWidth={2.6} />
                </button>
                <h1 style={{ fontSize: 21, fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  {mode === 'edit' ? 'Edit Department' : 'Add Department'}
                </h1>
              </div>
              <p style={{ fontSize: 12.5, color: '#64748B', margin: '3px 0 0 32px' }}>
                {mode === 'edit' ? 'Update department details and doctor assignments' : 'Create a new department and configure settings'}
              </p>
            </div>
            <button
              className="btn btn--secondary"
              onClick={() => setMode('directory')}
              style={{ height: 38, padding: '0 18px', fontSize: 13 }}
            >
              Cancel
            </button>
          </div>

          {/* Two Column Layout: Form on Left, Existing Departments List on Right */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.38fr 1fr', gap: 18, flex: 1, minHeight: 0 }}>
            {/* Left Column: Combined Department Form Card */}
            <div
              className="card"
              style={{
                padding: '22px 26px',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                minHeight: 0,
                boxSizing: 'border-box'
              }}
            >
              {/* Scrollable Form Body */}
              <div
                className="dept-list-scroll"
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                  paddingRight: 6
                }}
              >
                {/* Section 1: Department Information */}
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 2 }}>
                    Department Information
                  </div>
                  <div style={{ fontSize: 11.5, color: '#64748B', marginBottom: 12 }}>
                    {mode === 'edit' ? 'Update general details and clinical leadership' : 'Fill in the details to create a new department'}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 14px' }}>
                    <div>
                      <label className="form-label" style={{ fontSize: 12, marginBottom: 4 }}>Department Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        style={{ fontSize: 13, padding: '8px 12px', height: 38 }}
                        placeholder="e.g. Cardiology"
                        value={deptForm.name}
                        onChange={e => setDeptForm({ ...deptForm, name: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 12, marginBottom: 4 }}>Department Code *</label>
                      <input
                        type="text"
                        className="form-input"
                        style={{ fontSize: 13, padding: '8px 12px', height: 38 }}
                        placeholder="e.g. CARD"
                        value={deptForm.code}
                        onChange={e => setDeptForm({ ...deptForm, code: e.target.value })}
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <label className="form-label" style={{ fontSize: 12, marginBottom: 0 }}>Description *</label>
                      <span style={{ fontSize: 11, color: '#64748B' }}>{deptForm.description.length}/200</span>
                    </div>
                    <textarea
                      className="form-textarea"
                      rows={3}
                      style={{ fontSize: 12.5, padding: '8px 12px', height: 62, minHeight: 62, resize: 'none' }}
                      placeholder="Brief description of clinical services and specializations..."
                      value={deptForm.description}
                      onChange={e => setDeptForm({ ...deptForm, description: e.target.value })}
                    />
                  </div>

                  <div style={{ marginTop: 10 }}>
                    <label className="form-label" style={{ fontSize: 12, marginBottom: 4 }}>Department Head (Optional)</label>
                    <SelectDropdown
                      size="small"
                      placeholder="Select Department Head..."
                      value={deptForm.head}
                      onChange={e => setDeptForm({ ...deptForm, head: e.target.value })}
                      options={doctors.map(d => ({ value: d.name, label: `${d.name} (${d.department})` }))}
                    />
                  </div>
                </div>

                {/* Section 2: Department Settings */}
                <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: 14 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 2 }}>
                    Department Settings
                  </div>
                  <div style={{ fontSize: 11.5, color: '#64748B', marginBottom: 12 }}>
                    Configure status, classification, and allocation
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px 14px' }}>
                    <div>
                      <label className="form-label" style={{ fontSize: 12, marginBottom: 4 }}>Status *</label>
                      <SelectDropdown
                        size="small"
                        value={deptForm.status}
                        onChange={e => setDeptForm({ ...deptForm, status: e.target.value })}
                        options={[
                          { value: 'Active', label: 'Active' },
                          { value: 'Unavailable', label: 'Unavailable' },
                          { value: 'Inactive', label: 'Inactive' }
                        ]}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 12, marginBottom: 4 }}>Department Type</label>
                      <SelectDropdown
                        size="small"
                        value={deptForm.type}
                        onChange={e => setDeptForm({ ...deptForm, type: e.target.value })}
                        options={[
                          { value: 'Clinical', label: 'Clinical' },
                          { value: 'Diagnostic', label: 'Diagnostic' },
                          { value: 'Surgical', label: 'Surgical' },
                          { value: 'Supportive', label: 'Supportive' }
                        ]}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 12, marginBottom: 4 }}>Total Doctors Assigned *</label>
                      <input
                        type="number"
                        className="form-input"
                        style={{ fontSize: 13, padding: '8px 12px', height: 38 }}
                        placeholder="8"
                        value={deptForm.doctorsCount}
                        onChange={e => setDeptForm({ ...deptForm, doctorsCount: parseInt(e.target.value, 10) || 0 })}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: 12, marginBottom: 4 }}>Display Order</label>
                      <input
                        type="number"
                        className="form-input"
                        style={{ fontSize: 13, padding: '8px 12px', height: 38 }}
                        placeholder="1"
                        value={deptForm.displayOrder}
                        onChange={e => setDeptForm({ ...deptForm, displayOrder: parseInt(e.target.value, 10) || 1 })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Bottom Action Bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  paddingTop: 16,
                  marginTop: 12,
                  borderTop: '1px solid #F1F5F9',
                  flexShrink: 0
                }}
              >
                <button
                  className="btn btn--primary"
                  onClick={handleSaveDepartment}
                  style={{
                    flex: 1,
                    height: 42,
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
                  <Save size={16} /> {mode === 'edit' ? 'Update Department' : 'Create Department'}
                </button>
                <button
                  onClick={() => setMode('directory')}
                  style={{
                    height: 42,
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

            {/* Right Column: Existing Departments Preview Card (Matches Image 1) */}
            <div
              className="card"
              style={{
                padding: '22px 22px',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                minHeight: 0,
                boxSizing: 'border-box'
              }}
            >
              {/* Header: Title, Subtitle, New button & Active Counter Badge */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexShrink: 0 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>
                    Existing Departments ({departments.length})
                  </div>
                  <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>
                    Click any department to edit details
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {mode === 'edit' && (
                    <button
                      onClick={handleSwitchToCreate}
                      className="btn btn--secondary"
                      style={{
                        fontSize: 11.5,
                        padding: '3px 9px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        height: 28
                      }}
                      title="Create a new department"
                    >
                      <Plus size={13} /> New
                    </button>
                  )}
                  <span className="badge badge--primary" style={{ fontSize: 11.5, padding: '4px 10px', borderRadius: 20 }}>
                    {activeDepartmentsCount} Active
                  </span>
                </div>
              </div>

              {/* Scrollable Container with Soft Blue Fade Gradient Vignettes at Top & Bottom */}
              <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* Top Soft Blue Fade Vignette */}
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

                {/* The Department List with Slim Scrollbar & Smooth Transitions */}
                <div
                  className="dept-list-scroll"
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
                  {departments.map(dept => {
                    const isSelected = mode === 'edit' && editingDept?.id === dept.id;
                    const isActive = getEffectiveDeptStatus(dept) === 'Active';
                    return (
                      <div
                        key={dept.id}
                        className="dept-preview-item"
                        onClick={() => openEditMode(dept)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 14px',
                          background: isSelected ? '#EFF6FF' : '#F8FAFC',
                          border: isSelected ? '1.5px solid #1468EA' : '1px solid #E2E8F0',
                          borderRadius: 8,
                          cursor: 'pointer'
                        }}
                        title="Click to edit department details"
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: '50%',
                              background: isSelected ? '#DBEAFE' : '#EFF6FF',
                              color: '#1468EA',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 800,
                              fontSize: 12.5,
                              flexShrink: 0,
                              border: '1px solid #BFDBFE'
                            }}
                          >
                            {getDeptInitials(dept)}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {dept.name}
                            </div>
                            <div style={{ fontSize: 11.5, color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 1 }}>
                              {dept.code ? `${dept.code} • ` : ''}{dept.doctors || 0} Doctors{dept.head ? ` • ${dept.head}` : ''}
                            </div>
                          </div>
                        </div>

                        {/* Pill Badge matching Image 1: Available (lavender/purple) / Unavailable (slate) */}
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 600,
                            padding: '3px 10px',
                            borderRadius: 9999,
                            flexShrink: 0,
                            background: isActive ? '#F5F3FF' : '#F1F5F9',
                            color: isActive ? '#7C3AED' : '#64748B',
                            border: isActive ? '1px solid #DDD6FE' : '1px solid #E2E8F0'
                          }}
                        >
                          {isActive ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Soft Blue Fade Vignette */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 6,
                    height: 34,
                    background: 'linear-gradient(to top, rgba(255, 255, 255, 0.98) 0%, rgba(239, 246, 255, 0.85) 45%, rgba(255, 255, 255, 0) 100%)',
                    pointerEvents: 'none',
                    zIndex: 5
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DEPARTMENT DETAILS QUICK VIEW DRAWER (Zero Background Blur, Portal Mounted, Right Side Panel) */}
      {selectedDeptForView && createPortal(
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
          onClick={() => setSelectedDeptForView(null)}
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
              {/* Medical 2D Anatomical Organ Art & Animated Vital ECG Line */}
              <MedicalBannerArt department={selectedDeptForView.name} type="department" />

              {/* Close Button */}
              <button
                onClick={() => setSelectedDeptForView(null)}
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
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.15)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
                  flexShrink: 0,
                  border: '2px solid rgba(255,255,255,0.3)'
                }}>
                  <Building2 size={22} />
                </div>
                <div style={{ minWidth: 0, flex: 1, paddingRight: 28 }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {selectedDeptForView.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#93C5FD', marginTop: 1, fontWeight: 500 }}>
                    Code: {selectedDeptForView.code || 'DEPT'} • {selectedDeptForView.type || 'Clinical'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 5, flexWrap: 'wrap' }}>
                    <span style={{
                      background: selectedDeptStatus === 'Active' ? '#22C55E' : '#EF4444',
                      padding: '2.5px 9px',
                      borderRadius: 20,
                      fontSize: 10.5,
                      fontWeight: 700,
                      color: '#FFF',
                      boxShadow: selectedDeptStatus === 'Active' ? '0 2px 6px rgba(34, 197, 94, 0.25)' : 'none'
                    }}>
                      ● {selectedDeptStatus === 'Active' ? 'Active' : 'Unavailable'}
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
                <div style={{ fontSize: 8.5, color: '#64748B', fontWeight: 700, letterSpacing: '0.4px' }}>DOCTORS</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#0F172A', marginTop: 1 }}>
                  {deptDoctors.length || selectedDeptForView.doctors || 8}
                </div>
              </div>
              <div style={{ background: '#FFFFFF', borderRadius: 12, border: '1px solid #E2E8F0', padding: '6px 4px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                <div style={{ fontSize: 8.5, color: '#64748B', fontWeight: 700, letterSpacing: '0.4px' }}>HEAD</div>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#0F172A', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {selectedDeptForView.head || 'Dr. Arjun Patel'}
                </div>
              </div>
              <div style={{ background: '#FFFFFF', borderRadius: 12, border: '1px solid #E2E8F0', padding: '6px 4px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                <div style={{ fontSize: 8.5, color: '#64748B', fontWeight: 700, letterSpacing: '0.4px' }}>TYPE</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#0F172A', marginTop: 1 }}>
                  {selectedDeptForView.type || 'Clinical'}
                </div>
              </div>
              <div style={{ background: '#FFFFFF', borderRadius: 12, border: '1px solid #E2E8F0', padding: '6px 4px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                <div style={{ fontSize: 8.5, color: '#64748B', fontWeight: 700, letterSpacing: '0.4px' }}>STATUS</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: selectedDeptStatus === 'Active' ? '#16A34A' : '#EF4444', marginTop: 1 }}>
                  {selectedDeptStatus}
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
              {/* Description Card (Full Curve Box) */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', marginBottom: 5 }}>
                  About Department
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
                  {selectedDeptForView.description}
                </div>
              </div>

              {/* Department Head Card (Full Curve Box) */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', marginBottom: 5 }}>
                  Department Leadership
                </div>
                <div style={{
                  padding: '9px 12px',
                  background: '#EFF6FF',
                  borderRadius: 16,
                  border: '1px solid #BFDBFE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: '0 1px 4px rgba(20, 104, 234, 0.05)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#DBEAFE', color: '#1E3A8A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                      {(selectedDeptForView.head || 'Dr. Arjun Patel').replace('Dr. ', '').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#1E3A8A' }}>
                        {selectedDeptForView.head || 'Dr. Arjun Patel'}
                      </div>
                      <div style={{ fontSize: 10.5, color: '#475569', marginTop: 1 }}>
                        Head of Department • Senior Specialist
                      </div>
                    </div>
                  </div>
                  <span className="badge badge--primary" style={{ fontSize: 10, padding: '3px 9px', borderRadius: 20 }}>HOD</span>
                </div>
              </div>

              {/* Doctors in this Department (Expands to fill available space gracefully) */}
              <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', marginTop: 2 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexShrink: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0F172A' }}>
                    Assigned Doctors ({deptDoctors.length})
                  </div>
                  <button
                    onClick={() => {
                      const deptName = selectedDeptForView.name;
                      setSelectedDeptForView(null);
                      navigate('/doctors', { state: { selectedDepartment: deptName } });
                    }}
                    style={{ border: 'none', background: 'none', color: '#1468EA', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                  >
                    View in Directory <ArrowRight size={12} />
                  </button>
                </div>

                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  flex: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  scrollbarWidth: 'thin',
                  paddingRight: 4
                }}>
                  {deptDoctors.length > 0 ? (
                    deptDoctors.map(doc => (
                      <div
                        key={doc.id}
                        onClick={() => {
                          const deptName = selectedDeptForView.name;
                          const docId = doc.id;
                          setSelectedDeptForView(null);
                          navigate('/doctors', { state: { selectedDepartment: deptName, viewDoctorId: docId } });
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 12px',
                          background: '#F8FAFC',
                          borderRadius: 12,
                          border: '1px solid #E2E8F0',
                          cursor: 'pointer',
                          transition: 'all 120ms ease',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                          flexShrink: 0
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = '#EFF6FF';
                          e.currentTarget.style.borderColor = '#BFDBFE';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = '#F8FAFC';
                          e.currentTarget.style.borderColor = '#E2E8F0';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                        title={`View ${doc.name} profile in Directory`}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: '#EFF6FF',
                            color: '#1468EA',
                            border: '1.5px solid #BFDBFE',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 11.5,
                            fontWeight: 800,
                            flexShrink: 0
                          }}>
                            {doc.initials}
                          </div>
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A' }}>{doc.name}</div>
                            <div style={{ fontSize: 10.5, color: '#64748B', marginTop: 1 }}>{doc.specialty || doc.qualification || selectedDeptForView.name}</div>
                          </div>
                        </div>
                        <span style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '2.5px 8px',
                          borderRadius: 20,
                          background: doc.status === 'Active' ? '#DCFCE7' : '#FEE2E2',
                          color: doc.status === 'Active' ? '#15803D' : '#B91C1C',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4
                        }}>
                          <span style={{ width: 5, height: 5, borderRadius: '50%', background: doc.status === 'Active' ? '#16A34A' : '#EF4444' }} />
                          {doc.status}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: '16px', textAlign: 'center', background: '#F8FAFC', borderRadius: 12, border: '1px dashed #CBD5E1', fontSize: 11.5, color: '#64748B' }}>
                      No individual doctor profiles directly matching this department name.
                    </div>
                  )}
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
                onClick={() => handleToggleStatus(selectedDeptForView)}
                style={{
                  border: '1.5px solid #CBD5E1',
                  background: '#FFF',
                  color: selectedDeptStatus === 'Active' ? '#D97706' : '#16A34A',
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
                {selectedDeptStatus === 'Active' ? <UserX size={13} /> : <CheckCircle2 size={13} />}
                <span>{selectedDeptStatus === 'Active' ? 'Set Unavailable' : 'Set Available'}</span>
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  onClick={() => {
                    const dept = selectedDeptForView;
                    setSelectedDeptForView(null);
                    openEditMode(dept);
                  }}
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
                    const deptName = selectedDeptForView.name;
                    setSelectedDeptForView(null);
                    navigate('/doctors', { state: { selectedDepartment: deptName } });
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
                  <Users size={13} /> <span>Doctors Directory</span>
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deptToDelete && (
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
          onClick={() => setDeptToDelete(null)}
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
              background: '#FEE2E2',
              color: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <Trash2 size={24} />
            </div>

            <h3 style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', margin: '0 0 8px' }}>
              Delete Department?
            </h3>
            <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5, margin: '0 0 20px' }}>
              Are you sure you want to delete <strong style={{ color: '#0F172A' }}>{deptToDelete.name}</strong>? This will remove the department from the hospital directory.
            </p>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                className="btn btn--secondary"
                onClick={() => setDeptToDelete(null)}
                style={{ padding: '9px 18px', fontSize: 13, fontWeight: 600, flex: 1 }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteDepartment(deptToDelete)}
                style={{
                  background: '#EF4444',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 8,
                  padding: '9px 18px',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)'
                }}
              >
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
