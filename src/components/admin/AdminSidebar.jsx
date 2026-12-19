import React from 'react';
import {
  BedDouble,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Crown,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Sparkles,
  Star,
  Users,
  Wallet,
} from 'lucide-react';

export default function AdminSidebar({
  t,
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  counts,
  hotelName,
  onViewSite,
  onLogout,
}) {
  const items = [
    { id: 'dashboard', label: t.admin.sidebar.dashboard, icon: LayoutDashboard },
    { id: 'bookings', label: t.admin.sidebar.bookings, icon: CalendarCheck, badge: counts.pendingBookings },
    { id: 'rooms', label: t.admin.sidebar.rooms, icon: BedDouble },
    { id: 'guests', label: t.admin.sidebar.guests, icon: Users },
    { id: 'services', label: t.admin.sidebar.services, icon: Sparkles },
    { id: 'reviews', label: t.admin.sidebar.reviews, icon: Star, badge: counts.pendingReviews },
    { id: 'messages', label: t.admin.sidebar.messages, icon: MessageSquare, badge: counts.unreadMessages },
    { id: 'finance', label: t.admin.sidebar.finance, icon: Wallet },
    { id: 'settings', label: t.admin.sidebar.settings, icon: Settings },
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="mobile-sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}
      >
        <div className="sidebar-brand">
          <div className="brand-mark" style={{ flexShrink: 0 }}>
            <Crown size={20} />
          </div>
          <div className="brand-text">
            <span className="brand-name" style={{ fontSize: '1.08rem' }}>
              {hotelName}
            </span>
            <span className="brand-sub">Admin PMS</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Admin sidebar navigation">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
                title={item.label}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                <span className="sidebar-label">{item.label}</span>
                {item.badge > 0 && <span className="sidebar-badge">{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-link"
            onClick={onViewSite}
            title={t.admin.sidebar.viewSite}
          >
            <ExternalLink size={17} style={{ flexShrink: 0 }} />
            <span className="sidebar-label">{t.admin.sidebar.viewSite}</span>
          </button>

          <button
            type="button"
            className="sidebar-link"
            onClick={() => setCollapsed((c) => !c)}
            title={t.admin.sidebar.collapse}
          >
            {collapsed ? (
              <ChevronRight size={17} style={{ flexShrink: 0 }} />
            ) : (
              <ChevronLeft size={17} style={{ flexShrink: 0 }} />
            )}
            <span className="sidebar-label">{t.admin.sidebar.collapse}</span>
          </button>

          <button
            type="button"
            className="sidebar-link"
            onClick={onLogout}
            style={{ color: 'var(--rose)' }}
            title={t.admin.sidebar.logout}
          >
            <LogOut size={17} style={{ flexShrink: 0 }} />
            <span className="sidebar-label">{t.admin.sidebar.logout}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
