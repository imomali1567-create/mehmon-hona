import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BedDouble,
  Briefcase,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Copy,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Search,
  Send,
  Sparkles,
  Star,
  Users,
  Utensils,
  Waves,
} from 'lucide-react';
import AdminPanel from './components/AdminPanel';
import BookingModal from './components/BookingModal';
import Footer from './components/Footer';
import GalleryLightbox from './components/GalleryLightbox';
import GuestPortalModal from './components/GuestPortalModal';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import RoomDetailModal from './components/RoomDetailModal';
import SnowOverlay from './components/SnowOverlay';
import ThemeCurtain from './components/ThemeCurtain';
import { createInitialState, INITIAL_GALLERY } from './data/initialData';
import { TRANSLATIONS } from './data/translations';
import {
  addDaysISO,
  formatMoney,
  loadJSON,
  localize,
  saveJSON,
  STORAGE_KEYS,
} from './utils/storage';

const SERVICE_ICONS = {
  waves: Waves,
  utensils: Utensils,
  coffee: Coffee,
  car: Car,
  briefcase: Briefcase,
  sparkles: Sparkles,
};

export default function App() {
  const [state, setState] = useState(() => loadJSON(STORAGE_KEYS.STATE, createInitialState()));
  const [lang, setLang] = useState(() => loadJSON(STORAGE_KEYS.LANG, 'uz'));
  const [theme, setTheme] = useState(() => loadJSON(STORAGE_KEYS.THEME, 'dark'));
  const [snowEnabled, setSnowEnabled] = useState(() => loadJSON(STORAGE_KEYS.SNOW, true));
  const [wishlist, setWishlist] = useState(() => loadJSON(STORAGE_KEYS.WISHLIST, []));
  const [adminAuth, setAdminAuth] = useState(() => loadJSON(STORAGE_KEYS.ADMIN_AUTH, false));
  const [viewMode, setViewMode] = useState(() =>
    window.location.hash === '#/admin' ? 'admin' : 'site'
  );

  // Theme transition visual state
  const [themeTransition, setThemeTransition] = useState(null);

  // Room filter & hero search
  const [roomCategory, setRoomCategory] = useState('all');
  const [roomSort, setRoomSort] = useState('popular');
  const [searchDates, setSearchDates] = useState({
    checkIn: addDaysISO(1),
    checkOut: addDaysISO(3),
    guests: 2,
    roomType: 'all',
  });
  const [activePromo, setActivePromo] = useState('');

  // Modals
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [bookingRoom, setBookingRoom] = useState(null);
  const [portalOpen, setPortalOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [copiedCode, setCopiedCode] = useState('');

  // Forms
  const [reviewForm, setReviewForm] = useState({ name: '', country: '', rating: 5, comment: '' });
  const [contactForm, setContactForm] = useState({ name: '', contact: '', subject: '', message: '' });

  // Toasts
  const [toasts, setToasts] = useState([]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.uz;
  const currency = state.settings.currency || 'USD';

  // Persist to localStorage
  useEffect(() => saveJSON(STORAGE_KEYS.STATE, state), [state]);
  useEffect(() => saveJSON(STORAGE_KEYS.LANG, lang), [lang]);
  useEffect(() => saveJSON(STORAGE_KEYS.SNOW, snowEnabled), [snowEnabled]);
  useEffect(() => saveJSON(STORAGE_KEYS.WISHLIST, wishlist), [wishlist]);
  useEffect(() => saveJSON(STORAGE_KEYS.ADMIN_AUTH, adminAuth), [adminAuth]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveJSON(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  useEffect(() => {
    const onHash = () => setViewMode(window.location.hash === '#/admin' ? 'admin' : 'site');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const showToast = (msg) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, msg }]);
    setTimeout(() => setToasts((prev) => prev.filter((item) => item.id !== id)), 3200);
  };

  /**
   * Dramatic animated theme switch (Dark <-> Light)
   * Uses a glowing orb + sun/moon morph overlay AND View Transition circular clip-path wipe.
   */
  const handleToggleTheme = (event) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const x = event?.clientX ?? window.innerWidth / 2;
    const y = event?.clientY ?? 36;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    setThemeTransition({ target: next, x, y });
    setTimeout(() => setThemeTransition(null), 900);

    const apply = () => {
      document.documentElement.setAttribute('data-theme', next);
      setTheme(next);
    };

    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const vt = document.startViewTransition(apply);
      vt.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      });
    } else {
      apply();
    }
  };

  const handleToggleSnow = () => {
    setSnowEnabled((prev) => {
      const next = !prev;
      showToast(next ? '❄ ' + t.controls.snowOn : t.controls.snowOff);
      return next;
    });
  };

  const handleToggleSave = (roomId) => {
    setWishlist((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]
    );
  };

  const openAdmin = () => {
    window.location.hash = '#/admin';
    setViewMode('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToSite = () => {
    window.location.hash = '';
    setViewMode('site');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredRooms = useMemo(() => {
    const list = state.rooms.filter((r) => {
      const matchCat = roomCategory === 'all' || r.category === roomCategory;
      const matchGuests = r.capacity >= Number(searchDates.guests || 1);
      return matchCat && matchGuests;
    });
    return [...list].sort((a, b) => {
      if (roomSort === 'priceLow') return a.price - b.price;
      if (roomSort === 'priceHigh') return b.price - a.price;
      if (roomSort === 'rating') return b.rating - a.rating;
      if (roomSort === 'area') return b.area - a.area;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [state.rooms, roomCategory, roomSort, searchDates.guests]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    setRoomCategory(searchDates.roomType || 'all');
    document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCreateBooking = (newBooking) => {
    setState((prev) => ({ ...prev, bookings: [newBooking, ...prev.bookings] }));
    showToast(`${t.booking.successTitle} (${newBooking.code})`);
  };

  const handleCopyPromo = (code) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setActivePromo(code);
    showToast(`${code} — ${t.offers.copied}`);
    setTimeout(() => setCopiedCode(''), 2500);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewForm.name.trim() || !reviewForm.comment.trim()) return;
    const rev = {
      id: `rev-${Date.now()}`,
      name: reviewForm.name.trim(),
      country: reviewForm.country.trim() || 'Samarkand',
      rating: reviewForm.rating,
      date: addDaysISO(0),
      approved: false, // goes to Admin moderation queue!
      room: '',
      comment: {
        uz: reviewForm.comment.trim(),
        ru: reviewForm.comment.trim(),
        en: reviewForm.comment.trim(),
      },
      reply: '',
    };
    setState((prev) => ({ ...prev, reviews: [rev, ...prev.reviews] }));
    setReviewForm({ name: '', country: '', rating: 5, comment: '' });
    showToast(t.reviews.submitted);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.message.trim()) return;
    const msg = {
      id: `msg-${Date.now()}`,
      name: contactForm.name.trim(),
      contact: contactForm.contact.trim(),
      subject: contactForm.subject.trim() || 'General',
      message: contactForm.message.trim(),
      date: addDaysISO(0),
      read: false,
    };
    setState((prev) => ({ ...prev, messages: [msg, ...prev.messages] }));
    setContactForm({ name: '', contact: '', subject: '', message: '' });
    showToast(t.contact.sent);
  };

  const handleSubscribe = (email) => {
    setState((prev) => ({
      ...prev,
      subscribers: prev.subscribers?.includes(email)
        ? prev.subscribers
        : [...(prev.subscribers || []), email],
    }));
    showToast(t.footer.subscribed);
  };

  const handleResetDemo = () => {
    setState(createInitialState());
    showToast('Demo data restored ✓');
  };

  const approvedReviews = state.reviews.filter((r) => r.approved);
  const activeServices = state.services.filter((s) => s.active);

  return (
    <div className="app-root">
      {/* Global Snowfall Overlay */}
      <SnowOverlay enabled={snowEnabled} />

      {/* Dramatic Theme Transition Curtain */}
      <ThemeCurtain transition={themeTransition} />

      {viewMode === 'admin' ? (
        <AdminPanel
          t={t}
          lang={lang}
          setLang={setLang}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          snowEnabled={snowEnabled}
          onToggleSnow={handleToggleSnow}
          state={state}
          setState={setState}
          isAuthenticated={adminAuth}
          onLoginSuccess={() => {
            setAdminAuth(true);
            showToast('Welcome back, Admin ✓');
          }}
          onLogout={() => {
            setAdminAuth(false);
            showToast('Signed out');
          }}
          onBackToSite={backToSite}
          onResetDemo={handleResetDemo}
          showToast={showToast}
        />
      ) : (
        <>
          <Header
            t={t}
            lang={lang}
            setLang={setLang}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            snowEnabled={snowEnabled}
            onToggleSnow={handleToggleSnow}
            wishlistCount={wishlist.length}
            onOpenPortal={() => setPortalOpen(true)}
            onOpenAdmin={openAdmin}
            hotelName={state.settings.hotelName}
          />

          <main>
            {/* ==================== HERO SECTION ==================== */}
            <section id="hero" className="hero">
              <div className="hero-bg">
                <img src="/images/hero-hotel.jpg" alt={state.settings.hotelName} />
              </div>
              <div className="hero-overlay" />

              <div className="container hero-content">
                <div className="hero-text">
                  <span className="hero-eyebrow">
                    <Sparkles size={14} /> {t.hero.eyebrow}
                  </span>
                  <h1 className="hero-title">
                    {t.hero.titleStart}{' '}
                    <em>{t.hero.titleAccent}</em>{' '}
                    {t.hero.titleEnd}
                  </h1>
                  <p className="hero-subtitle">{t.hero.subtitle}</p>
                  <div className="hero-ctas">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setBookingRoom(state.rooms[0])}
                    >
                      {t.hero.ctaPrimary}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() =>
                        document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' })
                      }
                    >
                      {t.hero.ctaSecondary}
                    </button>
                  </div>
                </div>

                {/* Live Booking Search Bar */}
                <form className="hero-search-bar" onSubmit={handleHeroSearch}>
                  <div className="search-field">
                    <label>
                      <Calendar size={13} color="var(--accent)" /> {t.hero.checkIn}
                    </label>
                    <input
                      type="date"
                      value={searchDates.checkIn}
                      min={addDaysISO(0)}
                      onChange={(e) => setSearchDates({ ...searchDates, checkIn: e.target.value })}
                    />
                  </div>
                  <div className="search-field">
                    <label>
                      <Calendar size={13} color="var(--accent)" /> {t.hero.checkOut}
                    </label>
                    <input
                      type="date"
                      value={searchDates.checkOut}
                      min={searchDates.checkIn}
                      onChange={(e) => setSearchDates({ ...searchDates, checkOut: e.target.value })}
                    />
                  </div>
                  <div className="search-field">
                    <label>
                      <Users size={13} color="var(--accent)" /> {t.hero.guests}
                    </label>
                    <select
                      value={searchDates.guests}
                      onChange={(e) => setSearchDates({ ...searchDates, guests: Number(e.target.value) })}
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n} {t.hero.guestLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="search-field">
                    <label>
                      <BedDouble size={13} color="var(--accent)" /> {t.hero.roomType}
                    </label>
                    <select
                      value={searchDates.roomType}
                      onChange={(e) => setSearchDates({ ...searchDates, roomType: e.target.value })}
                    >
                      <option value="all">{t.hero.allTypes}</option>
                      <option value="presidential">{t.rooms.presidential}</option>
                      <option value="luxury">{t.rooms.luxury}</option>
                      <option value="family">{t.rooms.family}</option>
                      <option value="standard">{t.rooms.standard}</option>
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ height: 44 }}>
                    <Search size={16} /> {t.hero.searchBtn}
                  </button>
                </form>
              </div>
            </section>

            {/* ==================== STATS STRIP ==================== */}
            <section className="stats-strip">
              <div className="container stats-grid">
                <div className="stat-item">
                  <div className="stat-icon">
                    <BedDouble size={22} />
                  </div>
                  <div>
                    <div className="stat-value">{state.rooms.length * 14}+</div>
                    <div className="stat-label">{t.stats.rooms}</div>
                  </div>
                </div>
                <div className="stat-item">
                  <div className="stat-icon">
                    <Star size={22} />
                  </div>
                  <div>
                    <div className="stat-value">4.95</div>
                    <div className="stat-label">{t.stats.rating}</div>
                  </div>
                </div>
                <div className="stat-item">
                  <div className="stat-icon">
                    <Users size={22} />
                  </div>
                  <div>
                    <div className="stat-value">18,400+</div>
                    <div className="stat-label">{t.stats.guests}</div>
                  </div>
                </div>
                <div className="stat-item">
                  <div className="stat-icon">
                    <Award size={22} />
                  </div>
                  <div>
                    <div className="stat-value">16</div>
                    <div className="stat-label">{t.stats.years}</div>
                  </div>
                </div>
              </div>
            </section>

            {/* ==================== ROOMS (ProductCard.jsx) ==================== */}
            <section id="rooms" className="section">
              <div className="container">
                <div className="section-header centered">
                  <span className="eyebrow">{t.rooms.eyebrow}</span>
                  <h2 className="section-title">{t.rooms.title}</h2>
                  <p className="section-subtitle">{t.rooms.subtitle}</p>
                </div>

                <div className="rooms-toolbar">
                  <div className="filter-tabs">
                    {['all', 'presidential', 'luxury', 'family', 'standard'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`filter-tab ${roomCategory === cat ? 'active' : ''}`}
                        onClick={() => setRoomCategory(cat)}
                      >
                        {t.rooms[cat]}
                      </button>
                    ))}
                  </div>

                  <div className="sort-box">
                    <select
                      className="form-control"
                      style={{ height: 40, width: 'auto' }}
                      value={roomSort}
                      onChange={(e) => setRoomSort(e.target.value)}
                      aria-label={t.rooms.sortBy}
                    >
                      <option value="popular">{t.rooms.sortPopular}</option>
                      <option value="priceLow">{t.rooms.sortPriceLow}</option>
                      <option value="priceHigh">{t.rooms.sortPriceHigh}</option>
                      <option value="rating">{t.rooms.sortRating}</option>
                      <option value="area">{t.rooms.sortArea}</option>
                    </select>
                  </div>
                </div>

                {filteredRooms.length === 0 ? (
                  <div className="empty-state">
                    <p style={{ marginBottom: 14 }}>{t.rooms.noResults}</p>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {
                        setRoomCategory('all');
                        setSearchDates((s) => ({ ...s, guests: 1 }));
                      }}
                    >
                      {t.rooms.resetFilters}
                    </button>
                  </div>
                ) : (
                  <div className="rooms-grid">
                    {filteredRooms.map((room) => (
                      <ProductCard
                        key={room.id}
                        room={room}
                        lang={lang}
                        t={t}
                        currency={currency}
                        isSaved={wishlist.includes(room.id)}
                        onToggleSave={handleToggleSave}
                        onViewDetails={(r) => setSelectedRoom(r)}
                        onBookNow={(r) => setBookingRoom(r)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* ==================== SERVICES ==================== */}
            <section id="services" className="section section-alt">
              <div className="container">
                <div className="section-header centered">
                  <span className="eyebrow">{t.services.eyebrow}</span>
                  <h2 className="section-title">{t.services.title}</h2>
                  <p className="section-subtitle">{t.services.subtitle}</p>
                </div>

                <div className="services-grid">
                  {activeServices.map((srv) => {
                    const Icon = SERVICE_ICONS[srv.icon] || Sparkles;
                    return (
                      <article key={srv.id} className="service-card">
                        <div className="service-media">
                          <img src={srv.image} alt={localize(srv.title, lang)} loading="lazy" />
                          <span className="service-price-pill">
                            {srv.price === 0
                              ? t.services.included
                              : `${formatMoney(srv.price, currency)}`}
                          </span>
                        </div>
                        <div className="service-body">
                          <div className="service-icon-wrap">
                            <Icon size={20} />
                          </div>
                          <h3>{localize(srv.title, lang)}</h3>
                          <p>{localize(srv.description, lang)}</p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* ==================== OFFERS ==================== */}
            <section id="offers" className="section">
              <div className="container">
                <div className="section-header centered">
                  <span className="eyebrow">{t.offers.eyebrow}</span>
                  <h2 className="section-title">{t.offers.title}</h2>
                  <p className="section-subtitle">{t.offers.subtitle}</p>
                </div>

                <div className="offers-grid">
                  {[
                    {
                      badge: t.offers.card1Badge,
                      title: t.offers.card1Title,
                      desc: t.offers.card1Desc,
                      code: 'WELCOME10',
                    },
                    {
                      badge: t.offers.card2Badge,
                      title: t.offers.card2Title,
                      desc: t.offers.card2Desc,
                      code: 'REGISTON15',
                    },
                  ].map((offer) => (
                    <div key={offer.code} className="offer-card">
                      <span className="badge badge-gold" style={{ width: 'fit-content' }}>
                        {offer.badge}
                      </span>
                      <h3>{offer.title}</h3>
                      <p>{offer.desc}</p>
                      <div className="promo-bar">
                        <span className="promo-code-chip">{offer.code}</span>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleCopyPromo(offer.code)}
                        >
                          {copiedCode === offer.code ? <Check size={14} /> : <Copy size={14} />}
                          {copiedCode === offer.code ? t.offers.copied : t.offers.copyCode}
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setActivePromo(offer.code);
                            setBookingRoom(state.rooms[0]);
                          }}
                        >
                          {t.offers.useOffer}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ==================== GALLERY ==================== */}
            <section id="gallery" className="section section-alt">
              <div className="container">
                <div className="section-header centered">
                  <span className="eyebrow">{t.gallery.eyebrow}</span>
                  <h2 className="section-title">{t.gallery.title}</h2>
                  <p className="section-subtitle">{t.gallery.subtitle}</p>
                </div>

                <div className="gallery-grid">
                  {INITIAL_GALLERY.map((item, idx) => (
                    <div
                      key={item.id}
                      className="gallery-item"
                      onClick={() => setLightboxIdx(idx)}
                      role="button"
                      tabIndex={0}
                    >
                      <img src={item.url} alt={localize(item.title, lang)} loading="lazy" />
                      <div className="gallery-caption">
                        <span>{localize(item.title, lang)}</span>
                        <Maximize2 size={18} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ==================== REVIEWS ==================== */}
            <section id="reviews" className="section">
              <div className="container">
                <div className="section-header">
                  <span className="eyebrow">{t.reviews.eyebrow}</span>
                  <h2 className="section-title">{t.reviews.title}</h2>
                  <p className="section-subtitle">{t.reviews.subtitle}</p>
                </div>

                <div className="reviews-layout">
                  <div className="reviews-list">
                    {approvedReviews.map((rev) => (
                      <article key={rev.id} className="review-card">
                        <div className="review-head">
                          <div className="reviewer-meta">
                            <div className="reviewer-avatar">{rev.name.charAt(0)}</div>
                            <div>
                              <strong>{rev.name}</strong>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-soft)' }}>
                                {rev.country} • {rev.date}
                              </div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: 2 }}>
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />
                            ))}
                          </div>
                        </div>
                        <p className="review-comment">{localize(rev.comment, lang)}</p>
                        {rev.reply && (
                          <div className="review-reply">
                            <strong>{t.reviews.replyLabel}</strong> {rev.reply}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>

                  <div className="review-form-card">
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', marginBottom: 14 }}>
                      {t.reviews.leaveReview}
                    </h3>
                    <form className="form-stack" onSubmit={handleReviewSubmit}>
                      <div className="form-group">
                        <label>{t.reviews.yourName} *</label>
                        <input
                          className="form-control"
                          required
                          value={reviewForm.name}
                          onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>{t.reviews.country}</label>
                        <input
                          className="form-control"
                          value={reviewForm.country}
                          onChange={(e) => setReviewForm({ ...reviewForm, country: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>{t.reviews.rating}</label>
                        <div className="star-picker">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              className={`star-btn ${reviewForm.rating >= s ? 'active' : ''}`}
                              onClick={() => setReviewForm({ ...reviewForm, rating: s })}
                            >
                              <Star
                                size={22}
                                fill={reviewForm.rating >= s ? 'currentColor' : 'none'}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="form-group">
                        <label>{t.reviews.comment} *</label>
                        <textarea
                          className="form-control"
                          required
                          value={reviewForm.comment}
                          onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                        />
                      </div>
                      <button type="submit" className="btn btn-primary">
                        {t.reviews.submit}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </section>

            {/* ==================== CONTACT ==================== */}
            <section id="contact" className="section section-alt">
              <div className="container">
                <div className="section-header centered">
                  <span className="eyebrow">{t.contact.eyebrow}</span>
                  <h2 className="section-title">{t.contact.title}</h2>
                  <p className="section-subtitle">{t.contact.subtitle}</p>
                </div>

                <div className="contact-grid">
                  <div className="contact-info-card">
                    <div className="contact-items">
                      <div className="contact-item">
                        <div className="contact-icon"><MapPin size={19} /></div>
                        <div>
                          <small style={{ color: 'var(--text-soft)' }}>{t.contact.addressLabel}</small>
                          <div style={{ fontWeight: 600 }}>{state.settings.address}</div>
                        </div>
                      </div>
                      <div className="contact-item">
                        <div className="contact-icon"><Phone size={19} /></div>
                        <div>
                          <small style={{ color: 'var(--text-soft)' }}>{t.contact.phoneLabel}</small>
                          <div style={{ fontWeight: 600 }}>{state.settings.phone}</div>
                        </div>
                      </div>
                      <div className="contact-item">
                        <div className="contact-icon"><Mail size={19} /></div>
                        <div>
                          <small style={{ color: 'var(--text-soft)' }}>{t.contact.emailLabel}</small>
                          <div style={{ fontWeight: 600 }}>{state.settings.email}</div>
                        </div>
                      </div>
                      <div className="contact-item">
                        <div className="contact-icon"><Clock size={19} /></div>
                        <div>
                          <small style={{ color: 'var(--text-soft)' }}>{t.contact.hoursLabel}</small>
                          <div style={{ fontWeight: 600 }}>
                            {state.settings.checkInTime} / {state.settings.checkOutTime}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="contact-map-banner">
                      <img src="/images/hero-hotel.jpg" alt="Location" />
                      <div className="contact-map-overlay">
                        <strong style={{ fontSize: '1.02rem' }}>{t.contact.directions}</strong>
                        <small style={{ opacity: 0.85 }}>{t.contact.mapNote}</small>
                      </div>
                    </div>
                  </div>

                  <div className="contact-form-card">
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', marginBottom: 16 }}>
                      {t.contact.formTitle}
                    </h3>
                    <form className="form-stack" onSubmit={handleContactSubmit}>
                      <div className="form-grid-2">
                        <div className="form-group">
                          <label>{t.contact.name} *</label>
                          <input
                            className="form-control"
                            required
                            value={contactForm.name}
                            onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label>{t.contact.email} *</label>
                          <input
                            className="form-control"
                            required
                            value={contactForm.contact}
                            onChange={(e) => setContactForm({ ...contactForm, contact: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="form-group">
                        <label>{t.contact.subject}</label>
                        <input
                          className="form-control"
                          value={contactForm.subject}
                          onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>{t.contact.message} *</label>
                        <textarea
                          className="form-control"
                          required
                          value={contactForm.message}
                          onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        />
                      </div>
                      <button type="submit" className="btn btn-primary" style={{ height: 48 }}>
                        <Send size={16} /> {t.contact.send}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </section>
          </main>

          <Footer
            t={t}
            lang={lang}
            setLang={setLang}
            snowEnabled={snowEnabled}
            onToggleSnow={handleToggleSnow}
            settings={state.settings}
            onSubscribe={handleSubscribe}
            onOpenAdmin={openAdmin}
          />
        </>
      )}

      {/* ==================== MODALS ==================== */}
      {selectedRoom && (
        <RoomDetailModal
          room={selectedRoom}
          lang={lang}
          t={t}
          currency={currency}
          onClose={() => setSelectedRoom(null)}
          onBook={(r) => setBookingRoom(r)}
        />
      )}

      {bookingRoom && (
        <BookingModal
          room={bookingRoom}
          lang={lang}
          t={t}
          currency={currency}
          taxPercent={state.settings.taxPercent}
          initialCheckIn={searchDates.checkIn}
          initialCheckOut={searchDates.checkOut}
          initialGuests={searchDates.guests}
          initialPromo={activePromo}
          onClose={() => setBookingRoom(null)}
          onCreateBooking={handleCreateBooking}
        />
      )}

      {portalOpen && (
        <GuestPortalModal
          lang={lang}
          t={t}
          currency={currency}
          bookings={state.bookings}
          rooms={state.rooms}
          wishlist={wishlist}
          onToggleSave={handleToggleSave}
          onBookRoom={(r) => setBookingRoom(r)}
          onOpenAdmin={openAdmin}
          onClose={() => setPortalOpen(false)}
        />
      )}

      {lightboxIdx !== null && (
        <GalleryLightbox
          items={INITIAL_GALLERY}
          index={lightboxIdx}
          lang={lang}
          onChange={setLightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}

      {/* ==================== TOASTS ==================== */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast">
            <CheckCircle2 size={17} color="var(--emerald)" />
            <span>{toast.msg}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
