import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function PasswordField({
  label,
  required = false,
  placeholder,
  value,
  onChange,
  error,
  id,
  name,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);
  const fieldId = id || name || 'password';

  return (
    <div className="input-group">
      {label && (
        <label className="input-group__label" htmlFor={fieldId}>
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      <div className="input-wrapper">
        <span className="input-wrapper__icon">
          <Lock />
        </span>
        <input
          id={fieldId}
          type={visible ? 'text' : 'password'}
          name={name}
          className={`input-wrapper__field${error ? ' input-wrapper__field--error' : ''}`}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : undefined}
        />
        <button
          type="button"
          className="input-wrapper__action"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          {visible ? <EyeOff /> : <Eye />}
        </button>
      </div>
      {error && (
        <div className="field-error" id={`${fieldId}-error`} role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
