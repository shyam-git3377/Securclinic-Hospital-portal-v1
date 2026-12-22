import React from 'react';

export default function ToggleSwitch({ checked, onChange, label, id }) {
  return (
    <label className="toggle" htmlFor={id} style={{ cursor: 'pointer' }}>
      <div
        className={`toggle__track ${checked ? 'toggle__track--on' : ''}`}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange?.(!checked)}
        tabIndex={0}
        onKeyDown={e => (e.key === ' ' || e.key === 'Enter') && onChange?.(!checked)}
        id={id}
      >
        <div className="toggle__thumb" />
      </div>
      {label && <span className="toggle__label">{label}</span>}
    </label>
  );
}
