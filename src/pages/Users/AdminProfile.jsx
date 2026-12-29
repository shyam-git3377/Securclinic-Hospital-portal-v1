import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Mail, Phone, Shield, Clock, Edit2, Lock, Camera, Check
} from 'lucide-react';
import SelectDropdown from '../../components/ui/SelectDropdown';
import { usePortal } from '../../context/PortalContext';

export default function AdminProfile() {
  const navigate = useNavigate();
  const { currentUser, hospitalInfo, updateUser } = usePortal();
  const [activeTab, setActiveTab] = useState('Profile Details');
  const [isEditing, setIsEditing] = useState(true);

  const [profileForm, setProfileForm] = useState({
    fullName: currentUser?.name || 'Rahul Sharma',
    email: currentUser?.email || 'rahul.sharma@securclinic.com',
    phone: currentUser?.phone || '+91 98765 43210',
    role: currentUser?.role || 'Admin',
    status: currentUser?.status || 'Active',
    address: hospitalInfo?.address1 || '',
    country: hospitalInfo?.country || 'India',
    state: hospitalInfo?.state || 'Maharashtra',
    city: hospitalInfo?.city || 'Mumbai',
    pinCode: hospitalInfo?.pincode || '400050',
    hospitalId: hospitalInfo?.id || 'HOSP-2022-MH-001',
    hospitalName: hospitalInfo?.name || 'SecurClinic Hospital',
    hospitalType: hospitalInfo?.type || 'Multi-Specialty',
    password: '••••••••••••'
  });

  const handleSaveChanges = () => {
    if (currentUser?.id) {
      updateUser(currentUser.id, {
        name: profileForm.fullName,
        email: profileForm.email,
        phone: profileForm.phone,
        role: profileForm.role,
        status: profileForm.status,
      });
    }
    alert('Admin Profile updated successfully!');
    navigate('/users');
  };

  return (
    <div className="page-content" style={{ padding: '24px 32px' }}>
      {/* Header Bar matching Image 2 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={() => navigate('/users')}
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
              title="Back to Admin List"
              aria-label="Back to Admin List"
            >
              <ChevronLeft size={26} strokeWidth={2.6} />
            </button>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', margin: 0 }}>Admin Profile</h1>
          </div>
          <p style={{ fontSize: 13, color: '#64748B', margin: '3px 0 0 32px' }}>
            View and manage admin details and permissions.
          </p>
        </div>
      </div>

      {/* Main 2-Column Grid matching Image 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Left Column: Admin Card */}
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Avatar Photo */}
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: 90, height: 90, marginBottom: 12 }}>
              <div style={{
                width: 90, height: 90, borderRadius: '50%', background: '#EFF6FF',
                color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: 28, border: '3px solid #DBEAFE'
              }}>
                {(profileForm.fullName || 'RS').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <button
                style={{
                  position: 'absolute', bottom: 2, right: 2, width: 26, height: 26,
                  borderRadius: '50%', background: '#1468EA', color: '#fff', border: '2px solid #fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                }}
                title="Change Avatar"
              >
                <Edit2 size={13} />
              </button>
            </div>

            <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A' }}>{profileForm.fullName}</div>
            <div style={{ fontSize: 13, color: '#1468EA', fontWeight: 600, marginTop: 2 }}>{profileForm.role}</div>
            <div style={{ marginTop: 6 }}>
              <span className="badge badge--success">● Active</span>
            </div>
          </div>

          {/* Contact Details List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, borderTop: '1px solid #F1F5F9', paddingTop: 16, fontSize: 12.5 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Mail size={14} />
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: 11 }}>Email</div>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{profileForm.email}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Phone size={14} />
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: 11 }}>Phone</div>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{profileForm.phone}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Shield size={14} />
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: 11 }}>Role</div>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{profileForm.role}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Clock size={14} />
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: 11 }}>Last Login</div>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>10 May 2025, 10:30 AM</div>
              </div>
            </div>
          </div>

          <button
            style={{
              width: '100%', border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA',
              padding: '10px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}
            onClick={() => navigate('/users')}
          >
            <Lock size={14} /> Change Password
          </button>
        </div>

        {/* Right Column: Profile Details & Permissions Tabs Card */}
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Sub-tabs Header Bar matching Image 2 */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: 12 }}>
            <div style={{ display: 'flex', gap: 24 }}>
              {['Profile Details', 'Permissions'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    border: 'none', background: 'none', fontSize: 14, fontWeight: 700,
                    color: activeTab === tab ? '#1468EA' : '#64748B', cursor: 'pointer',
                    position: 'relative', paddingBottom: 12, marginBottom: -13
                  }}
                >
                  {tab}
                  {activeTab === tab && (
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: '#1468EA', borderRadius: '3px 3px 0 0' }} />
                  )}
                </button>
              ))}
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="btn btn--primary btn--sm"
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Edit2 size={13} /> Edit Profile
            </button>
          </div>

          {/* TAB 1: Profile Details */}
          {activeTab === 'Profile Details' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Admin Information */}
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Shield size={16} color="#1468EA" /> Admin Information
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                  <div>
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text" className="form-input"
                      value={profileForm.fullName}
                      onChange={e => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Email *</label>
                    <input
                      type="email" className="form-input"
                      value={profileForm.email}
                      onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Phone *</label>
                    <input
                      type="text" className="form-input"
                      value={profileForm.phone}
                      onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Role *</label>
                    <SelectDropdown
                      size="small"
                      value={profileForm.role}
                      onChange={e => setProfileForm({ ...profileForm, role: e.target.value })}
                      options={[
                        { value: 'Admin', label: 'Admin' },
                        { value: 'Super Admin', label: 'Super Admin' },
                        { value: 'Manager', label: 'Manager' }
                      ]}
                    />
                  </div>
                  <div>
                    <label className="form-label">Status *</label>
                    <SelectDropdown
                      size="small"
                      value={profileForm.status}
                      onChange={e => setProfileForm({ ...profileForm, status: e.target.value })}
                      options={[
                        { value: 'Active', label: 'Active' },
                        { value: 'Inactive', label: 'Inactive' }
                      ]}
                    />
                  </div>
                </div>
              </div>

              {/* Admin Address */}
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>Admin Address *</div>
                <div style={{ marginBottom: 14 }}>
                  <input
                    type="text" className="form-input"
                    value={profileForm.address}
                    onChange={e => setProfileForm({ ...profileForm, address: e.target.value })}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 14 }}>
                  <div>
                    <label className="form-label">Country *</label>
                    <SelectDropdown
                      size="small"
                      value={profileForm.country}
                      onChange={e => setProfileForm({ ...profileForm, country: e.target.value })}
                      options={[
                        { value: 'India', label: 'India' }
                      ]}
                    />
                  </div>
                  <div>
                    <label className="form-label">State *</label>
                    <SelectDropdown
                      size="small"
                      value={profileForm.state}
                      onChange={e => setProfileForm({ ...profileForm, state: e.target.value })}
                      options={[
                        { value: 'Tamil Nadu', label: 'Tamil Nadu' },
                        { value: 'Karnataka', label: 'Karnataka' },
                        { value: 'Maharashtra', label: 'Maharashtra' }
                      ]}
                    />
                  </div>
                  <div>
                    <label className="form-label">City *</label>
                    <input type="text" className="form-input" value={profileForm.city} onChange={e => setProfileForm({ ...profileForm, city: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">PIN Code *</label>
                    <input type="text" className="form-input" value={profileForm.pinCode} onChange={e => setProfileForm({ ...profileForm, pinCode: e.target.value })} />
                  </div>
                </div>
              </div>

              {/* Hospital Information */}
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>Hospital Information</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                  <div>
                    <label className="form-label">Hospital ID</label>
                    <input type="text" className="form-input" value={profileForm.hospitalId} readOnly style={{ background: '#F8FAFC' }} />
                  </div>
                  <div>
                    <label className="form-label">Hospital Name</label>
                    <input type="text" className="form-input" value={profileForm.hospitalName} readOnly style={{ background: '#F8FAFC' }} />
                  </div>
                  <div>
                    <label className="form-label">Hospital Type</label>
                    <input type="text" className="form-input" value={profileForm.hospitalType} readOnly style={{ background: '#F8FAFC' }} />
                  </div>
                </div>
              </div>

              {/* Account Security */}
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>Account Security</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: '12px 16px' }}>
                  <div>
                    <span style={{ fontSize: 12, color: '#64748B', display: 'block' }}>Password</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{profileForm.password}</span>
                  </div>
                  <button className="btn btn--secondary btn--sm" onClick={() => navigate('/users')}>
                    Change Password
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, borderTop: '1px solid #F1F5F9', paddingTop: 16 }}>
                <button className="btn btn--secondary" onClick={() => navigate('/users')}>Cancel</button>
                <button className="btn btn--primary" onClick={handleSaveChanges}>Save Changes</button>
              </div>
            </div>
          )}

          {/* TAB 2: Permissions */}
          {activeTab === 'Permissions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: 13, color: '#64748B' }}>Configure granular administrative permissions for {profileForm.fullName}.</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  { name: 'Dashboard & Analytics Access', desc: 'Full access to view and export dashboard metrics.' },
                  { name: 'User & Admin Management', desc: 'Ability to add, edit, and delete admin users.' },
                  { name: 'Appointments & Scheduling', desc: 'Create, modify and cancel patient appointments.' },
                  { name: 'Billing & Payments Management', desc: 'Access to billing details and invoice generation.' },
                  { name: 'Reports & Export Operations', desc: 'Generate system-wide analytics and CSV reports.' },
                  { name: 'System Settings Access', desc: 'Modify hospital preferences and security policies.' }
                ].map((item, idx) => (
                  <div key={idx} style={{ border: '1px solid #E2E8F0', borderRadius: 8, padding: 14, background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{item.name}</div>
                      <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{item.desc}</div>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
