import React, { useState, useContext } from 'react';
import { ChevronLeft, Bell, Mail, MessageSquare, Smartphone, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ToggleSwitch from '../../components/ui/ToggleSwitch';
import Checkbox from '../../components/ui/Checkbox';
import { ToastContext } from '../../components/layout/AppShell';

const notifTypes = [
  { key: 'appointment', label: 'New Appointment', desc: 'When a new appointment is scheduled' },
  { key: 'reminder', label: 'Appointment Reminder', desc: 'Reminder 24h before appointment' },
  { key: 'records', label: 'Medical Records Update', desc: 'When records are uploaded or modified' },
  { key: 'billing', label: 'Billing & Payments', desc: 'Payment confirmations and invoices' },
  { key: 'system', label: 'System Alerts', desc: 'Critical system notifications' },
  { key: 'promo', label: 'Promotions & Updates', desc: 'Feature updates and announcements' },
];

const channels = ['email', 'sms', 'push', 'inApp'];

const channelIcons = { email: Mail, sms: MessageSquare, push: Smartphone, inApp: Bell };

const configCards = [
  { id: 'email', title: 'Email Notifications', desc: 'Send notifications to registered email addresses', icon: Mail, color: 'blue' },
  { id: 'sms', title: 'SMS Notifications', desc: 'Send SMS alerts to registered phone numbers', icon: MessageSquare, color: 'green' },
  { id: 'push', title: 'Push Notifications', desc: 'Browser and mobile push notifications', icon: Smartphone, color: 'purple' },
  { id: 'system', title: 'System Alerts', desc: 'Critical system and security alerts', icon: AlertCircle, color: 'orange' },
];

const cardColors = { blue: { bg: '#EEF3FF', color: '#1554EF' }, green: { bg: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE' }, purple: { bg: '#FAF5FF', color: '#7C3AED' }, orange: { bg: '#FFF7ED', color: '#EA580C' } };

export default function Notifications() {
  const navigate = useNavigate();
  const toast = useContext(ToastContext);
  const [channels_enabled, setChannelsEnabled] = useState({ email: true, sms: true, push: false, system: true });
  const [saving, setSaving] = useState(false);

  const [matrix, setMatrix] = useState(() => {
    const m = {};
    notifTypes.forEach(t => {
      m[t.key] = { email: true, sms: true, push: false, inApp: true };
    });
    m['promo'] = { email: false, sms: false, push: false, inApp: false };
    return m;
  });

  const toggleMatrix = (type, ch) => {
    setMatrix(prev => ({ ...prev, [type]: { ...prev[type], [ch]: !prev[type][ch] } }));
  };

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success('Saved', 'Notification preferences updated.');
    }, 1000);
  };

  const handleReset = () => {
    toast.info('Reset', 'Notification settings reset to default.');
  };

  return (
    <div className="page-content">
      <div className="breadcrumb" style={{ marginBottom: 16 }}>
        <button onClick={() => navigate('/settings')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6574A6', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 4 }}>
          <ChevronLeft size={14} /> Settings
        </button>
        <span className="breadcrumb__sep">/</span>
        <span className="breadcrumb__current">Notifications</span>
      </div>

      <div className="page-header">
        <div className="page-header__left">
          <h1 className="page-header__title">Notification Settings</h1>
          <p className="page-header__subtitle">Configure how and when you receive notifications</p>
        </div>
      </div>

      {/* Channel Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {configCards.map(card => {
          const c = cardColors[card.color];
          return (
            <div key={card.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ width: 42, height: 42, background: c.bg, color: c.color, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <card.icon size={20} />
                </div>
                <ToggleSwitch checked={channels_enabled[card.id]} onChange={v => setChannelsEnabled(p => ({ ...p, [card.id]: v }))} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#0B1460', marginBottom: 4 }}>{card.title}</div>
              <div style={{ fontSize: 12, color: '#8896BF', lineHeight: 1.4, marginBottom: 12 }}>{card.desc}</div>
              <button className="btn btn--secondary btn--sm" style={{ width: '100%' }} onClick={() => toast.info('Configure', `Configure ${card.title}`)}>
                Configure
              </button>
            </div>
          );
        })}
      </div>

      {/* Notification Preference Matrix */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-header__title">Notification Preferences</div>
          <div style={{ display: 'flex', gap: 16 }}>
            {channels.map(ch => {
              const Icon = channelIcons[ch];
              return (
                <div key={ch} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#8896BF', textTransform: 'capitalize' }}>
                  <Icon size={13} />
                  {ch === 'inApp' ? 'In-App' : ch.charAt(0).toUpperCase() + ch.slice(1)}
                </div>
              );
            })}
          </div>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '40%' }}>Notification Type</th>
                <th style={{ textAlign: 'center' }}>Email</th>
                <th style={{ textAlign: 'center' }}>SMS</th>
                <th style={{ textAlign: 'center' }}>Push</th>
                <th style={{ textAlign: 'center' }}>In-App</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {notifTypes.map(nt => (
                <tr key={nt.key}>
                  <td style={{ fontWeight: 600, fontSize: 13.5, color: '#0B1460' }}>{nt.label}</td>
                  {channels.map(ch => (
                    <td key={ch} style={{ textAlign: 'center' }}>
                      <Checkbox
                        id={`${nt.key}-${ch}`}
                        checked={matrix[nt.key]?.[ch] || false}
                        onChange={() => toggleMatrix(nt.key, ch)}
                      />
                    </td>
                  ))}
                  <td style={{ fontSize: 12.5, color: '#8896BF' }}>{nt.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button className="btn btn--secondary" onClick={handleReset}>Reset to Default</button>
        <button className="btn btn--primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
