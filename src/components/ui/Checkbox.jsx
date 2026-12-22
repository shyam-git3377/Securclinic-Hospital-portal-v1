import React from 'react';
import { Check } from 'lucide-react';

export default function Checkbox({ checked, onChange, label, id, disabled }) {
  return (
    <label className="checkbox-group" htmlFor={id} style={{ cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1 }}>
      <div
        className={`checkbox ${checked ? 'checkbox--checked' : ''}`}
        role="checkbox"
        aria-checked={checked}
        tabIndex={disabled ? -1 : 0}
        id={id}
        onClick={() => !disabled && onChange?.(!checked)}
        onKeyDown={e => !disabled && (e.key === ' ' || e.key === 'Enter') && onChange?.(!checked)}
      >
        {checked && <Check size={11} strokeWidth={3} />}
      </div>
      {label && <span className="checkbox__label">{label}</span>}
    </label>
  );
}
