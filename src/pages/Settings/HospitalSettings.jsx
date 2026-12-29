import React, { useState, useContext } from 'react';
import { ChevronLeft, Building2, MapPin, Phone, Globe, Edit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePortal } from '../../context/PortalContext';
import { ToastContext } from '../../components/layout/AppShell';
import FileUpload from '../../components/ui/FileUpload';
import SelectDropdown from '../../components/ui/SelectDropdown';

export default function HospitalSettings() {
  const navigate = useNavigate();
  const toast = useContext(ToastContext);
  const { hospitalInfo, updateHospitalInfo } = usePortal();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...hospitalInfo });
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (!editing && hospitalInfo) {
      setForm({ ...hospitalInfo });
    }
  }, [hospitalInfo, editing]);

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateHospitalInfo(form);
      setEditing(false);
      toast.success('Settings Saved', 'Hospital profile updated and saved to the backend.');
    } catch (err) {
      toast.error('Save Failed', err.message || 'Could not save hospital settings.');
    } finally {
      setSaving(false);
    }
  };

  const SectionCard = ({ title, icon: Icon, children }) => (
    <div className="card" style={{ marginBottom: 18 }}>
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: '#EEF3FF', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1554EF' }}>
            <Icon size={16} />
          </div>
          <div className="card-header__title">{title}</div>
        </div>
      </div>
      <div className="card-body">{children}</div>
    </div>
  );

  const Field = ({ label, value, field, type = 'input', options }) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      {editing ? (
        type === 'select' ? (
          <SelectDropdown
            value={form[field] || ''}
            onChange={e => update(field, e.target.value)}
            options={(options || []).map(o => ({ value: o, label: o }))}
          />
        ) : type === 'textarea' ? (
          <textarea className="form-textarea" value={form[field] || ''} onChange={e => update(field, e.target.value)} rows={3} />
        ) : (
          <input className="form-input" type={type} value={form[field] || ''} onChange={e => update(field, e.target.value)} />
        )
      ) : (
        <div style={{ padding: '10px 14px', background: '#FAFBFE', borderRadius: 9, border: '1px solid #F0F4FA', fontSize: 14, color: '#0B1460', minHeight: 42, display: 'flex', alignItems: 'center' }}>
          {value || form[field] || '—'}
        </div>
      )}
    </div>
  );

  return (
    <div className="page-content">
      <div className="breadcrumb" style={{ marginBottom: 16 }}>
        <button onClick={() => navigate('/settings')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6574A6', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 4 }}>
          <ChevronLeft size={14} /> Settings
        </button>
        <span className="breadcrumb__sep">/</span>
        <span className="breadcrumb__current">Hospital Settings</span>
      </div>

      <div className="page-header">
        <div className="page-header__left">
          <h1 className="page-header__title">Hospital Settings</h1>
          <p className="page-header__subtitle">Manage your hospital's profile and contact details</p>
        </div>
        <div className="page-header__actions">
          {!editing && (
            <button className="btn btn--primary" onClick={() => setEditing(true)}>
              <Edit size={15} /> Edit Hospital Profile
            </button>
          )}
        </div>
      </div>

      {/* Hospital Profile */}
      <SectionCard title="Hospital Profile" icon={Building2}>
        <div className="form-grid-2">
          <Field label="Hospital Name" field="name" />
          <Field label="Hospital ID" field="id" />
          <Field label="Hospital Type" field="type"
            type={editing ? 'select' : 'input'}
            options={['Multi-Specialty', 'Single Specialty', 'Government', 'Private', 'Clinic']}
          />
          <Field label="Established Year" field="established" />
          <Field label="Number of Beds" field="beds" />
        </div>
        <div style={{ marginTop: 16 }}>
          <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>Hospital Logo</label>
          {editing ? <FileUpload /> : (
            <div style={{ padding: 16, background: '#F4F7FF', borderRadius: 10, border: '1px dashed #DCE4F2', textAlign: 'center', color: '#8896BF', fontSize: 13 }}>
              SecurClinic Hospital Logo · Upload to change
            </div>
          )}
        </div>
        <div style={{ marginTop: 14 }}>
          <Field label="Hospital Description" field="description" type="textarea" />
        </div>
      </SectionCard>

      {/* Address */}
      <SectionCard title="Address Information" icon={MapPin}>
        <div className="form-grid-2">
          <Field label="Address Line 1" field="address1" />
          <Field label="Address Line 2" field="address2" />
          <Field label="City" field="city" />
          <Field label="State" field="state" />
          <Field label="Pincode" field="pincode" />
          <Field label="Country" field="country" />
        </div>
      </SectionCard>

      {/* Contact */}
      <SectionCard title="Contact Information" icon={Phone}>
        <div className="form-grid-2">
          <Field label="Phone Number" field="phone" />
          <Field label="Email Address" field="email" type="email" />
          <Field label="Website" field="website" />
        </div>
      </SectionCard>

      {/* Actions */}
      {editing && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 8 }}>
          <button className="btn btn--secondary" onClick={() => { setEditing(false); setForm({ ...hospitalInfo }); }}>
            Cancel
          </button>
          <button className="btn btn--primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}
    </div>
  );
}
