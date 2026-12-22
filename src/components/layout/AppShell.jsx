import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import Toast from '../ui/Toast';
import { useToast } from '../../hooks/useToast';

export const ToastContext = React.createContext(null);

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const location = useLocation();
  const toast = useToast();

  React.useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  const handleMenuClick = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(v => !v);
    } else {
      setIsCollapsed(v => !v);
    }
  };

  return (
    <ToastContext.Provider value={toast}>
      <div className="portal-app">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed(v => !v)}
        />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0, overflow: 'hidden' }}>
          <Header
            onMenuClick={handleMenuClick}
            isCollapsed={isCollapsed}
            searchValue={searchValue}
            onSearchChange={setSearchValue}
          />
          <main className={`portal-main ${isCollapsed ? 'main--collapsed' : ''}`}>
            <div key={location.pathname} className="page-transition-wrapper">
              <Outlet context={{ searchValue, toast }} />
            </div>
          </main>
        </div>
        <Toast toasts={toast.toasts} onRemove={toast.removeToast} />
      </div>
    </ToastContext.Provider>
  );
}
