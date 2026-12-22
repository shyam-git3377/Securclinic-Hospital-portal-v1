import React from 'react';

export default function InputField({
  label,
  required = false,
  icon,
  placeholder,
  type = 'text',
  value,
  onChange,
  error,
  id,
  name,
  autoComplete,
}) {
  const fieldId = id || name || label?.replace(/\s+/g, '-').toLowerCase();

  return (
    <div className="input-group">
      {label && (
        <label className="input-group__label" htmlFor={fieldId}>
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      <div className="input-wrapper">
        {icon && <span className="input-wrapper__icon">{icon}</span>}
        <input
          id={fieldId}
          type={type}
          name={name}
          className={`input-wrapper__field${error ? ' input-wrapper__field--error' : ''}`}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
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
