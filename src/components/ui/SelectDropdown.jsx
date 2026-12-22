import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search, X } from 'lucide-react';

/**
 * Modern Cloud-Overlay SelectDropdown Component
 * - Separate top trigger box with clean curves and independent border
 * - True floating overlay rendered directly to document.body via createPortal
 * - Cannot be cut or clipped by any card or parent scroll container
 * - Cloud-type glassmorphic blend at top of the dropdown
 * - Unique smooth cloud float animation
 * - Smart search filter (only for long lists > 10 items)
 */
export default function SelectDropdown({
  value,
  onChange,
  options = [],
  children,
  placeholder = 'Select an option',
  disabled = false,
  name,
  id,
  pill = false,
  style = {},
  className = '',
  dropdownStyle = {},
  searchable = null,
  size = 'medium', // 'small' | 'medium' | 'large'
  error = false,
  icon = null
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0, openUpwards: false });

  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const listRef = useRef(null);
  const searchInputRef = useRef(null);

  const [scrollInfo, setScrollInfo] = useState({
    isScrollable: false,
    scrollProgress: 0,
    canScrollDown: false
  });
  const [hasUserScrolled, setHasUserScrolled] = useState(false);

  // Normalize options from either options prop or children <option> tags
  const normalizedOptions = useMemo(() => {
    if (options && options.length > 0) {
      return options.map(opt => {
        if (typeof opt === 'object' && opt !== null) {
          return {
            value: opt.value !== undefined ? opt.value : opt.label,
            label: opt.label !== undefined ? opt.label : String(opt.value),
            sublabel: opt.sublabel || null,
            disabled: !!opt.disabled
          };
        }
        return {
          value: opt,
          label: String(opt),
          sublabel: null,
          disabled: false
        };
      });
    }

    if (children) {
      const parsed = [];
      React.Children.forEach(children, child => {
        if (React.isValidElement(child) && child.type === 'option') {
          parsed.push({
            value: child.props.value !== undefined ? child.props.value : child.props.children,
            label: child.props.children || child.props.value,
            sublabel: null,
            disabled: !!child.props.disabled
          });
        }
      });
      return parsed;
    }

    return [];
  }, [options, children]);

  // Find currently selected option
  const selectedOption = useMemo(() => {
    return normalizedOptions.find(opt => String(opt.value) === String(value));
  }, [normalizedOptions, value]);

  // Auto-enable search only for lists with MORE than 10 options (e.g. Doctors) unless explicitly specified
  const isSearchable = searchable !== null ? searchable : normalizedOptions.length > 10;

  // Filtered options based on search term
  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return normalizedOptions;
    const term = searchTerm.toLowerCase();
    return normalizedOptions.filter(opt =>
      String(opt.label).toLowerCase().includes(term) ||
      (opt.sublabel && String(opt.sublabel).toLowerCase().includes(term))
    );
  }, [normalizedOptions, searchTerm]);

  // Position calculation for true floating overlay (never gets clipped by parent cards)
  const updatePosition = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const openUpwards = spaceBelow < 220 && spaceAbove > spaceBelow;

      setCoords({
        top: openUpwards ? rect.top - 6 : rect.bottom + 6,
        left: rect.left,
        width: rect.width,
        openUpwards
      });
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    const handleScrollOrResize = () => {
      updatePosition();
    };

    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen]);

  // Monitor scrollability when menu opens or options change
  useEffect(() => {
    if (!isOpen) {
      setHasUserScrolled(false);
      return;
    }

    const checkScrollability = () => {
      if (listRef.current) {
        const { scrollHeight, clientHeight, scrollTop } = listRef.current;
        const isScrollable = scrollHeight > clientHeight + 4;
        const maxScroll = Math.max(1, scrollHeight - clientHeight);
        const scrollProgress = Math.min(1, Math.max(0, scrollTop / maxScroll));
        const canScrollDown = isScrollable && scrollTop < maxScroll - 4;
        setScrollInfo({ isScrollable, scrollProgress, canScrollDown });
      }
    };

    const timer = setTimeout(checkScrollability, 30);
    return () => clearTimeout(timer);
  }, [isOpen, filteredOptions]);

  const handleOptionsScroll = (e) => {
    const { scrollHeight, clientHeight, scrollTop } = e.currentTarget;
    const maxScroll = Math.max(1, scrollHeight - clientHeight);
    const scrollProgress = Math.min(1, Math.max(0, scrollTop / maxScroll));
    const canScrollDown = scrollTop < maxScroll - 4;
    setHasUserScrolled(true);
    setScrollInfo({ isScrollable: true, scrollProgress, canScrollDown });
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target) &&
        menuRef.current && !menuRef.current.contains(e.target)
      ) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Focus search input when opened
  useEffect(() => {
    if (isOpen && isSearchable && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, isSearchable]);

  const handleSelect = (option) => {
    if (option.disabled) return;

    if (onChange) {
      const syntheticEvent = {
        target: {
          name: name || id,
          value: option.value
        }
      };
      onChange(syntheticEvent, option.value);
    }

    setIsOpen(false);
    setSearchTerm('');
  };

  const handleToggle = () => {
    if (disabled) return;
    setIsOpen(prev => !prev);
    if (isOpen) setSearchTerm('');
  };

  // Base sizing
  const sizeStyles = {
    small: {
      padding: pill ? '5px 12px' : '6px 12px',
      fontSize: 12,
      minHeight: 32
    },
    medium: {
      padding: pill ? '7px 16px' : '8px 14px',
      fontSize: 13,
      minHeight: 38
    },
    large: {
      padding: pill ? '9px 18px' : '10px 16px',
      fontSize: 14,
      minHeight: 44
    }
  }[size] || sizeStyles.medium;

  const baseRadius = pill ? 9999 : 12;

  return (
    <div
      className={`custom-select-container ${className}`}
      style={{
        position: 'relative',
        display: 'inline-block',
        width: '100%',
        userSelect: 'none',
        fontFamily: 'inherit',
        ...style
      }}
    >
      {/* Stand-Alone Separate Top Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        id={id}
        name={name}
        disabled={disabled}
        onClick={handleToggle}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          background: disabled ? '#F8FAFC' : '#FFFFFF',
          border: isOpen
            ? '1px solid #1468EA'
            : error
              ? '1px solid #EF4444'
              : '1px solid #CBD5E1',
          borderRadius: `${baseRadius}px`, // Always separate & fully curved on all sides
          boxShadow: isOpen
            ? '0 0 0 3px rgba(20, 104, 234, 0.12)'
            : 'none',
          cursor: disabled ? 'not-allowed' : 'pointer',
          color: selectedOption && selectedOption.value !== '' ? '#0F172A' : '#64748B',
          fontWeight: selectedOption && selectedOption.value !== '' ? 600 : 500,
          outline: 'none',
          boxSizing: 'border-box',
          position: 'relative',
          transition: 'all 160ms cubic-bezier(0.16, 1, 0.3, 1)',
          ...sizeStyles
        }}
        onMouseEnter={e => {
          if (!disabled && !isOpen) {
            e.currentTarget.style.borderColor = '#BFDBFE';
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(20, 104, 234, 0.08)';
          }
        }}
        onMouseLeave={e => {
          if (!disabled && !isOpen) {
            e.currentTarget.style.borderColor = error ? '#EF4444' : '#E2E8F0';
            e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.04)';
          }
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden', flex: 1 }}>
          {icon && (
            <span style={{ display: 'inline-flex', alignItems: 'center', color: '#64748B', flexShrink: 0 }}>
              {icon}
            </span>
          )}
          <span
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              textAlign: 'left',
              flex: 1
            }}
          >
            {selectedOption && selectedOption.value !== ''
              ? selectedOption.label
              : placeholder}
          </span>
        </div>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            color: isOpen ? '#1468EA' : '#64748B',
            flexShrink: 0
          }}
        >
          <ChevronDown size={15} strokeWidth={2.4} />
        </span>
      </button>

      {/* Floating Cloud Overlay Portal: Cannot be cut off by parent cards/containers */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          ref={menuRef}
          role="listbox"
          style={{
            position: 'fixed',
            top: coords.openUpwards ? 'auto' : `${coords.top}px`,
            bottom: coords.openUpwards ? `${window.innerHeight - coords.top}px` : 'auto',
            left: `${coords.left}px`,
            width: `${coords.width}px`,
            background: 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1.5px solid rgba(191, 219, 254, 0.9)',
            borderRadius: 16,
            boxShadow: '0 20px 48px -6px rgba(20, 104, 234, 0.18), 0 10px 22px -4px rgba(15, 23, 42, 0.08), 0 0 0 1px rgba(20, 104, 234, 0.06)',
            zIndex: 999999,
            overflow: 'hidden',
            animation: `${coords.openUpwards ? 'dropdownCloudFloatUp' : 'dropdownCloudFloat'} 220ms cubic-bezier(0.16, 1, 0.3, 1) forwards`,
            boxSizing: 'border-box',
            ...dropdownStyle
          }}
        >
          {/* Cloud-Type Top Blend Header Highlight */}
          <div
            style={{
              height: 5,
              width: '100%',
              background: 'linear-gradient(180deg, rgba(219, 234, 254, 0.9) 0%, rgba(255, 255, 255, 0) 100%)',
              pointerEvents: 'none'
            }}
          />

          {/* Optional Search Bar for Long Lists Only */}
          {isSearchable && (
            <div
              style={{
                padding: '8px 10px',
                borderBottom: '1px solid #F1F5F9',
                background: 'rgba(248, 250, 252, 0.85)'
              }}
            >
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <Search
                  size={13}
                  color="#64748B"
                  style={{
                    position: 'absolute',
                    left: 9,
                    pointerEvents: 'none'
                  }}
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search options..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  onClick={e => e.stopPropagation()}
                  style={{
                    width: '100%',
                    padding: '5px 26px 5px 28px',
                    fontSize: 12,
                    borderRadius: 9999,
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    color: '#0F172A',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  onFocus={e => e.currentTarget.style.borderColor = '#1468EA'}
                  onBlur={e => e.currentTarget.style.borderColor = '#CBD5E1'}
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSearchTerm('');
                      searchInputRef.current?.focus();
                    }}
                    style={{
                      position: 'absolute',
                      right: 6,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#94A3B8',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 2
                    }}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Options List Relative Container */}
          <div style={{ position: 'relative' }}>
            <div
              ref={listRef}
              onScroll={handleOptionsScroll}
              className="custom-dropdown-options-scroll"
              style={{
                maxHeight: 220,
                overflowY: 'auto',
                padding: scrollInfo.isScrollable ? '6px 14px 6px 6px' : '6px'
              }}
            >
            {filteredOptions.length === 0 ? (
              <div
                style={{
                  padding: '14px 12px',
                  textAlign: 'center',
                  fontSize: 12.5,
                  color: '#94A3B8',
                  fontWeight: 500
                }}
              >
                No matching options found
              </div>
            ) : (
              filteredOptions.map((opt, index) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <div
                    key={`${opt.value}-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 10,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      fontSize: 13,
                      fontWeight: isSelected ? 700 : 500,
                      color: isSelected ? '#1468EA' : '#334155',
                      background: isSelected ? '#EFF6FF' : 'transparent',
                      cursor: opt.disabled ? 'not-allowed' : 'pointer',
                      opacity: opt.disabled ? 0.45 : 1,
                      transition: 'all 140ms ease',
                      marginBottom: 2
                    }}
                    onMouseEnter={e => {
                      if (!opt.disabled) {
                        e.currentTarget.style.background = isSelected ? '#DBEAFE' : '#F8FAFC';
                        e.currentTarget.style.color = '#1468EA';
                        e.currentTarget.style.transform = 'translateX(2px)';
                      }
                    }}
                    onMouseLeave={e => {
                      if (!opt.disabled) {
                        e.currentTarget.style.background = isSelected ? '#EFF6FF' : 'transparent';
                        e.currentTarget.style.color = isSelected ? '#1468EA' : '#334155';
                        e.currentTarget.style.transform = 'translateX(0)';
                      }
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {opt.label}
                      </span>
                      {opt.sublabel && (
                        <span style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
                          {opt.sublabel}
                        </span>
                      )}
                    </div>

                    {isSelected && (
                      <span
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: '#1468EA',
                          color: '#FFFFFF',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <Check size={11} strokeWidth={3} />
                      </span>
                    )}
                  </div>
                );
              })
            )}
            </div>

            {/* Custom Animated Side Scroll Dot Track (Replaces harsh gray browser line) */}
            {scrollInfo.isScrollable && (
              <div
                style={{
                  position: 'absolute',
                  top: 8,
                  bottom: 8,
                  right: 5,
                  width: 4,
                  pointerEvents: 'none',
                  zIndex: 15,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                {/* Subtle Slim Track Rail */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(226, 232, 240, 0.55)',
                    borderRadius: 9999
                  }}
                />

                {/* Animated Floating Capsule Dot */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    width: 4,
                    height: 22,
                    borderRadius: 9999,
                    background: 'linear-gradient(180deg, #1468EA 0%, #38BDF8 100%)',
                    boxShadow: '0 1px 5px rgba(20, 104, 234, 0.45)',
                    transform: `translateY(${scrollInfo.scrollProgress * (220 - 16 - 22)}px)`,
                    transition: hasUserScrolled ? 'transform 60ms linear' : 'none',
                    animation: !hasUserScrolled ? 'scrollDotGlideHint 1.8s cubic-bezier(0.16, 1, 0.3, 1) infinite' : 'none'
                  }}
                />

                {/* Pulsing bottom dot indicating more below */}
                {scrollInfo.canScrollDown && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: -2,
                      width: 4,
                      height: 4,
                      borderRadius: '50%',
                      background: '#1468EA',
                      animation: 'scrollPulseDot 1.4s infinite ease-in-out'
                    }}
                  />
                )}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
