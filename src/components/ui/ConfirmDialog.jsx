import React from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Delete', confirmVariant = 'danger', loading }) {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal modal--sm">
        <div className="modal__body">
          <div className="confirm-dialog">
            <div className={`confirm-dialog__icon confirm-dialog__icon--${confirmVariant}`}>
              {confirmVariant === 'danger' ? <Trash2 size={26} /> : <AlertTriangle size={26} />}
            </div>
            <div className="confirm-dialog__title">{title || 'Are you sure?'}</div>
            <p className="confirm-dialog__message">{message || 'This action cannot be undone.'}</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 24 }}>
              <button className="btn btn--secondary" onClick={onClose} disabled={loading}>Cancel</button>
              <button
                className={`btn btn--${confirmVariant}`}
                onClick={onConfirm}
                disabled={loading}
              >
                {loading ? 'Please wait...' : confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
