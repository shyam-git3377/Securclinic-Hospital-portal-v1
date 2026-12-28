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
  const [searchFocused, setSearchFocused] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const searchRef = useRef(null);
  const { currentUser, logout, patients, doctors, appointments, setSelectedPatientId } = usePortal();

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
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
        {isDashboard && (() => {
          const q = String(searchValue || '').trim().toLowerCase();
          const matchedPatients = q
            ? (patients || []).filter(p =>
                String(p.name || '').toLowerCase().includes(q) ||
                String(p.patientId || '').toLowerCase().includes(q) ||
                String(p.id || '').toLowerCase().includes(q) ||
                String(p.phone || '').toLowerCase().includes(q)
              ).slice(0, 4)
            : [];
          const matchedDoctors = q
            ? (doctors || []).filter(d =>
                String(d.name || '').toLowerCase().includes(q) ||
                String(d.department || '').toLowerCase().includes(q) ||
                String(d.specialty || '').toLowerCase().includes(q)
              ).slice(0, 3)
            : [];
          const matchedAppts = q
            ? (appointments || []).filter(a =>
                String(a.patient || '').toLowerCase().includes(q) ||
                String(a.doctor || '').toLowerCase().includes(q) ||
                String(a.id || '').toLowerCase().includes(q) ||
                String(a.department || '').toLowerCase().includes(q)
              ).slice(0, 3)
            : [];
          const hasResults = matchedPatients.length > 0 || matchedDoctors.length > 0 || matchedAppts.length > 0;
          const showDropdown = searchFocused && q.length > 0;

          return (
            <div ref={searchRef} style={{ position: 'relative' }}>
              <div className="header-search">
                <span className="header-search__icon">
                  <Search size={14} />
                </span>
                <input
                  type="text"
                  className="header-search__input"
                  placeholder="Search patients, doctors, appointments..."
                  value={searchValue}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    onSearchChange?.(e.target.value);
                    setSearchFocused(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchFocused(false);
                  }}
                  aria-label="Global search"
                  autoComplete="off"
                  name="portal-global-search"
                />
              </div>

              {showDropdown && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 320,
                  maxHeight: 360, overflowY: 'auto',
                  background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12,
                  boxShadow: '0 10px 32px rgba(15, 23, 42, 0.14)', zIndex: 350, padding: '6px'
                }}>
                  {!hasResults ? (
                    <div style={{ padding: '14px 12px', fontSize: 13, color: '#64748B', textAlign: 'center' }}>
                      No results for "{searchValue}"
                    </div>
                  ) : (
                    <>
                      {matchedPatients.length > 0 && (
                        <div>
                          <div style={{ padding: '6px 10px 4px', fontSize: 10.5, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>
                            Patients
                          </div>
                          {matchedPatients.map(p => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setSelectedPatientId(p.id);
                                setSearchFocused(false);
                                navigate('/patient-history', { state: { mode: 'detail', patientId: p.id, activeTab: 'overview' } });
                              }}
                              style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%',
                                padding: '8px 10px', borderRadius: 8, border: 'none', background: 'none',
                                cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit'
                              }}
                              onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                              onMouseLeave={e => e.currentTarget.style.background = 'none'}
                            >
                              <div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{p.name}</div>
                                <div style={{ fontSize: 11, color: '#64748B' }}>{p.patientId || p.id} • {p.phone}</div>
                              </div>
                              <span style={{ fontSize: 11, color: '#1468EA', fontWeight: 600 }}>View</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {matchedDoctors.length > 0 && (
                        <div>
                          <div style={{ padding: '8px 10px 4px', fontSize: 10.5, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>
                            Doctors
                          </div>
                          {matchedDoctors.map(d => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => {
                                setSearchFocused(false);
                                navigate('/doctors');
                              }}
                              style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%',
                                padding: '8px 10px', borderRadius: 8, border: 'none', background: 'none',
                                cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit'
                              }}
                              onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                              onMouseLeave={e => e.currentTarget.style.background = 'none'}
                            >
                              <div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{d.name}</div>
                                <div style={{ fontSize: 11, color: '#64748B' }}>{d.department || d.specialty}</div>
                              </div>
                              <span style={{ fontSize: 11, color: '#7C3AED', fontWeight: 600 }}>Open</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {matchedAppts.length > 0 && (
                        <div>
                          <div style={{ padding: '8px 10px 4px', fontSize: 10.5, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>
                            Appointments
                          </div>
                          {matchedAppts.map(a => (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() => {
                                setSearchFocused(false);
                                navigate('/appointments', { state: { tab: 'upcoming' } });
                              }}
                              style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%',
                                padding: '8px 10px', borderRadius: 8, border: 'none', background: 'none',
                                cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit'
                              }}
                              onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                              onMouseLeave={e => e.currentTarget.style.background = 'none'}
                            >
                              <div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{a.patient}</div>
                                <div style={{ fontSize: 11, color: '#64748B' }}>{a.doctor} • {a.date} {a.time}</div>
                              </div>
                              <span style={{ fontSize: 11, color: '#1468EA', fontWeight: 600 }}>{a.status}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })()}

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
