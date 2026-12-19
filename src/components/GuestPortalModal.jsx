import React, { useState } from 'react';
import { Heart, Search, ShieldCheck, X } from 'lucide-react';
import { formatMoney, localize } from '../utils/storage';

export default function GuestPortalModal({
  lang,
  t,
  currency,
  bookings,
  rooms,
  wishlist,
  onToggleSave,
  onBookRoom,
  onOpenAdmin,
  onClose,
}) {
  const [tab, setTab] = useState('lookup');
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);

  const matchedBookings = searched
    ? bookings.filter((b) => {
        const q = query.trim().toLowerCase();
        if (!q) return false;
        return (
          b.code.toLowerCase().includes(q) ||
          b.phone.toLowerCase().includes(q) ||
          b.email.toLowerCase().includes(q)
        );
      })
    : [];

  const savedRooms = rooms.filter((r) => wishlist.includes(r.id));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{t.portal.title}</h3>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${tab === 'lookup' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setTab('lookup')}
              >
                <Search size={14} /> {t.portal.tabLookup}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${tab === 'saved' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setTab('saved')}
              >
                <Heart size={14} /> {t.portal.tabSaved} ({savedRooms.length})
              </button>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
            >
              <ShieldCheck size={14} /> {t.portal.goAdmin}
            </button>
          </div>

          {tab === 'lookup' ? (
            <div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSearched(true);
                }}
                style={{ display: 'flex', gap: 8, marginBottom: 18 }}
              >
                <input
                  className="form-control"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSearched(false);
                  }}
                  placeholder={t.portal.searchPlaceholder}
                />
                <button type="submit" className="btn btn-primary">
                  {t.portal.searchBtn}
                </button>
              </form>

              {searched && matchedBookings.length === 0 && (
                <div className="empty-state">{t.portal.notFound}</div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {matchedBookings.map((b) => (
                  <div
                    key={b.id}
                    style={{
                      padding: 16,
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border)',
                      background: 'var(--bg-input)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <strong style={{ color: 'var(--accent)' }}>{b.code}</strong>
                        <span className={`badge status-${b.status}`}>
                          {t.admin.statusLabels[b.status] || b.status}
                        </span>
                      </div>
                      <div style={{ fontWeight: 600 }}>{b.roomName}</div>
                      <small style={{ color: 'var(--text-muted)' }}>
                        {b.checkIn} → {b.checkOut} • {b.nights} {t.booking.nights}
                      </small>
                    </div>
                    <strong style={{ fontSize: '1.1rem' }}>
                      {formatMoney(b.totalUSD, currency)}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {savedRooms.length === 0 ? (
                <div className="empty-state">{t.portal.emptySaved}</div>
              ) : (
                savedRooms.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border)',
                      background: 'var(--bg-input)',
                    }}
                  >
                    <img
                      src={r.image}
                      alt={localize(r.name, lang)}
                      style={{ width: 88, height: 60, borderRadius: 10, objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1 }}>
                      <strong>{localize(r.name, lang)}</strong>
                      <div style={{ fontSize: '0.84rem', color: 'var(--accent)', fontWeight: 700 }}>
                        {formatMoney(r.price, currency)} / {t.rooms.perNight}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => onToggleSave(r.id)}
                      title="Remove"
                    >
                      <Heart size={15} fill="#e11d48" color="#e11d48" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        onClose();
                        onBookRoom(r);
                      }}
                    >
                      {t.rooms.bookNow}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
