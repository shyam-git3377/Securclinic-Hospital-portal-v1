import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, ChevronRight, Search, Filter, Plus, Edit2, Eye, EyeOff, Lock,
  Mail, Phone, Shield, Calendar, LayoutDashboard, Users, FileText, BarChart3, Camera, Check
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import SelectDropdown from '../../components/ui/SelectDropdown';

export default function UserManagement() {
  const navigate = useNavigate();
  const { users, updateUserPassword } = usePortal();

  const [selectedAdminId, setSelectedAdminId] = useState(users[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  // Permissions state for selected admin
  const [adminPermissions, setAdminPermissions] = useState({
    dashboard: true,
    userManagement: true,
    appointmentManagement: true,
    billingInvoices: true,
    reports: true
  });

  const togglePermission = (key) => {
    setAdminPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Use live admin list from PortalContext / backend
  const adminsList = (users || []).map((u) => ({
    ...u,
    initials: u.initials || (u.name || 'AD').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
  }));

  const selectedAdmin = adminsList.find(a => a.id === selectedAdminId) || adminsList[0] || {
    id: '',
    name: 'No Admin',
    role: 'Admin',
    email: '',
    phone: '',
    status: 'Active',
    lastLogin: '-',
    initials: 'AD',
  };

  const handleUpdatePassword = async () => {
    if (!selectedAdmin?.id) return;
    if (!newPwd || newPwd.length < 6) {
      alert('New password must be at least 6 characters.');
      return;
    }
    if (newPwd !== confirmPwd) {
      alert('New password and confirm password do not match.');
      return;
    }
    try {
      await updateUserPassword(selectedAdmin.id, currentPwd, newPwd);
      alert('Password updated successfully!');
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
    } catch (err) {
      alert(err.message || 'Failed to update password.');
    }
  };

  const filteredAdmins = adminsList.filter(a =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const totalPages = Math.max(1, Math.ceil(filteredAdmins.length / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * pageSize;
  const paginatedAdmins = filteredAdmins.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content" style={{ padding: '24px 32px' }}>
      {/* Top Header matching Image 3 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={() => navigate('/dashboard')}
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
              title="Back to Dashboard"
              aria-label="Back to Dashboard"
            >
              <ChevronLeft size={26} strokeWidth={2.6} />
            </button>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', margin: 0 }}>Admin Management</h1>
          </div>
          <p style={{ fontSize: 13, color: '#64748B', margin: '3px 0 0 32px' }}>
            Manage and monitor all admin members and their access.
          </p>
        </div>
      </div>

      {/* Main 2-Column Grid matching Image 3 */}
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Left Column: Admin Profile & Change Password Card */}
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Admin Avatar Photo */}
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: 90, height: 90, marginBottom: 12 }}>
              <div style={{
                width: 90, height: 90, borderRadius: '50%', background: '#EFF6FF',
                color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: 28, border: '3px solid #DBEAFE'
              }}>
                {selectedAdmin.initials}
              </div>
              <button
                style={{
                  position: 'absolute', bottom: 2, right: 2, width: 26, height: 26,
                  borderRadius: '50%', background: '#1468EA', color: '#fff', border: '2px solid #fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                }}
                title="Change Photo"
              >
                <Camera size={13} />
              </button>
            </div>

            <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A' }}>{selectedAdmin.name}</div>
            <div style={{ fontSize: 13, color: '#1468EA', fontWeight: 600, marginTop: 2 }}>{selectedAdmin.role}</div>
            <div style={{ marginTop: 6 }}>
              <span className={`badge badge--${selectedAdmin.status === 'Active' ? 'success' : 'danger'}`}>
                ● {selectedAdmin.status}
              </span>
            </div>
          </div>

          {/* Admin Info Summary */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid #F1F5F9', paddingTop: 16, fontSize: 12.5 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <Mail size={16} color="#64748B" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ color: '#64748B', fontSize: 11 }}>Email</div>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{selectedAdmin.email}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <Phone size={16} color="#64748B" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ color: '#64748B', fontSize: 11 }}>Phone</div>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{selectedAdmin.phone}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <Shield size={16} color="#64748B" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ color: '#64748B', fontSize: 11 }}>Role</div>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{selectedAdmin.role}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <Calendar size={16} color="#64748B" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ color: '#64748B', fontSize: 11 }}>Last Login</div>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{selectedAdmin.lastLogin}</div>
              </div>
            </div>
          </div>

          {/* Change Password Section */}
          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Lock size={15} color="#1468EA" /> Change Password
            </div>

            <div>
              <label className="form-label">Current Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showCurrentPwd ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter current password"
                  value={currentPwd}
                  onChange={e => setCurrentPwd(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPwd(!showCurrentPwd)}
                  style={{ position: 'absolute', right: 10, top: 10, border: 'none', background: 'none', cursor: 'pointer', color: '#64748B' }}
                >
                  {showCurrentPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className="form-label">New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showNewPwd ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter new password"
                  value={newPwd}
                  onChange={e => setNewPwd(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd(!showNewPwd)}
                  style={{ position: 'absolute', right: 10, top: 10, border: 'none', background: 'none', cursor: 'pointer', color: '#64748B' }}
                >
                  {showNewPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className="form-label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showConfirmPwd ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Confirm new password"
                  value={confirmPwd}
                  onChange={e => setConfirmPwd(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                  style={{ position: 'absolute', right: 10, top: 10, border: 'none', background: 'none', cursor: 'pointer', color: '#64748B' }}
                >
                  {showConfirmPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button className="btn btn--primary" onClick={handleUpdatePassword} style={{ width: '100%', marginTop: 4 }}>
              Update Password
            </button>
          </div>
        </div>

        {/* Right Column: All Admins Table + Permissions Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Card 1: All Admins Table */}
          <div className="card" style={{ padding: 20 }}>
            {/* Table Header Controls */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                All Admins ({filteredAdmins.length})
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="header-search" style={{ width: 220 }}>
                  <Search size={14} className="header-search__icon" />
                  <input
                    type="text"
                    className="header-search__input"
                    placeholder="Search admin..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>

                <button style={{ border: '1px solid #E2E8F0', background: '#fff', padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Filter size={14} /> Filter
                </button>

                <button className="btn btn--primary" onClick={() => navigate('/users/create')}>
                  + Add Admin
                </button>
              </div>
            </div>

            {/* Admins Data Table */}
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 40 }}></th>
                    <th>ADMIN</th>
                    <th>ROLE</th>
                    <th>EMAIL</th>
                    <th>STATUS</th>
                    <th>LAST LOGIN</th>
                    <th style={{ textAlign: 'right' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedAdmins.map(admin => {
                    const isSelected = admin.id === selectedAdminId;
                    return (
                      <tr
                        key={admin.id}
                        onClick={() => setSelectedAdminId(admin.id)}
                        style={{ cursor: 'pointer', background: isSelected ? '#EFF6FF' : 'transparent' }}
                      >
                        <td>
                          <input
                            type="radio"
                            name="selectedAdmin"
                            checked={isSelected}
                            onChange={() => setSelectedAdminId(admin.id)}
                            style={{ width: 16, height: 16, accentColor: '#1468EA', cursor: 'pointer' }}
                          />
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                              {admin.initials}
                            </div>
                            <span style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{admin.name}</span>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontSize: 13, color: '#475569', fontWeight: 500 }}>{admin.role}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: 13, color: '#475569' }}>{admin.email}</span>
                        </td>
                        <td>
                          <span className={`badge badge--${admin.status === 'Active' ? 'success' : 'danger'}`}>
                            ● {admin.status}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: 12.5, color: '#64748B' }}>{admin.lastLogin}</span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate('/users/profile');
                            }}
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              border: '1.5px solid #E2E8F0',
                              background: '#FFFFFF',
                              color: '#1468EA',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              transition: 'all 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)'
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.background = '#EFF6FF';
                              e.currentTarget.style.borderColor = '#BFDBFE';
                              e.currentTarget.style.transform = 'scale(1.1)';
                              e.currentTarget.style.boxShadow = '0 3px 8px rgba(20, 104, 234, 0.2)';
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.background = '#FFFFFF';
                              e.currentTarget.style.borderColor = '#E2E8F0';
                              e.currentTarget.style.transform = 'scale(1)';
                              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.04)';
                            }}
                            title="Edit Admin Profile"
                          >
                            <Edit2 size={13.5} strokeWidth={2.2} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Table Footer Pagination */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, fontSize: 12.5, color: '#64748B' }}>
              <div>
                Showing {filteredAdmins.length === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + pageSize, filteredAdmins.length)} of {filteredAdmins.length} entries
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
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
                    // Strictly maximum 3 visible page numbers (e.g. 1, 2, 3) with sliding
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

                <div style={{ width: 115 }}>
                  <SelectDropdown
                    size="small"
                    value={`${pageSize} / page`}
                    options={[
                      { value: '5 / page', label: '5 / page' },
                      { value: '10 / page', label: '10 / page' },
                      { value: '20 / page', label: '20 / page' },
                      { value: '50 / page', label: '50 / page' }
                    ]}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      if (!isNaN(val)) {
                        setPageSize(val);
                        setCurrentPage(1);
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Permissions Card matching Image 3 bottom */}
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', marginBottom: 2 }}>Permissions</div>
            <div style={{ fontSize: 12.5, color: '#64748B', marginBottom: 16 }}>
              Manage what this admin ({selectedAdmin.name}) can access and modify.
            </div>

            {/* Permissions List (Line Type with Full Curve Side Edges & Checkbox) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {[
                {
                  key: 'dashboard',
                  label: 'Dashboard',
                  desc: 'Access to dashboard and analytics',
                  icon: LayoutDashboard
                },
                {
                  key: 'userManagement',
                  label: 'User Management',
                  desc: 'Add, edit and manage users',
                  icon: Users
                },
                {
                  key: 'appointmentManagement',
                  label: 'Appointment Management',
                  desc: 'Manage appointments and schedules',
                  icon: Calendar
                },
                {
                  key: 'billingInvoices',
                  label: 'Billing & Invoices',
                  desc: 'View and manage billing details',
                  icon: FileText
                },
                {
                  key: 'reports',
                  label: 'Reports',
                  desc: 'View and export reports',
                  icon: BarChart3
                }
              ].map(perm => {
                const isChecked = !!adminPermissions[perm.key];
                const Icon = perm.icon;

                return (
                  <div
                    key={perm.key}
                    onClick={() => togglePermission(perm.key)}
                    style={{
                      border: isChecked ? '1.5px solid #BFDBFE' : '1px solid #E2E8F0',
                      borderRadius: 9999,
                      padding: '8px 20px 8px 14px',
                      background: isChecked ? '#EFF6FF' : '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      boxShadow: isChecked ? '0 2px 8px rgba(20, 104, 234, 0.08)' : '0 1px 3px rgba(0, 0, 0, 0.02)',
                      transition: 'all 160ms cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = '#93C5FD';
                      if (!isChecked) {
                        e.currentTarget.style.background = '#F8FAFC';
                      }
                      e.currentTarget.style.transform = 'translateX(2px)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = isChecked ? '#BFDBFE' : '#E2E8F0';
                      e.currentTarget.style.background = isChecked ? '#EFF6FF' : '#FFFFFF';
                      e.currentTarget.style.transform = 'translateX(0)';
                    }}
                  >
                    {/* Left: Icon, Title & Description in single line */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                      <div style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: isChecked ? '#DBEAFE' : '#F1F5F9',
                        color: isChecked ? '#1468EA' : '#64748B',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        transition: 'all 160ms ease'
                      }}>
                        <Icon size={16} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>
                          {perm.label}
                        </span>
                        <span style={{ fontSize: 12, color: '#64748B' }}>
                          {perm.desc}
                        </span>
                      </div>
                    </div>

                    {/* Right: Circular Checkmark Indicator */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePermission(perm.key);
                      }}
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        border: isChecked ? '2px solid #1468EA' : '2px solid #CBD5E1',
                        background: isChecked ? '#1468EA' : '#FFFFFF',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        transition: 'all 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                        boxShadow: isChecked ? '0 2px 8px rgba(20, 104, 234, 0.28)' : 'none',
                        flexShrink: 0
                      }}
                      onMouseEnter={e => {
                        if (!isChecked) {
                          e.currentTarget.style.borderColor = '#1468EA';
                          e.currentTarget.style.background = '#EFF6FF';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!isChecked) {
                          e.currentTarget.style.borderColor = '#CBD5E1';
                          e.currentTarget.style.background = '#FFFFFF';
                        }
                      }}
                      role="checkbox"
                      aria-checked={isChecked}
                      tabIndex={0}
                      onKeyDown={e => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          togglePermission(perm.key);
                        }
                      }}
                      title={isChecked ? 'Enabled' : 'Disabled'}
                    >
                      {isChecked && <Check size={12} strokeWidth={3} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
