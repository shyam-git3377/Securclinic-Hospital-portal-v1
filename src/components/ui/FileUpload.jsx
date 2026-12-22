import React, { useState, useRef } from 'react';
import { Upload, X, FileText } from 'lucide-react';

export default function FileUpload({ onFileSelect, accept = '.pdf,.jpg,.jpeg,.png', maxSizeMB = 10, label }) {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (f.size > maxSizeMB * 1024 * 1024) {
      alert(`File size must be less than ${maxSizeMB}MB`);
      return;
    }
    setFile(f);
    onFileSelect?.(f);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setFile(null);
    onFileSelect?.(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      {file ? (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
          background: '#F0F5FF', border: '1.5px solid #C7D7FF', borderRadius: 10
        }}>
          <div style={{ width: 38, height: 38, background: '#EEF3FF', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1554EF', flexShrink: 0 }}>
            <FileText size={18} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0B1460', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</div>
            <div style={{ fontSize: 12, color: '#6574A6', marginTop: 2 }}>{(file.size / 1024).toFixed(1)} KB</div>
          </div>
          <button onClick={removeFile} style={{ color: '#64748B', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 6, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <X size={14} />
          </button>
        </div>
      ) : (
        <div
          className={`file-upload ${dragging ? 'file-upload--dragging' : ''}`}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          aria-label={label || 'Upload file'}
        >
          <div className="file-upload__icon">
            <Upload size={22} />
          </div>
          <div>
            <div className="file-upload__title">
              Drag & drop file here <span style={{ color: '#8896BF' }}>or</span>{' '}
              <span style={{ color: '#1554EF', fontWeight: 700 }}>Browse File</span>
            </div>
            <div className="file-upload__subtitle">
              Supported formats: PDF, JPG, PNG · Maximum size: {maxSizeMB}MB
            </div>
          </div>
          <div className="file-upload__formats">
            {['PDF', 'JPG', 'PNG'].map(f => (
              <span key={f} className="file-upload__format-tag">{f}</span>
            ))}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            style={{ display: 'none' }}
            onChange={e => handleFile(e.target.files[0])}
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
}
