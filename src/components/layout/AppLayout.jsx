import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import ReminderAlarmModal from '../common/ReminderAlarmModal';
import NewLeadAlertBanner from '../common/NewLeadAlertBanner';

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  const handleMenuToggle = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 1024) {
      setMobileOpen(prev => !prev);
    } else {
      setDesktopCollapsed(prev => !prev);
    }
  };

  return (
    <div className={`crm-layout ${desktopCollapsed ? 'sidebar-collapsed' : ''}`}>
      <NewLeadAlertBanner />
      <ReminderAlarmModal />
      {/* Mobile/Tablet Backdrop (only active on mobile screens) */}
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <Sidebar isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="crm-main">
        <Header onMenuToggle={handleMenuToggle} isSidebarCollapsed={desktopCollapsed} />
        <main className="crm-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
