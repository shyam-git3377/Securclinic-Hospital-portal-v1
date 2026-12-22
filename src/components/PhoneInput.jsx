import React from 'react';
import { Phone, ChevronDown } from 'lucide-react';

export default function PhoneInput({
  label,
  required = false,
  value,
  onChange,
  error,
  id,
  name,
}) {
  const fieldId = id || name || 'mobile-number';

  return (
    <div className="input-group">
      {label && (
        <label className="input-group__label" htmlFor={fieldId}>
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      <div className={`phone-input${error ? ' input-wrapper__field--error' : ''}`}>
        <div className="phone-input__prefix" aria-label="Country code">
          <span className="phone-input__prefix-icon">
            <Phone />
          </span>
          <span className="phone-input__flag" role="img" aria-label="India flag">🇮🇳</span>
          <span className="phone-input__code">+91</span>
          <span className="phone-input__chevron">
            <ChevronDown />
          </span>
        </div>
        <input
          id={fieldId}
          type="tel"
          name={name}
          className="phone-input__field"
          placeholder="Enter mobile number"
          value={value}
          onChange={onChange}
          maxLength={10}
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : undefined}
        />
      </div>
      {error && (
        <div className="field-error" id={`${fieldId}-error`} role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
