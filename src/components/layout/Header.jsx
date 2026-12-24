import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, ChevronDown, LogOut, User, Shield, Settings } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

// Pages where top header Admin option should NOT be visible
const hiddenPages = [
  '/patient-history',
  '/all-appointments',
  '/ai-agents',
  '/insights',
  '/doctors',
  '/departments',
  '/settings'
];

export default function Header({ isCollapsed, searchValue, onSearchChange }) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const { currentUser, logout } = usePortal();

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Listen to scroll to gracefully dissolve the search bar and admin like a cloud
  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      const scrolled = scrollPos > 20;
      setIsScrolled(scrolled);
      if (scrolled) {
        setUserMenuOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, []);

  useEffect(() => {
    setIsScrolled(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const currentPath = location.pathname;

  // Check if current page should hide the top header Admin option
  const isHiddenPage = hiddenPages.some(path => currentPath.startsWith(path));

  // If on a hidden page, do not render top header
  if (isHiddenPage) {
    return null;
  }

  // Check if current page is Dashboard
  const isDashboard = currentPath === '/dashboard' || currentPath === '/';

  return (
    <header className={`portal-header ${isCollapsed ? 'header--collapsed' : ''}`}>
      <div className={`header__right-group ${isScrolled ? 'header__right-group--cloud-disappear' : ''}`}>
        {/* Render Search option on Dashboard page BEFORE the Admin pill */}
        {isDashboard && (
          <div className="header-search">
            <span className="header-search__icon">
              <Search size={14} />
            </span>
            <input
              type="text"
              className="header-search__input"
              placeholder="Search patients, doctors, appointments..."
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              aria-label="Global search"
            />
          </div>
        )}

        {/* User / Admin Menu Pill */}
        <div style={{ position: 'relative' }} ref={menuRef}>
          <div
            className="header__user"
            onClick={() => setUserMenuOpen(v => !v)}
            aria-label="User menu"
            style={{ cursor: 'pointer' }}
          >
            <div className="header__avatar" aria-hidden="true">
              {currentUser.initials}
            </div>
            <div className="header__user-info">
              <span className="header__user-name">{currentUser.name.split(' ')[0]}</span>
              <span className="header__user-role">{currentUser.role}</span>
            </div>
            <ChevronDown size={14} className="header__chevron" style={{ transition: 'transform 200ms', transform: userMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
          </div>

          {/* Admin Popover Overlay Menu */}
          {userMenuOpen && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', right: 0,
              background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12,
              boxShadow: '0 10px 32px rgba(15, 23, 42, 0.14)', minWidth: 230, zIndex: 300,
              animation: 'slideUp 180ms ease', overflow: 'hidden'
            }}>
              <div style={{ padding: '14px 16px', borderBottom: '1px solid #F1F5F9', background: '#F8FAFC' }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0F172A' }}>{currentUser.name}</div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{currentUser.email}</div>
              </div>
              <div style={{ padding: '6px' }}>
                {[
                  { icon: User, label: 'Admin Profile', action: () => { navigate('/users/profile'); setUserMenuOpen(false); } },
                  { icon: Shield, label: 'Admin Management', action: () => { navigate('/users'); setUserMenuOpen(false); } },
                  { icon: Settings, label: 'Settings', action: () => { navigate('/settings'); setUserMenuOpen(false); } },
                ].map(({ icon: Icon, label, action }) => (
                  <button key={label} onClick={action} style={{
                    display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                    padding: '9px 12px', borderRadius: 8, fontSize: 13.5, color: '#334155',
                    background: 'none', border: 'none', cursor: 'pointer', transition: 'background 140ms',
                    fontFamily: 'inherit'
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <Icon size={15} color="#1468EA" />
                    {label}
                  </button>
                ))}
                <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
                <button onClick={async () => { await logout(); navigate('/hospital/login'); }} style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  padding: '9px 12px', borderRadius: 8, fontSize: 13.5, color: '#64748B',
                  background: 'none', border: 'none', cursor: 'pointer', transition: 'background 140ms',
                  fontFamily: 'inherit'
                }}
                  onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
                  onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
