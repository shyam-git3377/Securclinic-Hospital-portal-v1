import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Camera, UploadCloud, Eye, EyeOff, User, MapPin, Building2, Shield, Lock
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import SelectDropdown from '../../components/ui/SelectDropdown';

export default function CreateUser() {
  const navigate = useNavigate();
  const { addUser, departments } = usePortal();

  const [adminForm, setAdminForm] = useState({
    fullName: '',
    role: '',
    email: '',
    phone: '',
    status: 'Active',
    username: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSaveAdmin = () => {
    if (adminForm.password && adminForm.password !== adminForm.confirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    addUser({
      name: adminForm.fullName || 'New Admin',
      email: adminForm.email || 'new.admin@securclinic.com',
      role: adminForm.role || 'Admin',
      status: adminForm.status,
      phone: adminForm.phone || '+91 98765 43210',
      department: adminForm.department || 'Administration',
      ...(adminForm.password ? { password: adminForm.password } : {})
    });
    navigate('/users');
  };

  return (
    <div className="page-content" style={{ padding: '24px 32px' }}>
      {/* Top Header Bar matching Image 1 */}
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
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', margin: 0 }}>Add New Admin</h1>
          </div>
          <p style={{ fontSize: 13, color: '#64748B', margin: '3px 0 0 32px' }}>
            Fill in the details to add a new admin.
          </p>
        </div>
      </div>

      {/* Main 2-Column Grid matching Image 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Left Column Sidebar: Profile Photo & Documents */}
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Profile Photo */}
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>Profile Photo</div>
            <div style={{
              width: 140, height: 140, borderRadius: '50%', border: '2px dashed #93C5FD',
              margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center',
              justify: 'center', background: '#F8FAFC', cursor: 'pointer'
            }}>
              <Camera size={26} color="#1468EA" />
              <div style={{ fontSize: 12, fontWeight: 700, color: '#1468EA', marginTop: 6 }}>Upload Photo</div>
              <div style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>JPG, PNG (Max. 2MB)</div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #F1F5F9' }} />

          {/* Documents (Optional) */}
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Documents (Optional)</div>
            <div style={{ fontSize: 11, color: '#64748B', marginBottom: 14 }}>Upload supporting documents</div>

            <div style={{
              border: '2px dashed #CBD5E1', borderRadius: 10, padding: 18,
              textAlign: 'center', background: '#F8FAFC', cursor: 'pointer', marginBottom: 14
            }}>
              <UploadCloud size={24} color="#1468EA" style={{ margin: '0 auto 6px' }} />
              <div style={{ fontSize: 12, fontWeight: 700, color: '#1468EA' }}>Upload Documents</div>
              <div style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>JPG, PNG, PDF (Max. 5MB each)</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, color: '#475569' }}>
              <div>• ID Proof</div>
              <div>• Address Proof</div>
              <div>• Experience Certificate</div>
              <div>• Others (Optional)</div>
            </div>
          </div>
        </div>

        {/* Right Column: Main Form Cards matching Image 1 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Card 1: Admin Information */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={16} />
              </div>
              Admin Information
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Full Name *</label>
                <input
                  type="text" className="form-input"
                  placeholder="Enter full name"
                  value={adminForm.fullName}
                  onChange={e => setAdminForm({ ...adminForm, fullName: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Role *</label>
                <SelectDropdown
                  size="small"
                  placeholder="Select role"
                  value={adminForm.role}
                  onChange={e => setAdminForm({ ...adminForm, role: e.target.value })}
                  options={[
                    { value: 'Admin', label: 'Admin' },
                    { value: 'Super Admin', label: 'Super Admin' },
                    { value: 'Manager', label: 'Manager' }
                  ]}
                />
              </div>

              <div>
                <label className="form-label">Email *</label>
                <input
                  type="email" className="form-input"
                  placeholder="Enter email address"
                  value={adminForm.email}
                  onChange={e => setAdminForm({ ...adminForm, email: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Phone Number *</label>
                <input
                  type="text" className="form-input"
                  placeholder="Enter phone number"
                  value={adminForm.phone}
                  onChange={e => setAdminForm({ ...adminForm, phone: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Status *</label>
                <SelectDropdown
                  size="small"
                  value={adminForm.status}
                  onChange={e => setAdminForm({ ...adminForm, status: e.target.value })}
                  options={[
                    { value: 'Active', label: 'Active' },
                    { value: 'Inactive', label: 'Inactive' }
                  ]}
                />
              </div>
            </div>
          </div>

          {/* Card 2: Address */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MapPin size={16} />
              </div>
              Address
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label className="form-label">Address Line 1 *</label>
                <input
                  type="text" className="form-input"
                  placeholder="Enter address line 1"
                  value={adminForm.address1}
                  onChange={e => setAdminForm({ ...adminForm, address1: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Address Line 2 (Optional)</label>
                <input
                  type="text" className="form-input"
                  placeholder="Enter address line 2"
                  value={adminForm.address2}
                  onChange={e => setAdminForm({ ...adminForm, address2: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">City *</label>
                <input
                  type="text" className="form-input"
                  placeholder="Enter city"
                  value={adminForm.city}
                  onChange={e => setAdminForm({ ...adminForm, city: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">State *</label>
                <SelectDropdown
                  size="small"
                  placeholder="Select state"
                  value={adminForm.state}
                  onChange={e => setAdminForm({ ...adminForm, state: e.target.value })}
                  options={[
                    { value: 'Tamil Nadu', label: 'Tamil Nadu' },
                    { value: 'Karnataka', label: 'Karnataka' },
                    { value: 'Maharashtra', label: 'Maharashtra' },
                    { value: 'Delhi', label: 'Delhi' }
                  ]}
                />
              </div>

              <div>
                <label className="form-label">PIN Code *</label>
                <input
                  type="text" className="form-input"
                  placeholder="Enter PIN code"
                  value={adminForm.pinCode}
                  onChange={e => setAdminForm({ ...adminForm, pinCode: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Card 3: Hospital Information */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={16} />
              </div>
              Hospital Information
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Hospital ID *</label>
                <input
                  type="text" className="form-input"
                  placeholder="Enter hospital ID"
                  value={adminForm.hospitalId}
                  onChange={e => setAdminForm({ ...adminForm, hospitalId: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Hospital Name *</label>
                <input
                  type="text" className="form-input"
                  placeholder="Enter hospital name"
                  value={adminForm.hospitalName}
                  onChange={e => setAdminForm({ ...adminForm, hospitalName: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Department (Optional)</label>
                <SelectDropdown
                  size="small"
                  placeholder="Enter department"
                  value={adminForm.department}
                  onChange={e => setAdminForm({ ...adminForm, department: e.target.value })}
                  options={departments.map(d => ({ value: d.name, label: d.name }))}
                />
              </div>
            </div>
          </div>

          {/* Card 4: Account Security */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Shield size={16} />
              </div>
              Account Security
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Username *</label>
                <input
                  type="text" className="form-input"
                  placeholder="Enter username"
                  value={adminForm.username}
                  onChange={e => setAdminForm({ ...adminForm, username: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Password *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Enter password"
                    value={adminForm.password}
                    onChange={e => setAdminForm({ ...adminForm, password: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: 10, top: 10, border: 'none', background: 'none', cursor: 'pointer', color: '#64748B' }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="form-label">Confirm Password *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Confirm password"
                    value={adminForm.confirmPassword}
                    onChange={e => setAdminForm({ ...adminForm, confirmPassword: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ position: 'absolute', right: 10, top: 10, border: 'none', background: 'none', cursor: 'pointer', color: '#64748B' }}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Actions matching Image 1 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
              <button className="btn btn--secondary" onClick={() => navigate('/users')}>Cancel</button>
              <button className="btn btn--primary" onClick={handleSaveAdmin}>Save Admin</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
