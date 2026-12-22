import React, { useState, useContext } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ToggleSwitch from '../../components/ui/ToggleSwitch';
import { ToastContext } from '../../components/layout/AppShell';
import SelectDropdown from '../../components/ui/SelectDropdown';

const initialPrefs = {
  // General
  dateFormat: 'DD/MM/YYYY',
  timeFormat: '12-hour',
  timezone: 'IST (UTC+5:30)',
  language: 'English',
  // Display
  theme: 'Light',
  primaryColor: '#1554EF',
  itemsPerPage: '10',
  dashboardView: 'Grid',
  // Application
  emailNotif: true,
  smsNotif: true,
  apptReminders: true,
  reports: true,
  autoRefresh: false,
  dataExport: true,
  // Data
  encryption: true,
  hidePatient: false,
  autoDeleteLogs: false,
};

export default function SystemPreferences() {
  const navigate = useNavigate();
  const toast = useContext(ToastContext);
  const [prefs, setPrefs] = useState(initialPrefs);
  const [saving, setSaving] = useState(false);

  const update = (key, val) => setPrefs(prev => ({ ...prev, [key]: val }));

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success('Preferences Saved', 'System preferences have been updated.');
    }, 1000);
  };

  const handleReset = () => {
    setPrefs(initialPrefs);
    toast.info('Reset', 'Preferences reset to default values.');
  };

  const SectionCard = ({ title, children }) => (
    <div className="card" style={{ marginBottom: 18 }}>
      <div className="card-header">
        <div className="card-header__title">{title}</div>
      </div>
      <div className="card-body">
        {children}
      </div>
    </div>
  );

  const SelectRow = ({ label, description, field, options }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #F4F6FB' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#0B1460' }}>{label}</div>
        {description && <div style={{ fontSize: 12, color: '#8896BF', marginTop: 2 }}>{description}</div>}
      </div>
      <div style={{ width: 190 }}>
        <SelectDropdown
          size="small"
          value={prefs[field]}
          onChange={e => update(field, e.target.value)}
          options={(options || []).map(o => ({ value: o, label: o }))}
        />
      </div>
    </div>
  );

  const ToggleRow = ({ label, description, field }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #F4F6FB' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#0B1460' }}>{label}</div>
        {description && <div style={{ fontSize: 12, color: '#8896BF', marginTop: 2 }}>{description}</div>}
      </div>
      <ToggleSwitch checked={prefs[field]} onChange={val => update(field, val)} />
    </div>
  );

  return (
    <div className="page-content">
      <div className="breadcrumb" style={{ marginBottom: 16 }}>
        <button onClick={() => navigate('/settings')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6574A6', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 4 }}>
          <ChevronLeft size={14} /> Settings
        </button>
        <span className="breadcrumb__sep">/</span>
        <span className="breadcrumb__current">System Preferences</span>
      </div>

      <div className="page-header">
        <div className="page-header__left">
          <h1 className="page-header__title">System Preferences</h1>
          <p className="page-header__subtitle">Configure global application settings and preferences</p>
        </div>
      </div>

      <SectionCard title="General Preferences">
        <SelectRow label="Date Format" description="How dates are displayed throughout the portal" field="dateFormat" options={['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD', 'D MMM YYYY']} />
        <SelectRow label="Time Format" description="12-hour or 24-hour clock" field="timeFormat" options={['12-hour', '24-hour']} />
        <SelectRow label="Time Zone" description="Portal timezone for scheduling" field="timezone" options={['IST (UTC+5:30)', 'UTC', 'PST (UTC-8)', 'EST (UTC-5)', 'GMT']} />
        <SelectRow label="Language" description="Display language of the portal" field="language" options={['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada']} />
      </SectionCard>

      <SectionCard title="Display Preferences">
        <SelectRow label="Theme" description="Portal visual theme" field="theme" options={['Light', 'Dark', 'System']} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #F4F6FB' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#0B1460' }}>Primary Color</div>
            <div style={{ fontSize: 12, color: '#8896BF', marginTop: 2 }}>Brand color for interactive elements</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {['#1554EF', '#7C3AED', '#0D9488', '#EA580C', '#64748B'].map(c => (
              <div
                key={c}
                onClick={() => update('primaryColor', c)}
                style={{ width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer', border: prefs.primaryColor === c ? `3px solid #0B1460` : '3px solid transparent', transition: 'border 150ms' }}
              />
            ))}
          </div>
        </div>
        <SelectRow label="Items Per Page" description="Table rows per page" field="itemsPerPage" options={['5', '10', '20', '50', '100']} />
        <SelectRow label="Dashboard View" description="Layout of the dashboard" field="dashboardView" options={['Grid', 'List', 'Compact']} />
      </SectionCard>

      <SectionCard title="Application Preferences">
        <ToggleRow label="Enable Email Notifications" description="Receive important updates via email" field="emailNotif" />
        <ToggleRow label="Enable SMS Notifications" description="Receive alerts via SMS" field="smsNotif" />
        <ToggleRow label="Enable Appointment Reminders" description="Send reminders to patients" field="apptReminders" />
        <ToggleRow label="Enable Reports" description="Allow report generation and scheduling" field="reports" />
        <ToggleRow label="Auto Refresh Dashboard" description="Automatically refresh dashboard data" field="autoRefresh" />
        <ToggleRow label="Enable Data Export" description="Allow exporting data to CSV/PDF" field="dataExport" />
      </SectionCard>

      <SectionCard title="Data & Privacy Preferences">
        <ToggleRow label="Data Encryption" description="Encrypt sensitive patient data at rest" field="encryption" />
        <ToggleRow label="Hide Patient Identifiers" description="Anonymize patient data in reports" field="hidePatient" />
        <ToggleRow label="Auto Delete Logs" description="Automatically delete logs older than 90 days" field="autoDeleteLogs" />
      </SectionCard>

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button className="btn btn--secondary" onClick={handleReset}>Reset to Default</button>
        <button className="btn btn--primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
