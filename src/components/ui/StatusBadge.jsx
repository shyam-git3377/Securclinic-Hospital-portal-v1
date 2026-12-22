import React from 'react';

const variants = {
  active: 'badge--active',
  success: 'badge--success',
  inactive: 'badge--inactive',
  pending: 'badge--pending',
  cancelled: 'badge--cancelled',
  danger: 'badge--danger',
  blue: 'badge--blue',
  info: 'badge--info',
  purple: 'badge--purple',
};

export default function StatusBadge({ status, label, dot = true }) {
  const key = status?.toLowerCase();
  const cls = variants[key] || 'badge--info';
  const displayLabel = label || status;
  return (
    <span className={`badge ${cls} ${dot ? 'badge--dot' : ''}`}>
      {displayLabel}
    </span>
  );
}
