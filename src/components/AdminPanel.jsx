import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BedDouble,
  CalendarCheck,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  KeyRound,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Snowflake,
  Star,
  Sun,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { PRESET_IMAGES, REVENUE_CHART_DATA } from '../data/initialData';
import { LANGUAGES } from '../data/translations';
import {
  addDaysISO,
  calcNights,
  exportToCSV,
  formatMoney,
  generateBookingCode,
  localize,
} from '../utils/storage';
import { RevenueBarChart, SourceDonutChart } from './admin/AdminCharts';
import AdminLogin from './admin/AdminLogin';
import AdminSidebar from './admin/AdminSidebar';

export default function AdminPanel({
  t,
  lang,
  setLang,
  theme,
  onToggleTheme,
  snowEnabled,
  onToggleSnow,
  state,
  setState,
  isAuthenticated,
  onLoginSuccess,
  onLogout,
  onBackToSite,
  onResetDemo,
  showToast,
}) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [chartPeriod, setChartPeriod] = useState('monthly');

  // Filters
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingFilter, setBookingFilter] = useState('all');
  const [roomSearch, setRoomSearch] = useState('');
  const [guestSearch, setGuestSearch] = useState('');

  // Modals
  const [roomModal, setRoomModal] = useState(null); // { mode: 'add'|'edit', data }
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [invoiceBooking, setInvoiceBooking] = useState(null);
  const [replyReview, setReplyReview] = useState(null);
  const [replyText, setReplyText] = useState('');

  // Local settings draft
  const [settingsDraft, setSettingsDraft] = useState(state.settings);

  useEffect(() => {
    setSettingsDraft(state.settings);
  }, [state.settings]);

  const currency = state.settings.currency || 'USD';

  // KPI calculations
  const stats = useMemo(() => {
    const totalRevenue = state.bookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((acc, b) => acc + (Number(b.totalUSD) || 0), 0);
    const activeBookings = state.bookings.filter((b) =>
      ['pending', 'confirmed', 'checked_in'].includes(b.status)
    ).length;
    const pendingBookings = state.bookings.filter((b) => b.status === 'pending').length;
    const availableRooms = state.rooms.filter((r) => r.status === 'available').length;
    const occupiedRooms = state.rooms.filter((r) => r.status === 'occupied').length;
    const occupancyRate =
      state.rooms.length > 0
        ? Math.round(((occupiedRooms + activeBookings * 0.25) / state.rooms.length) * 100)
        : 0;
    const avgRating = state.reviews.length
      ? (
          state.reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) /
          state.reviews.length
        ).toFixed(1)
      : '5.0';
    return {
      totalRevenue,
      activeBookings,
      pendingBookings,
      availableRooms,
      occupancyRate: Math.min(98, occupancyRate),
      avgRating,
      pendingReviews: state.reviews.filter((r) => !r.approved).length,
      unreadMessages: state.messages.filter((m) => !m.read).length,
    };
  }, [state]);

  // Derived Guest CRM directory
  const guestsList = useMemo(() => {
    const map = {};
    state.bookings.forEach((b) => {
      const key = (b.phone || b.guestName).trim();
      if (!map[key]) {
        map[key] = {
          name: b.guestName,
          phone: b.phone,
          email: b.email || '—',
          stays: 0,
          spent: 0,
          lastStay: b.checkIn,
        };
      }
      if (b.status !== 'cancelled') {
        map[key].stays += 1;
        map[key].spent += Number(b.totalUSD) || 0;
      }
      if (b.checkIn > map[key].lastStay) map[key].lastStay = b.checkIn;
    });
    return Object.values(map)
      .filter((g) =>
        `${g.name} ${g.phone} ${g.email}`.toLowerCase().includes(guestSearch.trim().toLowerCase())
      )
      .sort((a, b) => b.spent - a.spent);
  }, [state.bookings, guestSearch]);

  // Conditional login gate (after all hooks!)
  if (!isAuthenticated) {
    return (
      <AdminLogin
        t={t}
        settings={state.settings}
        onSuccess={onLoginSuccess}
        onBack={onBackToSite}
      />
    );
  }

  // Booking mutations
  const updateBookingStatus = (id, status) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
    }));
    showToast(`${t.admin.statusLabels[status] || status}`);
  };

  const deleteBooking = (id) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.filter((b) => b.id !== id),
    }));
    showToast(t.admin.actions.delete);
  };

  const filteredBookings = state.bookings.filter((b) => {
    const matchStatus = bookingFilter === 'all' || b.status === bookingFilter;
    const q = bookingSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      `${b.code} ${b.guestName} ${b.phone} ${b.roomName}`.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  // Room mutations
  const openAddRoom = () => {
    setRoomModal({
      mode: 'add',
      data: {
        id: `room-${Date.now()}`,
        number: String(Math.floor(100 + Math.random() * 800)),
        category: 'luxury',
        price: 195,
        discount: 0,
        capacity: 2,
        area: 54,
        floor: 5,
        rating: 4.9,
        reviewsCount: 12,
        status: 'available',
        featured: true,
        image: PRESET_IMAGES[1].url,
        gallery: [PRESET_IMAGES[1].url, PRESET_IMAGES[4].url],
        name: { uz: '', ru: '', en: '' },
        description: { uz: '', ru: '', en: '' },
        bed: { uz: '1 ta King-size', ru: '1 кровать King-size', en: '1 King Bed' },
        view: { uz: 'Shahar manzarasi', ru: 'Вид на город', en: 'City View' },
        amenities: ['wifi', 'breakfast', 'ac', 'tv'],
      },
    });
  };

  const saveRoom = (e) => {
    e.preventDefault();
    const r = roomModal.data;
    const nameUZ = r.name.uz || r.name.en || 'New Suite';
    const normalized = {
      ...r,
      price: Number(r.price) || 100,
      discount: Number(r.discount) || 0,
      capacity: Number(r.capacity) || 2,
      area: Number(r.area) || 40,
      floor: Number(r.floor) || 1,
      gallery: r.gallery?.length ? r.gallery : [r.image],
      name: {
        uz: nameUZ,
        ru: r.name.ru || nameUZ,
        en: r.name.en || nameUZ,
      },
      description: {
        uz: r.description.uz || r.description.en || 'Hashamatli qulay xona.',
        ru: r.description.ru || r.description.uz || 'Роскошный комфортный номер.',
        en: r.description.en || r.description.uz || 'Refined luxury guest room.',
      },
    };
    setState((prev) => ({
      ...prev,
      rooms:
        roomModal.mode === 'add'
          ? [normalized, ...prev.rooms]
          : prev.rooms.map((item) => (item.id === normalized.id ? normalized : item)),
    }));
    setRoomModal(null);
    showToast(t.admin.actions.save);
  };

  const deleteRoom = (id) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((r) => r.id !== id),
    }));
    showToast(t.admin.actions.delete);
  };

  const changeRoomStatus = (id, status) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
  };

  // Manual Booking Creation
  const handleAdminCreateBooking = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const room = state.rooms.find((r) => r.id === fd.get('roomId')) || state.rooms[0];
    const checkIn = fd.get('checkIn');
    const checkOut = fd.get('checkOut');
    const nights = calcNights(checkIn, checkOut);
    const totalUSD = Math.round(room.price * nights * (1 + (state.settings.taxPercent || 0) / 100));
    const newB = {
      id: `bk-${Date.now()}`,
      code: generateBookingCode(),
      guestName: String(fd.get('guestName') || 'Guest').trim(),
      phone: String(fd.get('phone') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      roomId: room.id,
      roomName: localize(room.name, lang),
      checkIn,
      checkOut,
      nights,
      guests: Number(fd.get('guests')) || 2,
      totalUSD,
      status: String(fd.get('status') || 'confirmed'),
      source: String(fd.get('source') || 'Direct Call'),
      promoCode: '',
      extras: [],
      createdAt: addDaysISO(0),
    };
    setState((prev) => ({ ...prev, bookings: [newB, ...prev.bookings] }));
    setBookingModalOpen(false);
    showToast(`${newB.code} ✓`);
  };

  // Service creation
  const handleAddService = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const title = String(fd.get('title') || '').trim();
    const desc = String(fd.get('desc') || '').trim();
    if (!title) return;
    const srv = {
      id: `srv-${Date.now()}`,
      icon: 'sparkles',
      price: Number(fd.get('price')) || 0,
      active: true,
      image: String(fd.get('image') || PRESET_IMAGES[4].url),
      title: { uz: title, ru: title, en: title },
      description: { uz: desc, ru: desc, en: desc },
    };
    setState((prev) => ({ ...prev, services: [srv, ...prev.services] }));
    setServiceModalOpen(false);
    showToast(t.admin.actions.add);
  };

  // Export CSV
  const handleExportBookings = () => {
    exportToCSV(
      'registon-grand-bookings.csv',
      ['Code', 'Guest', 'Phone', 'Room', 'Check-in', 'Check-out', 'Nights', 'Total USD', 'Status', 'Source'],
      state.bookings.map((b) => [
        b.code,
        b.guestName,
        b.phone,
        b.roomName,
        b.checkIn,
        b.checkOut,
        b.nights,
        b.totalUSD,
        b.status,
        b.source,
      ])
    );
    showToast('CSV exported ✓');
  };

  // Save settings
  const handleSaveSettings = (e) => {
    e.preventDefault();
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...settingsDraft,
        taxPercent: Number(settingsDraft.taxPercent) || 0,
      },
    }));
    showToast(t.admin.actions.save);
  };

  const tabTitles = {
    dashboard: t.admin.sidebar.dashboard,
    bookings: t.admin.sidebar.bookings,
    rooms: t.admin.sidebar.rooms,
    guests: t.admin.sidebar.guests,
    services: t.admin.sidebar.services,
    reviews: t.admin.sidebar.reviews,
    messages: t.admin.sidebar.messages,
    finance: t.admin.sidebar.finance,
    settings: t.admin.sidebar.settings,
  };

  const filteredRooms = state.rooms.filter((r) =>
    `${localize(r.name, lang)} ${r.number} ${r.category}`
      .toLowerCase()
      .includes(roomSearch.trim().toLowerCase())
  );

  return (
    <div className="admin-shell">
      <AdminSidebar
        t={t}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        counts={{
          pendingBookings: stats.pendingBookings,
          pendingReviews: stats.pendingReviews,
          unreadMessages: stats.unreadMessages,
        }}
        hotelName={state.settings.hotelName}
        onViewSite={onBackToSite}
        onLogout={onLogout}
      />

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="btn-icon mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>
            <h1 className="admin-topbar-title">{tabTitles[activeTab]}</h1>
          </div>

          <div className="admin-topbar-actions">
            <div className="lang-switcher">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={`lang-btn ${lang === l.code ? 'active' : ''}`}
                  onClick={() => setLang(l.code)}
                >
                  {l.short}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`btn-icon ${snowEnabled ? 'active' : ''}`}
              onClick={onToggleSnow}
              title={snowEnabled ? t.controls.snowOff : t.controls.snowOn}
            >
              <Snowflake size={16} className={snowEnabled ? 'snow-toggle-active' : ''} />
            </button>

            <button
              type="button"
              className="btn-icon"
              onClick={(e) => onToggleTheme(e)}
              title={theme === 'dark' ? t.controls.lightMode : t.controls.darkMode}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        <main className="admin-content">
          {/* ======================= DASHBOARD ======================= */}
          {activeTab === 'dashboard' && (
            <>
              <div className="admin-kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-top">
                    <span className="kpi-label">{t.admin.kpi.revenue}</span>
                    <span className="kpi-icon">
                      <Wallet size={18} />
                    </span>
                  </div>
                  <div className="kpi-value">{formatMoney(stats.totalRevenue, currency)}</div>
                  <span className="kpi-trend">
                    <TrendingUp size={14} /> +18.4%
                  </span>
                </div>

                <div className="kpi-card">
                  <div className="kpi-top">
                    <span className="kpi-label">{t.admin.kpi.bookings}</span>
                    <span className="kpi-icon">
                      <CalendarCheck size={18} />
                    </span>
                  </div>
                  <div className="kpi-value">{stats.activeBookings}</div>
                  <span className="kpi-trend" style={{ color: 'var(--amber)' }}>
                    {stats.pendingBookings} {t.admin.kpi.pending}
                  </span>
                </div>

                <div className="kpi-card">
                  <div className="kpi-top">
                    <span className="kpi-label">{t.admin.kpi.occupancy}</span>
                    <span className="kpi-icon">
                      <KeyRound size={18} />
                    </span>
                  </div>
                  <div className="kpi-value">{stats.occupancyRate}%</div>
                  <span className="kpi-trend">
                    <ArrowUpRight size={14} /> {stats.availableRooms} {t.admin.kpi.available}
                  </span>
                </div>

                <div className="kpi-card">
                  <div className="kpi-top">
                    <span className="kpi-label">{t.admin.kpi.avgRating}</span>
                    <span className="kpi-icon">
                      <Star size={18} />
                    </span>
                  </div>
                  <div className="kpi-value">{stats.avgRating}</div>
                  <span className="kpi-trend">{state.reviews.length} reviews</span>
                </div>
              </div>

              {/* Quick Actions */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={openAddRoom}>
                  <Plus size={15} /> {t.admin.dashboard.addRoom}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setBookingModalOpen(true)}>
                  <CalendarCheck size={15} /> {t.admin.dashboard.newBooking}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleExportBookings}>
                  <Download size={15} /> {t.admin.dashboard.exportCsv}
                </button>
              </div>

              <div className="admin-grid-2">
                <div className="admin-panel-card">
                  <div className="panel-head">
                    <h3>{t.admin.dashboard.revenueOverview}</h3>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${chartPeriod === 'monthly' ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setChartPeriod('monthly')}
                      >
                        {t.admin.dashboard.last6Months}
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${chartPeriod === 'weekly' ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setChartPeriod('weekly')}
                      >
                        {t.admin.dashboard.weekly}
                      </button>
                    </div>
                  </div>
                  <RevenueBarChart data={REVENUE_CHART_DATA[chartPeriod]} currency={currency} />
                </div>

                <div className="admin-panel-card">
                  <div className="panel-head">
                    <h3>{t.admin.dashboard.bookingSources}</h3>
                  </div>
                  <SourceDonutChart bookings={state.bookings} />
                </div>
              </div>

              {/* Room Status Grid */}
              <div className="admin-panel-card">
                <div className="panel-head">
                  <h3>{t.admin.dashboard.roomStatus}</h3>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setActiveTab('rooms')}>
                    {t.admin.dashboard.seeAll}
                  </button>
                </div>
                <div className="room-status-grid">
                  {state.rooms.map((r) => (
                    <div key={r.id} className="room-status-tile">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>№{r.number}</strong>
                        <span className={`badge status-${r.status}`} style={{ fontSize: '0.62rem' }}>
                          {t.admin.statusLabels[r.status]}
                        </span>
                      </div>
                      <small style={{ color: 'var(--text-muted)' }}>
                        {localize(r.name, lang)}
                      </small>
                      <strong style={{ color: 'var(--accent)', fontSize: '0.88rem' }}>
                        {formatMoney(r.price, currency)}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Bookings Table */}
              <div className="admin-panel-card">
                <div className="panel-head">
                  <h3>{t.admin.dashboard.recentBookings}</h3>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setActiveTab('bookings')}>
                    {t.admin.dashboard.seeAll}
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Guest</th>
                        <th>Room</th>
                        <th>Dates</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {state.bookings.slice(0, 5).map((b) => (
                        <tr key={b.id}>
                          <td><strong style={{ color: 'var(--accent)' }}>{b.code}</strong></td>
                          <td>{b.guestName}</td>
                          <td>{b.roomName}</td>
                          <td>{b.checkIn} → {b.checkOut}</td>
                          <td><strong>{formatMoney(b.totalUSD, currency)}</strong></td>
                          <td>
                            <span className={`badge status-${b.status}`}>
                              {t.admin.statusLabels[b.status]}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ======================= BOOKINGS ======================= */}
          {activeTab === 'bookings' && (
            <div className="admin-panel-card">
              <div className="admin-toolbar" style={{ marginBottom: 18 }}>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div className="search-input-wrap">
                    <Search size={16} />
                    <input
                      className="form-control"
                      placeholder={t.admin.actions.search}
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                    />
                  </div>
                  <select
                    className="form-control"
                    style={{ width: 'auto' }}
                    value={bookingFilter}
                    onChange={(e) => setBookingFilter(e.target.value)}
                  >
                    <option value="all">{t.rooms.all}</option>
                    <option value="pending">{t.admin.statusLabels.pending}</option>
                    <option value="confirmed">{t.admin.statusLabels.confirmed}</option>
                    <option value="checked_in">{t.admin.statusLabels.checked_in}</option>
                    <option value="checked_out">{t.admin.statusLabels.checked_out}</option>
                    <option value="cancelled">{t.admin.statusLabels.cancelled}</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={handleExportBookings}>
                    <Download size={14} /> CSV
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setBookingModalOpen(true)}>
                    <Plus size={14} /> {t.admin.dashboard.newBooking}
                  </button>
                </div>
              </div>

              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Guest</th>
                      <th>Room</th>
                      <th>Dates</th>
                      <th>Total</th>
                      <th>Source</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td><strong style={{ color: 'var(--accent)' }}>{b.code}</strong></td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{b.guestName}</div>
                          <small style={{ color: 'var(--text-soft)' }}>{b.phone}</small>
                        </td>
                        <td>{b.roomName}</td>
                        <td>
                          {b.checkIn} → {b.checkOut}
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-soft)' }}>
                            {b.nights} {t.booking.nights} • {b.guests} {t.rooms.guestsShort}
                          </div>
                        </td>
                        <td><strong>{formatMoney(b.totalUSD, currency)}</strong></td>
                        <td>{b.source}</td>
                        <td>
                          <span className={`badge status-${b.status}`}>
                            {t.admin.statusLabels[b.status]}
                          </span>
                        </td>
                        <td>
                          <div className="table-actions">
                            {b.status === 'pending' && (
                              <button
                                type="button"
                                className="btn-icon"
                                title={t.admin.actions.approve}
                                onClick={() => updateBookingStatus(b.id, 'confirmed')}
                              >
                                <Check size={14} />
                              </button>
                            )}
                            {b.status === 'confirmed' && (
                              <button
                                type="button"
                                className="btn-icon"
                                title={t.admin.actions.checkIn}
                                onClick={() => updateBookingStatus(b.id, 'checked_in')}
                              >
                                <LogIn size={14} />
                              </button>
                            )}
                            {b.status === 'checked_in' && (
                              <button
                                type="button"
                                className="btn-icon"
                                title={t.admin.actions.checkOut}
                                onClick={() => updateBookingStatus(b.id, 'checked_out')}
                              >
                                <LogOut size={14} />
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn-icon"
                              title={t.admin.actions.print}
                              onClick={() => setInvoiceBooking(b)}
                            >
                              <Printer size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon"
                              title={t.admin.actions.delete}
                              style={{ color: 'var(--rose)' }}
                              onClick={() => deleteBooking(b.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================= ROOMS (CRUD) ======================= */}
          {activeTab === 'rooms' && (
            <div className="admin-panel-card">
              <div className="admin-toolbar" style={{ marginBottom: 18 }}>
                <div className="search-input-wrap">
                  <Search size={16} />
                  <input
                    className="form-control"
                    placeholder={t.admin.actions.search}
                    value={roomSearch}
                    onChange={(e) => setRoomSearch(e.target.value)}
                  />
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={openAddRoom}>
                  <Plus size={15} /> {t.admin.dashboard.addRoom}
                </button>
              </div>

              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Room</th>
                      <th>№</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Specs</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRooms.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <img src={r.image} alt="" className="room-thumb-sm" />
                            <div>
                              <strong>{localize(r.name, lang)}</strong>
                              {r.featured && (
                                <span className="badge badge-gold" style={{ marginLeft: 8, fontSize: '0.62rem' }}>
                                  VIP
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>№{r.number}</td>
                        <td>{t.rooms[r.category]}</td>
                        <td>
                          <strong>{formatMoney(r.price, currency)}</strong>
                          {r.discount > 0 && (
                            <small style={{ color: 'var(--rose)', marginLeft: 6 }}>-{r.discount}%</small>
                          )}
                        </td>
                        <td>
                          {r.area} m² • {r.capacity} {t.rooms.guestsShort}
                        </td>
                        <td>
                          <select
                            className="form-control"
                            style={{ height: 34, fontSize: '0.8rem', width: 'auto' }}
                            value={r.status}
                            onChange={(e) => changeRoomStatus(r.id, e.target.value)}
                          >
                            <option value="available">{t.admin.statusLabels.available}</option>
                            <option value="occupied">{t.admin.statusLabels.occupied}</option>
                            <option value="cleaning">{t.admin.statusLabels.cleaning}</option>
                            <option value="maintenance">{t.admin.statusLabels.maintenance}</option>
                          </select>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="btn-icon"
                              onClick={() => setRoomModal({ mode: 'edit', data: structuredClone(r) })}
                              title={t.admin.actions.edit}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon"
                              style={{ color: 'var(--rose)' }}
                              onClick={() => deleteRoom(r.id)}
                              title={t.admin.actions.delete}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================= GUESTS CRM ======================= */}
          {activeTab === 'guests' && (
            <div className="admin-panel-card">
              <div className="admin-toolbar" style={{ marginBottom: 18 }}>
                <h3>{t.admin.sidebar.guests} ({guestsList.length})</h3>
                <div className="search-input-wrap">
                  <Search size={16} />
                  <input
                    className="form-control"
                    placeholder={t.admin.actions.search}
                    value={guestSearch}
                    onChange={(e) => setGuestSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Guest</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Stays</th>
                      <th>Total Spent</th>
                      <th>Last Visit</th>
                      <th>Tier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guestsList.map((g, idx) => (
                      <tr key={g.phone + idx}>
                        <td><strong>{g.name}</strong></td>
                        <td>{g.phone}</td>
                        <td>{g.email}</td>
                        <td>{g.stays}</td>
                        <td><strong style={{ color: 'var(--accent)' }}>{formatMoney(g.spent, currency)}</strong></td>
                        <td>{g.lastStay}</td>
                        <td>
                          <span className={`badge ${g.spent >= 800 ? 'badge-gold' : 'badge-emerald'}`}>
                            {g.spent >= 800 ? 'VIP GOLD' : 'CLASSIC'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================= SERVICES ======================= */}
          {activeTab === 'services' && (
            <div className="admin-panel-card">
              <div className="admin-toolbar" style={{ marginBottom: 18 }}>
                <h3>{t.admin.sidebar.services}</h3>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setServiceModalOpen(true)}>
                  <Plus size={14} /> {t.admin.actions.add}
                </button>
              </div>
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.services.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <img src={s.image} alt="" className="room-thumb-sm" />
                            <div>
                              <strong>{localize(s.title, lang)}</strong>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-soft)' }}>
                                {localize(s.description, lang)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>{s.price === 0 ? t.services.included : formatMoney(s.price, currency)}</td>
                        <td>
                          <button
                            type="button"
                            className={`badge ${s.active ? 'badge-emerald' : 'badge-rose'}`}
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                services: prev.services.map((x) =>
                                  x.id === s.id ? { ...x, active: !x.active } : x
                                ),
                              }))
                            }
                          >
                            {s.active ? 'ACTIVE' : 'HIDDEN'}
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-icon"
                            style={{ color: 'var(--rose)' }}
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                services: prev.services.filter((x) => x.id !== s.id),
                              }))
                            }
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================= REVIEWS ======================= */}
          {activeTab === 'reviews' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {state.reviews.map((rev) => (
                <div key={rev.id} className="admin-panel-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 10 }}>
                    <div>
                      <strong>{rev.name}</strong>{' '}
                      <small style={{ color: 'var(--text-soft)' }}>• {rev.country} • {rev.date}</small>
                      <div style={{ display: 'flex', gap: 2, marginTop: 4 }}>
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} size={13} fill="#f59e0b" color="#f59e0b" />
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className={`badge ${rev.approved ? 'badge-emerald' : 'badge-amber'}`}>
                        {rev.approved ? 'PUBLISHED' : 'PENDING'}
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            reviews: prev.reviews.map((x) =>
                              x.id === rev.id ? { ...x, approved: !x.approved } : x
                            ),
                          }))
                        }
                      >
                        <CheckCircle2 size={14} /> {rev.approved ? 'Hide' : t.admin.actions.approve}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setReplyReview(rev);
                          setReplyText(rev.reply || '');
                        }}
                      >
                        {t.admin.actions.reply}
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        style={{ color: 'var(--rose)' }}
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            reviews: prev.reviews.filter((x) => x.id !== rev.id),
                          }))
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                    {localize(rev.comment, lang)}
                  </p>
                  {rev.reply && (
                    <div className="review-reply">
                      <strong>{t.reviews.replyLabel}</strong> {rev.reply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ======================= MESSAGES ======================= */}
          {activeTab === 'messages' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {state.messages.length === 0 && (
                <div className="admin-panel-card empty-state">No messages yet.</div>
              )}
              {state.messages.map((m) => (
                <div
                  key={m.id}
                  className="admin-panel-card"
                  style={{ borderColor: !m.read ? 'var(--border-strong)' : 'var(--border)' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 8 }}>
                    <div>
                      <strong>{m.subject || 'Inquiry'}</strong>
                      {!m.read && (
                        <span className="badge badge-gold" style={{ marginLeft: 8 }}>
                          NEW
                        </span>
                      )}
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-soft)', marginTop: 2 }}>
                        {m.name} • {m.contact} • {m.date}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {!m.read && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              messages: prev.messages.map((x) =>
                                x.id === m.id ? { ...x, read: true } : x
                              ),
                            }))
                          }
                        >
                          <Check size={14} /> {t.admin.actions.markRead}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-icon"
                        style={{ color: 'var(--rose)' }}
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            messages: prev.messages.filter((x) => x.id !== m.id),
                          }))
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{m.message}</p>
                </div>
              ))}
            </div>
          )}

          {/* ======================= FINANCE ======================= */}
          {activeTab === 'finance' && (
            <>
              <div className="admin-kpi-grid">
                <div className="kpi-card">
                  <span className="kpi-label">{t.admin.kpi.revenue}</span>
                  <div className="kpi-value">{formatMoney(stats.totalRevenue, currency)}</div>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Avg. Booking Value</span>
                  <div className="kpi-value">
                    {formatMoney(
                      state.bookings.length ? Math.round(stats.totalRevenue / state.bookings.length) : 0,
                      currency
                    )}
                  </div>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Tax Rate</span>
                  <div className="kpi-value">{state.settings.taxPercent}%</div>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Newsletter Subscribers</span>
                  <div className="kpi-value">{state.subscribers?.length || 0}</div>
                </div>
              </div>

              <div className="admin-panel-card">
                <div className="panel-head">
                  <h3>Transaction Ledger</h3>
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleExportBookings}>
                    <Download size={14} /> {t.admin.dashboard.exportCsv}
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Code</th>
                        <th>Guest</th>
                        <th>Channel</th>
                        <th>Promo</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {state.bookings.map((b) => (
                        <tr key={b.id}>
                          <td>{b.createdAt}</td>
                          <td><strong>{b.code}</strong></td>
                          <td>{b.guestName}</td>
                          <td>{b.source}</td>
                          <td>{b.promoCode || '—'}</td>
                          <td><strong style={{ color: 'var(--emerald)' }}>{formatMoney(b.totalUSD, currency)}</strong></td>
                          <td>
                            <span className={`badge status-${b.status}`}>
                              {t.admin.statusLabels[b.status]}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ======================= SETTINGS ======================= */}
          {activeTab === 'settings' && (
            <div className="admin-panel-card" style={{ maxWidth: 780 }}>
              <form className="form-stack" onSubmit={handleSaveSettings}>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Hotel Name</label>
                    <input
                      className="form-control"
                      value={settingsDraft.hotelName}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, hotelName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>{t.controls.currency}</label>
                    <select
                      className="form-control"
                      value={settingsDraft.currency}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, currency: e.target.value })}
                    >
                      <option value="USD">USD ($)</option>
                      <option value="UZS">UZS (so‘m)</option>
                    </select>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label>{t.contact.phoneLabel}</label>
                    <input
                      className="form-control"
                      value={settingsDraft.phone}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>{t.contact.emailLabel}</label>
                    <input
                      className="form-control"
                      value={settingsDraft.email}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>{t.contact.addressLabel}</label>
                  <input
                    className="form-control"
                    value={settingsDraft.address}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                  />
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Check-in / Check-out</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        className="form-control"
                        value={settingsDraft.checkInTime}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, checkInTime: e.target.value })}
                      />
                      <input
                        className="form-control"
                        value={settingsDraft.checkOutTime}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, checkOutTime: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>{t.booking.tax} (%)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={settingsDraft.taxPercent}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, taxPercent: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label>{t.admin.loginField}</label>
                    <input
                      className="form-control"
                      value={settingsDraft.adminLogin}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, adminLogin: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>{t.admin.passwordField}</label>
                    <input
                      className="form-control"
                      value={settingsDraft.adminPassword}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, adminPassword: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                  <button type="submit" className="btn btn-primary">
                    {t.admin.actions.save}
                  </button>
                  <button type="button" className="btn btn-outline" onClick={onToggleSnow}>
                    <Snowflake size={15} /> {snowEnabled ? t.controls.snowOff : t.controls.snowOn}
                  </button>
                  <button type="button" className="btn btn-danger" onClick={onResetDemo}>
                    <RotateCcw size={15} /> {t.admin.actions.resetData}
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* ======================= ROOM CRUD MODAL ======================= */}
      {roomModal && (
        <div className="modal-backdrop" onClick={() => setRoomModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{roomModal.mode === 'add' ? t.admin.dashboard.addRoom : t.admin.actions.edit}</h3>
              <button type="button" className="btn-icon" onClick={() => setRoomModal(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <form className="form-stack" onSubmit={saveRoom}>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Room Name (UZ) *</label>
                    <input
                      className="form-control"
                      required
                      value={roomModal.data.name.uz}
                      onChange={(e) =>
                        setRoomModal({
                          ...roomModal,
                          data: {
                            ...roomModal.data,
                            name: { ...roomModal.data.name, uz: e.target.value },
                          },
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Room Name (EN)</label>
                    <input
                      className="form-control"
                      value={roomModal.data.name.en}
                      onChange={(e) =>
                        setRoomModal({
                          ...roomModal,
                          data: {
                            ...roomModal.data,
                            name: { ...roomModal.data.name, en: e.target.value },
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Room №</label>
                    <input
                      className="form-control"
                      value={roomModal.data.number}
                      onChange={(e) =>
                        setRoomModal({ ...roomModal, data: { ...roomModal.data, number: e.target.value } })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <select
                      className="form-control"
                      value={roomModal.data.category}
                      onChange={(e) =>
                        setRoomModal({ ...roomModal, data: { ...roomModal.data, category: e.target.value } })
                      }
                    >
                      <option value="presidential">{t.rooms.presidential}</option>
                      <option value="luxury">{t.rooms.luxury}</option>
                      <option value="family">{t.rooms.family}</option>
                      <option value="standard">{t.rooms.standard}</option>
                    </select>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Price (USD / night)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={roomModal.data.price}
                      onChange={(e) =>
                        setRoomModal({ ...roomModal, data: { ...roomModal.data, price: e.target.value } })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Discount (%)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={roomModal.data.discount}
                      onChange={(e) =>
                        setRoomModal({ ...roomModal, data: { ...roomModal.data, discount: e.target.value } })
                      }
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Capacity (Guests)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={roomModal.data.capacity}
                      onChange={(e) =>
                        setRoomModal({ ...roomModal, data: { ...roomModal.data, capacity: e.target.value } })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Area (m²) / Floor</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        type="number"
                        className="form-control"
                        value={roomModal.data.area}
                        onChange={(e) =>
                          setRoomModal({ ...roomModal, data: { ...roomModal.data, area: e.target.value } })
                        }
                      />
                      <input
                        type="number"
                        className="form-control"
                        value={roomModal.data.floor}
                        onChange={(e) =>
                          setRoomModal({ ...roomModal, data: { ...roomModal.data, floor: e.target.value } })
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>Description (UZ)</label>
                  <textarea
                    className="form-control"
                    value={roomModal.data.description.uz}
                    onChange={(e) =>
                      setRoomModal({
                        ...roomModal,
                        data: {
                          ...roomModal.data,
                          description: { ...roomModal.data.description, uz: e.target.value },
                        },
                      })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Photo</label>
                  <div className="preset-grid">
                    {PRESET_IMAGES.map((img) => (
                      <button
                        key={img.url}
                        type="button"
                        className={`preset-img-btn ${roomModal.data.image === img.url ? 'active' : ''}`}
                        onClick={() =>
                          setRoomModal({ ...roomModal, data: { ...roomModal.data, image: img.url } })
                        }
                      >
                        <img src={img.url} alt={img.label} />
                      </button>
                    ))}
                  </div>
                </div>

                <label className="extra-check">
                  <input
                    type="checkbox"
                    checked={roomModal.data.featured}
                    onChange={(e) =>
                      setRoomModal({ ...roomModal, data: { ...roomModal.data, featured: e.target.checked } })
                    }
                  />
                  <span>Featured / VIP Badge</span>
                </label>

                <button type="submit" className="btn btn-primary">
                  {t.admin.actions.save}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ======================= MANUAL BOOKING MODAL ======================= */}
      {bookingModalOpen && (
        <div className="modal-backdrop" onClick={() => setBookingModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t.admin.dashboard.newBooking}</h3>
              <button type="button" className="btn-icon" onClick={() => setBookingModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <form className="form-stack" onSubmit={handleAdminCreateBooking}>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>{t.booking.fullName} *</label>
                    <input name="guestName" className="form-control" required />
                  </div>
                  <div className="form-group">
                    <label>{t.booking.phone} *</label>
                    <input name="phone" className="form-control" required />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>{t.nav.rooms}</label>
                    <select name="roomId" className="form-control">
                      {state.rooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          №{r.number} — {localize(r.name, lang)} ({formatMoney(r.price, currency)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Channel</label>
                    <select name="source" className="form-control">
                      <option value="Direct Call">Direct Call</option>
                      <option value="Website">Website</option>
                      <option value="Booking.com">Booking.com</option>
                      <option value="Walk-in">Walk-in</option>
                      <option value="Instagram">Instagram</option>
                    </select>
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>{t.booking.checkIn}</label>
                    <input type="date" name="checkIn" className="form-control" defaultValue={addDaysISO(0)} required />
                  </div>
                  <div className="form-group">
                    <label>{t.booking.checkOut}</label>
                    <input type="date" name="checkOut" className="form-control" defaultValue={addDaysISO(2)} required />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>{t.booking.guests}</label>
                    <input type="number" name="guests" className="form-control" defaultValue={2} min={1} max={6} />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select name="status" className="form-control" defaultValue="confirmed">
                      <option value="confirmed">{t.admin.statusLabels.confirmed}</option>
                      <option value="checked_in">{t.admin.statusLabels.checked_in}</option>
                      <option value="pending">{t.admin.statusLabels.pending}</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">
                  {t.admin.actions.add}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ======================= ADD SERVICE MODAL ======================= */}
      {serviceModalOpen && (
        <div className="modal-backdrop" onClick={() => setServiceModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t.admin.actions.add} — {t.admin.sidebar.services}</h3>
              <button type="button" className="btn-icon" onClick={() => setServiceModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <form className="form-stack" onSubmit={handleAddService}>
                <div className="form-group">
                  <label>Title *</label>
                  <input name="title" className="form-control" required />
                </div>
                <div className="form-group">
                  <label>Price USD (0 = Complimentary)</label>
                  <input type="number" name="price" className="form-control" defaultValue={0} min={0} />
                </div>
                <div className="form-group">
                  <label>Image</label>
                  <select name="image" className="form-control">
                    {PRESET_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea name="desc" className="form-control" />
                </div>
                <button type="submit" className="btn btn-primary">
                  {t.admin.actions.save}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ======================= INVOICE PRINT MODAL ======================= */}
      {invoiceBooking && (
        <div className="modal-backdrop" onClick={() => setInvoiceBooking(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header no-print">
              <h3>Invoice • {invoiceBooking.code}</h3>
              <button type="button" className="btn-icon" onClick={() => setInvoiceBooking(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body receipt-card">
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem' }}>
                {state.settings.hotelName}
              </h2>
              <p style={{ color: 'var(--text-soft)', fontSize: '0.84rem' }}>{state.settings.address}</p>
              <div className="receipt-code">{invoiceBooking.code}</div>
              <div className="booking-summary-box" style={{ textAlign: 'left', maxWidth: 460, margin: '10px auto 20px' }}>
                <div className="summary-row"><span>Guest</span><strong>{invoiceBooking.guestName}</strong></div>
                <div className="summary-row"><span>Phone</span><strong>{invoiceBooking.phone}</strong></div>
                <div className="summary-row"><span>Room</span><strong>{invoiceBooking.roomName}</strong></div>
                <div className="summary-row"><span>Dates</span><strong>{invoiceBooking.checkIn} → {invoiceBooking.checkOut}</strong></div>
                <div className="summary-row total">
                  <span>Total</span>
                  <span style={{ color: 'var(--accent)' }}>{formatMoney(invoiceBooking.totalUSD, currency)}</span>
                </div>
              </div>
              <div className="no-print" style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                <button type="button" className="btn btn-primary" onClick={() => window.print()}>
                  <Printer size={16} /> {t.admin.actions.print}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================= REPLY REVIEW MODAL ======================= */}
      {replyReview && (
        <div className="modal-backdrop" onClick={() => setReplyReview(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t.admin.actions.reply} — {replyReview.name}</h3>
              <button type="button" className="btn-icon" onClick={() => setReplyReview(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <form
                className="form-stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  setState((prev) => ({
                    ...prev,
                    reviews: prev.reviews.map((x) =>
                      x.id === replyReview.id ? { ...x, reply: replyText, approved: true } : x
                    ),
                  }));
                  setReplyReview(null);
                  showToast(t.admin.actions.save);
                }}
              >
                <textarea
                  className="form-control"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Thank you for staying with us..."
                  required
                />
                <button type="submit" className="btn btn-primary">
                  {t.admin.actions.save}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
