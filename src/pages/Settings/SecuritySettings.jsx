import React, { useState, useContext } from 'react';
import { ChevronLeft, Shield, Smartphone, Mail, Monitor, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ToggleSwitch from '../../components/ui/ToggleSwitch';
import Checkbox from '../../components/ui/Checkbox';
import { ToastContext } from '../../components/layout/AppShell';
import SelectDropdown from '../../components/ui/SelectDropdown';

export default function SecuritySettings() {
  const navigate = useNavigate();
  const toast = useContext(ToastContext);
  const [saving, setSaving] = useState(false);

  // Password Policy
  const [pwdPolicy, setPwdPolicy] = useState({ minLength: '8', uppercase: true, lowercase: true, number: true, special: true, expiry: '90 days' });

  // 2FA
  const [twoFA, setTwoFA] = useState({ method: 'authenticator', enabled: true });

  // Session
  const [session, setSession] = useState({ autoLogout: true, logoutMinutes: '30', restrictMultiple: true });

  // Login Security
  const [loginSec, setLoginSec] = useState({ attemptLimit: true, maxAttempts: '5', ipRestriction: false, emailAlerts: true });

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success('Security Updated', 'Security settings saved successfully.');
    }, 1000);
  };

  const SectionCard = ({ title, icon: Icon, color, children }) => (
    <div className="card" style={{ marginBottom: 18 }}>
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B' }}>
            <Icon size={16} />
          </div>
          <div className="card-header__title">{title}</div>
        </div>
      </div>
      <div className="card-body">{children}</div>
    </div>
  );

  const ToggleRow = ({ label, sub, checked, onChange }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 0', borderBottom: '1px solid #F4F6FB' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#0B1460' }}>{label}</div>
        {sub && <div style={{ fontSize: 12, color: '#8896BF', marginTop: 2 }}>{sub}</div>}
      </div>
      <ToggleSwitch checked={checked} onChange={onChange} />
    </div>
  );

  return (
    <div className="page-content">
      <div className="breadcrumb" style={{ marginBottom: 16 }}>
        <button onClick={() => navigate('/settings')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6574A6', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 4 }}>
          <ChevronLeft size={14} /> Settings
        </button>
        <span className="breadcrumb__sep">/</span>
        <span className="breadcrumb__current">Security Settings</span>
      </div>

      <div className="page-header">
        <div className="page-header__left">
          <h1 className="page-header__title">Security Settings</h1>
          <p className="page-header__subtitle">Configure authentication, passwords, and access security</p>
        </div>
      </div>

      {/* Password Policy */}
      <SectionCard title="Password Policy" icon={Lock}>
        <div className="form-grid-2" style={{ marginBottom: 16 }}>
          <div className="form-group">
            <label className="form-label">Minimum Password Length</label>
            <SelectDropdown
              value={pwdPolicy.minLength}
              onChange={e => setPwdPolicy(p => ({ ...p, minLength: e.target.value }))}
              options={['6', '8', '10', '12', '16'].map(n => ({ value: n, label: n }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password Expiry</label>
            <SelectDropdown
              value={pwdPolicy.expiry}
              onChange={e => setPwdPolicy(p => ({ ...p, expiry: e.target.value }))}
              options={['Never', '30 days', '60 days', '90 days', '180 days'].map(n => ({ value: n, label: n }))}
            />
          </div>
        </div>

        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#8896BF', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Password Requirements</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[
            { label: 'Uppercase Letter (A-Z)', field: 'uppercase' },
            { label: 'Lowercase Letter (a-z)', field: 'lowercase' },
            { label: 'Number (0-9)', field: 'number' },
            { label: 'Special Character (!@#$)', field: 'special' },
          ].map(r => (
            <Checkbox
              key={r.field}
              id={`pwd-${r.field}`}
              checked={pwdPolicy[r.field]}
              onChange={() => setPwdPolicy(p => ({ ...p, [r.field]: !p[r.field] }))}
              label={r.label}
            />
          ))}
        </div>
      </SectionCard>

      {/* 2FA */}
      <SectionCard title="Two-Factor Authentication" icon={Shield}>
        <ToggleRow
          label="Enable Two-Factor Authentication"
          sub="Require a second verification step on login"
          checked={twoFA.enabled}
          onChange={v => setTwoFA(p => ({ ...p, enabled: v }))}
        />
        {twoFA.enabled && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#8896BF', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>2FA Method</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { id: 'authenticator', label: 'Authenticator App', desc: 'Use Google/Microsoft Authenticator', icon: Smartphone },
                { id: 'sms', label: 'SMS Verification', desc: 'Receive code via SMS', icon: Smartphone },
                { id: 'email', label: 'Email Verification', desc: 'Receive code via Email', icon: Mail },
              ].map(m => (
                <div
                  key={m.id}
                  onClick={() => setTwoFA(p => ({ ...p, method: m.id }))}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', border: `1.5px solid ${twoFA.method === m.id ? '#1554EF' : '#E8EDF5'}`, background: twoFA.method === m.id ? '#F0F5FF' : '#fff', borderRadius: 10, cursor: 'pointer', transition: 'all 150ms' }}
                >
                  <div style={{ width: 36, height: 36, background: twoFA.method === m.id ? '#EEF3FF' : '#F4F7FF', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: twoFA.method === m.id ? '#1554EF' : '#8896BF', flexShrink: 0 }}>
                    <m.icon size={16} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0B1460' }}>{m.label}</div>
                    <div style={{ fontSize: 12, color: '#8896BF' }}>{m.desc}</div>
                  </div>
                  <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${twoFA.method === m.id ? '#1554EF' : '#DCE4F2'}`, background: twoFA.method === m.id ? '#1554EF' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {twoFA.method === m.id && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </SectionCard>

      {/* Session Management */}
      <SectionCard title="Session Management" icon={Monitor}>
        <ToggleRow
          label="Auto Logout"
          sub="Automatically log out inactive users"
          checked={session.autoLogout}
          onChange={v => setSession(p => ({ ...p, autoLogout: v }))}
        />
        {session.autoLogout && (
          <div style={{ padding: '12px 0', borderBottom: '1px solid #F4F6FB', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#0B1460' }}>Auto Logout After</div>
            <div style={{ width: 160 }}>
              <SelectDropdown
                size="small"
                value={session.logoutMinutes}
                onChange={e => setSession(p => ({ ...p, logoutMinutes: e.target.value }))}
                options={['15', '30', '60', '120', '240'].map(n => ({ value: n, label: `${n} minutes` }))}
              />
            </div>
          </div>
        )}
        <ToggleRow
          label="Restrict Multiple Sessions"
          sub="Allow only one active session per user"
          checked={session.restrictMultiple}
          onChange={v => setSession(p => ({ ...p, restrictMultiple: v }))}
        />
      </SectionCard>

      {/* Login Security */}
      <SectionCard title="Login Security" icon={Shield}>
        <ToggleRow
          label="Login Attempt Limit"
          sub="Lock account after failed attempts"
          checked={loginSec.attemptLimit}
          onChange={v => setLoginSec(p => ({ ...p, attemptLimit: v }))}
        />
        {loginSec.attemptLimit && (
          <div style={{ padding: '12px 0', borderBottom: '1px solid #F4F6FB', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#0B1460' }}>Max Login Attempts</div>
            <div style={{ width: 120 }}>
              <SelectDropdown
                size="small"
                value={loginSec.maxAttempts}
                onChange={e => setLoginSec(p => ({ ...p, maxAttempts: e.target.value }))}
                options={['3', '5', '10'].map(n => ({ value: n, label: n }))}
              />
            </div>
          </div>
        )}
        <ToggleRow
          label="IP Restriction"
          sub="Only allow access from specific IP addresses"
          checked={loginSec.ipRestriction}
          onChange={v => setLoginSec(p => ({ ...p, ipRestriction: v }))}
        />
        <ToggleRow
          label="Email Alerts for Suspicious Activity"
          sub="Get notified of unusual login attempts"
          checked={loginSec.emailAlerts}
          onChange={v => setLoginSec(p => ({ ...p, emailAlerts: v }))}
        />
      </SectionCard>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button className="btn btn--secondary" onClick={() => navigate('/settings')}>Cancel</button>
        <button className="btn btn--primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
