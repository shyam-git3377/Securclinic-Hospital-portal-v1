import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function PrimaryButton({
  children,
  onClick,
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  style = {},
  showArrow = true,
}) {
  return (
    <button
      type={type}
      style={style}
      className={`btn-primary${loading ? ' btn-primary--loading' : ''} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <span className="spinner" aria-label="Loading"></span>
      ) : (
        <>
          <span>{children}</span>
          {showArrow && <ChevronRight size={18} strokeWidth={2.5} />}
        </>
      )}
    </button>
  );
}
