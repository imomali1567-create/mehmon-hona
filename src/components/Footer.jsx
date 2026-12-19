import React, { useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Snowflake,
  Globe,
} from 'lucide-react';
import { LANGUAGES } from '../data/translations';

export default function Footer({
  t,
  lang,
  setLang,
  snowEnabled,
  onToggleSnow,
  settings,
  onSubscribe,
  onOpenAdmin,
}) {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    onSubscribe(email.trim());
    setEmail('');
    setDone(true);
    setTimeout(() => setDone(false), 4000);
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="brand" style={{ marginBottom: 16 }}>
              <div className="brand-mark">
                <Crown size={20} />
              </div>
              <div className="brand-text">
                <span className="brand-name">{settings.hotelName}</span>
                <span className="brand-sub">{t.brandSub}</span>
              </div>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.68 }}>
              {t.footer.description}
            </p>
            <div className="social-row">
              <a href="#contact" className="btn-icon" aria-label="Instagram">
                <Instagram size={17} />
              </a>
              <a href="#contact" className="btn-icon" aria-label="Telegram">
                <Send size={16} />
              </a>
              <a href={`tel:${settings.phone}`} className="btn-icon" aria-label="Phone">
                <Phone size={16} />
              </a>
              <a href={`mailto:${settings.email}`} className="btn-icon" aria-label="Email">
                <Mail size={16} />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>{t.footer.quickLinks}</h4>
            <ul className="footer-links">
              <li>
                <button type="button" onClick={() => scrollTo('hero')}>{t.nav.home}</button>
              </li>
              <li>
                <button type="button" onClick={() => scrollTo('rooms')}>{t.nav.rooms}</button>
              </li>
              <li>
                <button type="button" onClick={() => scrollTo('offers')}>{t.nav.offers}</button>
              </li>
              <li>
                <button type="button" onClick={() => scrollTo('gallery')}>{t.nav.gallery}</button>
              </li>
              <li>
                <button type="button" onClick={() => scrollTo('reviews')}>{t.nav.reviews}</button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{t.footer.servicesTitle}</h4>
            <ul className="footer-links">
              <li style={{ color: 'var(--text-muted)', fontSize: '0.88rem', display: 'flex', gap: 8 }}>
                <MapPin size={15} color="var(--accent)" style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{settings.address}</span>
              </li>
              <li style={{ color: 'var(--text-muted)', fontSize: '0.88rem', display: 'flex', gap: 8 }}>
                <Phone size={15} color="var(--accent)" style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{settings.phone}</span>
              </li>
              <li style={{ color: 'var(--text-muted)', fontSize: '0.88rem', display: 'flex', gap: 8 }}>
                <Mail size={15} color="var(--accent)" style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{settings.email}</span>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{t.footer.newsletterTitle}</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              {t.footer.newsletterDesc}
            </p>
            <form className="newsletter-form" onSubmit={handleSubmit}>
              <input
                type="email"
                className="form-control"
                placeholder={t.footer.newsletterPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ height: 44 }}>
                <Send size={15} />
              </button>
            </form>
            {done && (
              <p
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  color: 'var(--emerald)',
                  fontSize: '0.82rem',
                  marginTop: 8,
                }}
              >
                <CheckCircle2 size={14} /> {t.footer.subscribed}
              </p>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {settings.hotelName}. {t.footer.rights}
          </span>
          <div className="footer-bottom-actions">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Globe size={14} color="var(--accent)" />
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  style={{
                    fontSize: '0.76rem',
                    fontWeight: lang === l.code ? 800 : 500,
                    color: lang === l.code ? 'var(--accent)' : 'var(--text-soft)',
                  }}
                >
                  {l.short}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onToggleSnow}
            >
              <Snowflake size={14} />
              {snowEnabled ? t.controls.snowOff : t.controls.snowOn}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onOpenAdmin}
            >
              <ShieldCheck size={14} /> {t.footer.adminLink}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
