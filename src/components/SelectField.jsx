import React from 'react';
import SelectDropdown from './ui/SelectDropdown';

export default function SelectField({
  label,
  required = false,
  icon,
  placeholder = 'Select',
  value,
  onChange,
  options = [],
  error,
  id,
  name,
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
      <div style={{ position: 'relative' }}>
        <SelectDropdown
          id={fieldId}
          name={name}
          icon={icon}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          options={options}
          error={!!error}
          size="medium"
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
