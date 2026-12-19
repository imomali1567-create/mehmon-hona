import React, { useEffect, useState } from 'react';
import {
  Crown,
  Heart,
  Menu,
  Moon,
  ShieldCheck,
  Snowflake,
  Sun,
  X,
} from 'lucide-react';
import { LANGUAGES } from '../data/translations';

export default function Header({
  t,
  lang,
  setLang,
  theme,
  onToggleTheme,
  snowEnabled,
  onToggleSnow,
  wishlistCount,
  onOpenPortal,
  onOpenAdmin,
  hotelName = 'REGISTON GRAND',
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { id: 'hero', label: t.nav.home },
    { id: 'rooms', label: t.nav.rooms },
    { id: 'services', label: t.nav.services },
    { id: 'offers', label: t.nav.offers },
    { id: 'gallery', label: t.nav.gallery },
    { id: 'reviews', label: t.nav.reviews },
    { id: 'contact', label: t.nav.contact },
  ];

  const scrollToSection = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container header-inner">
          <div className="brand" onClick={() => scrollToSection('hero')} role="button" tabIndex={0}>
            <div className="brand-mark">
              <Crown size={20} strokeWidth={2} />
            </div>
            <div className="brand-text">
              <span className="brand-name">{hotelName}</span>
              <span className="brand-sub">{t.brandSub}</span>
            </div>
          </div>

          <nav className="header-nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="nav-link"
                onClick={() => scrollToSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            {/* 3 Language Switcher */}
            <div className="lang-switcher" role="group" aria-label={t.controls.language}>
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={`lang-btn ${lang === l.code ? 'active' : ''}`}
                  onClick={() => setLang(l.code)}
                  title={l.label}
                >
                  {l.short}
                </button>
              ))}
            </div>

            {/* Snowfall Toggle */}
            <button
              type="button"
              className={`btn-icon ${snowEnabled ? 'active' : ''}`}
              onClick={onToggleSnow}
              title={snowEnabled ? t.controls.snowOff : t.controls.snowOn}
              aria-label={snowEnabled ? t.controls.snowOff : t.controls.snowOn}
            >
              <Snowflake size={17} className={snowEnabled ? 'snow-toggle-active' : ''} />
            </button>

            {/* Dark / Light Mode Animated Toggle */}
            <button
              type="button"
              className="btn-icon"
              onClick={(e) => onToggleTheme(e)}
              title={theme === 'dark' ? t.controls.lightMode : t.controls.darkMode}
              aria-label={theme === 'dark' ? t.controls.lightMode : t.controls.darkMode}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Guest Portal / Saved Rooms */}
            <button
              type="button"
              className="btn-icon"
              onClick={onOpenPortal}
              title={t.nav.portal}
              style={{ position: 'relative' }}
            >
              <Heart size={16} />
              {wishlistCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -3,
                    right: -3,
                    minWidth: 17,
                    height: 17,
                    borderRadius: 99,
                    background: 'var(--accent)',
                    color: 'var(--accent-ink)',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    display: 'grid',
                    placeItems: 'center',
                    padding: '0 4px',
                  }}
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Admin Panel Shortcut */}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onOpenAdmin}
              title={t.nav.admin}
            >
              <ShieldCheck size={15} />
              <span>{t.nav.admin}</span>
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              className="btn-icon mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-drawer">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="nav-link"
              style={{ textAlign: 'left', padding: '10px 14px', fontSize: '0.96rem' }}
              onClick={() => scrollToSection(item.id)}
            >
              {item.label}
            </button>
          ))}
          <div style={{ display: 'flex', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                className={`btn btn-sm ${lang === l.code ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1 }}
                onClick={() => setLang(l.code)}
              >
                {l.short}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setMobileOpen(false);
              onOpenPortal();
            }}
          >
            <Heart size={15} /> {t.nav.portal} ({wishlistCount})
          </button>
        </div>
      )}
    </>
  );
}
