import React, { useRef } from 'react';
import { CloudUpload, FileText } from 'lucide-react';

export function LogoUpload({ file, onFileChange, error }) {
  const inputRef = useRef(null);

  const handleClick = () => inputRef.current?.click();

  const handleChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      const maxSize = 2 * 1024 * 1024; // 2MB
      const allowed = ['image/jpeg', 'image/png', 'image/svg+xml'];
      if (!allowed.includes(selected.type)) {
        onFileChange(null, 'Only JPG, PNG, or SVG files are allowed.');
        return;
      }
      if (selected.size > maxSize) {
        onFileChange(null, 'File size must be less than 2MB.');
        return;
      }
      onFileChange(selected, null);
    }
  };

  return (
    <div className="input-group">
      <label className="input-group__label">Hospital Logo (Optional)</label>
      <div className="upload-box" onClick={handleClick} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick(); }}
        aria-label="Upload hospital logo"
      >
        <div className="upload-box__icon">
          <CloudUpload />
        </div>
        <div className="upload-box__text">
          <div className="upload-box__title">Upload Logo</div>
          <div className="upload-box__hint">JPG, PNG or SVG (Max 2MB)</div>
          {file && <div className="upload-box__filename">{file.name}</div>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.svg"
        onChange={handleChange}
        style={{ display: 'none' }}
        aria-hidden="true"
      />
      {error && (
        <div className="field-error" role="alert">{error}</div>
      )}
    </div>
  );
}

export function DocumentUpload({ files, onFilesChange, error }) {
  const inputRef = useRef(null);

  const handleClick = () => inputRef.current?.click();

  const handleChange = (e) => {
    const selected = Array.from(e.target.files || []);
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];

    for (const f of selected) {
      if (!allowed.includes(f.type)) {
        onFilesChange([], 'Only PDF, JPG, or PNG files are allowed.');
        return;
      }
      if (f.size > maxSize) {
        onFilesChange([], 'File size must be less than 5MB.');
        return;
      }
    }
    onFilesChange(selected, null);
  };

  return (
    <div className="input-group">
      <label className="section-label">Documents (Optional)</label>
      <div className="section-sublabel">You can upload these documents later from settings.</div>
      <div className="upload-doc" onClick={handleClick} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick(); }}
        aria-label="Upload documents"
      >
        <div className="upload-doc__left">
          <span className="upload-doc__icon">
            <FileText />
          </span>
          <div className="upload-doc__text">
            <span>Upload Documents </span>
            <span className="upload-doc__text-hint">(License, Registration, etc)</span>
          </div>
        </div>
        <div className="upload-doc__right">
          <span className="upload-doc__size">Max 5MB</span>
          <span className="upload-doc__btn">Upload File</span>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        multiple
        onChange={handleChange}
        style={{ display: 'none' }}
        aria-hidden="true"
      />
      {files && files.length > 0 && (
        <div style={{ marginTop: '6px', fontSize: '12px', color: 'var(--primary-blue)' }}>
          {files.map((f, i) => <div key={i}>{f.name}</div>)}
        </div>
      )}
      {error && (
        <div className="field-error" role="alert">{error}</div>
      )}
    </div>
  );
}
