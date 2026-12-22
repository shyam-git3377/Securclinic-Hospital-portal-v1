import React from 'react';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

export default function Toast({ toasts, onRemove }) {
  return (
    <div className="toast-container">
      {toasts.map(toast => {
        const Icon = icons[toast.type] || Info;
        return (
          <div key={toast.id} className={`toast toast--${toast.type}`} role="alert">
            <div className="toast__icon">
              <Icon size={16} strokeWidth={2.5} />
            </div>
            <div className="toast__content">
              {toast.title && <div className="toast__title">{toast.title}</div>}
              {toast.message && <div className="toast__message">{toast.message}</div>}
            </div>
            <button className="toast__close" onClick={() => onRemove(toast.id)} aria-label="Close notification">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
