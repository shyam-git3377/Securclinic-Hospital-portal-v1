import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Modern Circular Sliding Pagination Component
 * - Shows at most 3 visible page numbers at a time (e.g. 1, 2, 3)
 * - Slides smoothly to subsequent pages when navigating forward or backward
 * - Completely circular design with interactive hover & active elevation
 */
export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems,
  itemsPerPage,
  onPageChange,
  showInfo = true
}) {
  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages);

  // Compute sliding window of max 3 visible pages
  const getVisiblePages = () => {
    if (safeTotalPages <= 3) {
      return Array.from({ length: safeTotalPages }, (_, i) => i + 1);
    }
    if (safeCurrentPage <= 2) {
      return [1, 2, 3];
    }
    if (safeCurrentPage >= safeTotalPages - 1) {
      return [safeTotalPages - 2, safeTotalPages - 1, safeTotalPages];
    }
    return [safeCurrentPage - 1, safeCurrentPage, safeCurrentPage + 1];
  };

  const visiblePages = getVisiblePages();

  const startItem = totalItems !== undefined && itemsPerPage !== undefined
    ? (safeCurrentPage - 1) * itemsPerPage + 1
    : null;
  const endItem = totalItems !== undefined && itemsPerPage !== undefined
    ? Math.min(safeCurrentPage * itemsPerPage, totalItems)
    : null;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      {showInfo && totalItems !== undefined && (
        <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>
          Showing <strong style={{ color: '#0F172A' }}>{totalItems === 0 ? 0 : startItem}</strong> to{' '}
          <strong style={{ color: '#0F172A' }}>{endItem}</strong> of{' '}
          <strong style={{ color: '#0F172A' }}>{totalItems}</strong> entries
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, userSelect: 'none' }}>
        {/* Previous Button */}
        <button
          type="button"
          disabled={safeCurrentPage <= 1}
          onClick={() => onPageChange(safeCurrentPage - 1)}
          className="page-btn"
          title="Previous Page"
          aria-label="Previous Page"
          style={{ width: 32, height: 32, borderRadius: '50%' }}
        >
          <ChevronLeft size={14} strokeWidth={2.4} />
        </button>

        {/* Visible 3 Page Numbers (Sliding Window) */}
        {visiblePages.map(page => {
          const isActive = page === safeCurrentPage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={`page-btn ${isActive ? 'page-btn--active' : ''}`}
              title={`Page ${page}`}
              aria-current={isActive ? 'page' : undefined}
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                fontWeight: isActive ? 800 : 600
              }}
            >
              {page}
            </button>
          );
        })}

        {/* Next Button */}
        <button
          type="button"
          disabled={safeCurrentPage >= safeTotalPages}
          onClick={() => onPageChange(safeCurrentPage + 1)}
          className="page-btn"
          title="Next Page"
          aria-label="Next Page"
          style={{ width: 32, height: 32, borderRadius: '50%' }}
        >
          <ChevronRight size={14} strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}
