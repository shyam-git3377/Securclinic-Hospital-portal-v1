import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Users, Bell, Shield, Settings as SettingsIcon, HardDrive, ChevronRight } from 'lucide-react';

const settingsCards = [
  {
    icon: Building2, title: 'Hospital Settings', color: 'blue',
    description: 'Manage hospital profile, address, contact information and portal preferences.',
    to: '/settings/hospital'
  },
  {
    icon: Users, title: 'User Management', color: 'purple',
    description: 'Manage system users, assign roles, and control access permissions.',
    to: '/users'
  },
  {
    icon: Bell, title: 'Notifications', color: 'orange',
    description: 'Configure email, SMS, push notifications and alert preferences.',
    to: '/settings/notifications'
  },
  {
    icon: Shield, title: 'Security Settings', color: 'red',
    description: 'Password policies, two-factor authentication, and session management.',
    to: '/settings/security'
  },
  {
    icon: SettingsIcon, title: 'System Preferences', color: 'green',
    description: 'Theme, language, date/time formats, and application preferences.',
    to: '/settings/preferences'
  },
  {
    icon: HardDrive, title: 'Backup & Restore', color: 'teal',
    description: 'Create system backups, schedule automatic backups, and restore data.',
    to: '/settings/backup'
  },
];

const colors = {
  blue: { bg: '#EEF3FF', color: '#1554EF' },
  purple: { bg: '#FAF5FF', color: '#7C3AED' },
  orange: { bg: '#FFF7ED', color: '#EA580C' },
  red: { bg: '#F1F5F9', color: '#64748B' },
  green: { bg: '#F5F3FF', color: '#7C3AED' },
  teal: { bg: '#F0FDFA', color: '#0D9488' },
};

export default function Settings() {
  const navigate = useNavigate();

  return (
    <div className="page-content">
      <div className="page-header">
        <div className="page-header__left">
          <h1 className="page-header__title">Settings</h1>
          <p className="page-header__subtitle">Configure and manage your hospital portal settings</p>
        </div>
      </div>

      <div className="settings-grid">
        {settingsCards.map((card) => {
          const c = colors[card.color];
          return (
            <div key={card.title} className="settings-card" onClick={() => navigate(card.to)}>
              <div className="settings-card__icon-wrap" style={{ background: c.bg, color: c.color }}>
                <card.icon size={22} strokeWidth={2} />
              </div>
              <div className="settings-card__content">
                <div className="settings-card__title">{card.title}</div>
                <div className="settings-card__description">{card.description}</div>
              </div>
              <ChevronRight size={16} className="settings-card__arrow" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
