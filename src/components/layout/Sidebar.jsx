import React, { useRef, useState, useEffect, useLayoutEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, UserPlus, Calendar, FileText, CalendarDays,
  Sparkles, BarChart3, Building2, Settings, Stethoscope,
  HeartPulse, Shield, ChevronLeft, ChevronRight
} from 'lucide-react';

const navItems = [
  {
    section: null,
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard' },
      { label: 'Registration', icon: UserPlus, to: '/registration' },
      { label: 'Appointments', icon: Calendar, to: '/appointments' },
      { label: 'Patient History', icon: FileText, to: '/patient-history' },
      { label: 'All Appointments', icon: CalendarDays, to: '/all-appointments' },
    ]
  },
  {
    section: 'AI & Intelligence',
    items: [
      { label: 'AI Agents', icon: Sparkles, to: '/ai-agents', badge: 'New' },
    ]
  },
  {
    section: 'Management',
    items: [
      { label: 'Insights', icon: BarChart3, to: '/insights' },
      { label: 'Doctors Profile', icon: Stethoscope, to: '/doctors' },
      { label: 'Departments', icon: Building2, to: '/departments' },
      { label: 'Settings', icon: Settings, to: '/settings' },
    ]
  },
];

export default function Sidebar({ isOpen, onClose, isCollapsed, onToggleCollapse }) {
  const location = useLocation();
  const navigate = useNavigate();
  const navRef = useRef(null);
  const itemRefs = useRef({});

  const [lineStyle, setLineStyle] = useState({
    top: 0,
    left: 10,
    height: 26,
    opacity: 0,
    ready: false
  });

  const isActive = (to) => {
    if (to === '/settings') {
      return location.pathname === '/settings' || location.pathname.startsWith('/settings/');
    }
    if (to === '/patient-history') {
      return location.pathname === '/patient-history' || location.pathname.startsWith('/patient-records') || location.pathname.startsWith('/patient_history');
    }
    if (to === '/doctors') {
      return location.pathname === '/doctors' || location.pathname.startsWith('/doctors/');
    }
    if (to === '/departments') {
      return location.pathname === '/departments' || location.pathname.startsWith('/departments/');
    }
    return location.pathname === to || location.pathname.startsWith(to + '/');
  };

  const updateIndicator = (targetPath = null) => {
    const allItems = navItems.flatMap(g => g.items);
    const activeItem = allItems.find(item => {
      if (targetPath) return item.to === targetPath;
      return isActive(item.to);
    });

    if (!activeItem) {
      setLineStyle(prev => ({ ...prev, opacity: 0 }));
      return;
    }

    const el = itemRefs.current[activeItem.to];
    const navEl = navRef.current;
    if (el && navEl) {
      const elRect = el.getBoundingClientRect();
      const navRect = navEl.getBoundingClientRect();
      const relativeTop = elRect.top - navRect.top + navEl.scrollTop;
      const itemHeight = elRect.height;
      const indicatorHeight = Math.round(itemHeight * 0.64);
      const indicatorTop = Math.round(relativeTop + (itemHeight - indicatorHeight) / 2);
      const indicatorLeft = Math.round(elRect.left - navRect.left + navEl.scrollLeft);

      setLineStyle({
        top: indicatorTop,
        left: indicatorLeft,
        height: indicatorHeight,
        opacity: 1,
        ready: true
      });
    }
  };

  useLayoutEffect(() => {
    const timer = setTimeout(() => {
      updateIndicator();
    }, 15);
    return () => clearTimeout(timer);
  }, [location.pathname, isCollapsed]);

  useEffect(() => {
    const handleResize = () => updateIndicator();
    window.addEventListener('resize', handleResize);
    const navEl = navRef.current;
    if (navEl) {
      navEl.addEventListener('scroll', handleResize, { passive: true });
    }
    return () => {
      window.removeEventListener('resize', handleResize);
      if (navEl) navEl.removeEventListener('scroll', handleResize);
    };
  }, [isCollapsed]);

  const handleItemClick = (to) => {
    updateIndicator(to);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 99 }}
          onClick={onClose}
        />
      )}

      <nav className={`sidebar ${isOpen ? 'sidebar--open' : ''} ${isCollapsed ? 'sidebar--collapsed' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar__brand" style={{ display: 'flex', alignItems: 'center', justifyContent: isCollapsed ? 'center' : 'space-between', padding: isCollapsed ? '14px 10px' : '14px 18px', height: 68, boxSizing: 'border-box', position: 'relative' }}>
          <div
            className="brand-logo"
            style={{ cursor: isCollapsed ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: isCollapsed ? 'center' : 'flex-start', flex: 1, minWidth: 0 }}
          >
            {isCollapsed ? (
              <div
                className="collapsed-logo-hover-box"
                onClick={onToggleCollapse}
                title="Click to expand sidebar"
              >
                {/* Always Visible Logo Icon */}
                <img
                  src="/securclinic-icon.png"
                  alt="SECURCLINIC Icon"
                  className="collapsed-logo-img"
                />

                {/* Hover Expand Arrow Overlay (Light Blue Circle Badge matching Picture 1) */}
                <div className="collapsed-logo-arrow-overlay">
                  <ChevronRight size={17} strokeWidth={2.5} color="#1468EA" />
                </div>
              </div>
            ) : (
              <img
                src="/securclinic-logo.png"
                alt="SECURCLINIC"
                onClick={() => navigate('/dashboard')}
                title="Go to Dashboard"
                style={{
                  height: 44, width: 'auto', maxWidth: 185,
                  objectFit: 'contain', display: 'block',
                  transform: 'scale(1.18)', transformOrigin: 'left center',
                  cursor: 'pointer'
                }}
              />
            )}
          </div>

          {/* Collapse Toggle Button (Visible only in expanded mode) */}
          {!isCollapsed && (
            <button
              onClick={onToggleCollapse}
              className="sidebar__toggle-btn"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft size={15} />
            </button>
          )}
        </div>

        {/* Navigation List */}
        <div className="sidebar__nav" ref={navRef}>
          {/* Smoothly Gliding Animated Active Line */}
          <span
            className={`sidebar-gliding-active-line ${lineStyle.ready ? 'sidebar-gliding-active-line--ready' : ''}`}
            style={{
              transform: `translate3d(0, ${lineStyle.top}px, 0)`,
              left: `${lineStyle.left}px`,
              height: `${lineStyle.height}px`,
              opacity: lineStyle.opacity,
            }}
          />

          {navItems.map((group, gi) => (
            <div key={gi} className="sidebar__section">
              {group.section && (
                <>
                  <div className="sidebar__divider" />
                  {!isCollapsed && <div className="sidebar__section-label">{group.section}</div>}
                </>
              )}
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  ref={(el) => { if (el) itemRefs.current[item.to] = el; }}
                  to={item.to}
                  className={`nav-item ${isActive(item.to) ? 'nav-item--active' : ''}`}
                  onClick={() => handleItemClick(item.to)}
                  title={isCollapsed ? item.label : undefined}
                  style={{ textDecoration: 'none' }}
                >
                  <span className="nav-item__icon">
                    <item.icon size={17} strokeWidth={2} />
                  </span>
                  {!isCollapsed && <span className="nav-item__label">{item.label}</span>}
                  {item.badge && (
                    <span className="nav-item__badge">{item.badge}</span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </div>

        {/* Footer Brand Card (SecurClinic — Trusted. Secure. Smarter.) */}
        <div className="sidebar__footer">
          {isCollapsed ? (
            /* Collapsed: just a simple clean circle with shield — no nested boxes */
            <div
              title="SecurClinic — Trusted. Secure. Smarter."
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'linear-gradient(145deg, #EFF6FF 0%, #DBEAFE 100%)',
                border: '1.5px solid #BFDBFE',
                boxShadow: '0 2px 8px rgba(20, 104, 234, 0.10)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                cursor: 'default',
                userSelect: 'none',
                flexShrink: 0
              }}
            >
              <Shield size={18} strokeWidth={2.3} color="#1468EA" fill="rgba(20, 104, 234, 0.10)" />
            </div>
          ) : (
            /* Expanded: full brand card with name and slogan */
            <div
              className="sidebar-brand-card"
              title="SecurClinic — Trusted. Secure. Smarter."
              style={{
                position: 'relative',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFD 55%, #EDF4FE 100%)',
                border: '1px solid #DCE7F6',
                borderRadius: 12,
                padding: '7px 10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: 9,
                boxShadow: '0 2px 10px rgba(20, 104, 234, 0.05)',
                overflow: 'hidden',
                cursor: 'default',
                userSelect: 'none',
                transition: 'all 200ms ease'
              }}
            >
              {/* Organic Bottom-Right Light Blue Wave Accent */}
              <svg
                style={{ position: 'absolute', right: -2, bottom: -2, width: '55%', height: '100%', pointerEvents: 'none', zIndex: 0 }}
                viewBox="0 0 130 65"
                preserveAspectRatio="none"
              >
                <path
                  d="M 0,65 Q 40,60 65,40 T 130,22 L 130,65 Z"
                  fill="url(#sidebarWaveGrad)"
                  opacity="0.45"
                />
                <defs>
                  <linearGradient id="sidebarWaveGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#EFF6FF" stopOpacity="0.2" />
                    <stop offset="60%" stopColor="#DBEAFE" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#BFDBFE" stopOpacity="0.9" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Squircle Blue Shield Icon Box */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 1,
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  background: 'linear-gradient(145deg, #EFF6FF 0%, #DBEAFE 100%)',
                  border: '1px solid #BFDBFE',
                  boxShadow: 'inset 0 1px 2px rgba(255, 255, 255, 0.9), 0 2px 6px rgba(20, 104, 234, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Shield size={17} strokeWidth={2.4} color="#1468EA" fill="rgba(20, 104, 234, 0.08)" />
              </div>

              {/* Brand Title & Slogan */}
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', lineHeight: 1.15, fontSize: 13, fontWeight: 800, letterSpacing: '-0.2px' }}>
                  <span style={{ color: '#0F172A' }}>Secur</span>
                  <span style={{ color: '#1468EA' }}>Clinic</span>
                </div>
                <div style={{ fontSize: 9.5, color: '#64748B', fontWeight: 500, marginTop: 1.5, letterSpacing: '-0.05px', whiteSpace: 'nowrap' }}>
                  Trusted. Secure. Smarter.
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
