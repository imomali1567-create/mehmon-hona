import React, { useState } from 'react';
import {
  Check,
  Coffee,
  ShieldCheck,
  Sparkles,
  Star,
  Tv,
  Wifi,
  Wind,
  X,
} from 'lucide-react';
import { formatMoney, localize } from '../utils/storage';

const AMENITY_META = {
  wifi: { icon: Wifi, label: 'Wi-Fi 6' },
  breakfast: { icon: Coffee, label: 'Breakfast' },
  spa: { icon: Sparkles, label: 'Royal Spa' },
  balcony: { icon: Wind, label: 'Balcony' },
  bar: { icon: Coffee, label: 'Mini Bar' },
  concierge: { icon: ShieldCheck, label: '24/7 Butler' },
  ac: { icon: Wind, label: 'Climate Control' },
  tv: { icon: Tv, label: '65" Smart TV' },
  safe: { icon: ShieldCheck, label: 'Digital Safe' },
};

export default function RoomDetailModal({ room, lang, t, currency, onClose, onBook }) {
  const images = room.gallery?.length ? room.gallery : [room.image];
  const [activeImg, setActiveImg] = useState(images[0]);

  const discountedPrice =
    room.discount > 0 ? Math.round(room.price * (1 - room.discount / 100)) : room.price;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="product-cat">
              {t.rooms[room.category]} • №{room.number}
            </span>
            <h3>{localize(room.name, lang)}</h3>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="room-detail-layout">
            <div>
              <img
                src={activeImg}
                alt={localize(room.name, lang)}
                className="gallery-main-img"
              />
              <div className="gallery-thumbs">
                {images.slice(0, 3).map((url, idx) => (
                  <button
                    key={url + idx}
                    type="button"
                    className={`gallery-thumb ${activeImg === url ? 'active' : ''}`}
                    onClick={() => setActiveImg(url)}
                  >
                    <img src={url} alt="" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  {room.discount > 0 && (
                    <span style={{ textDecoration: 'line-through', color: 'var(--text-soft)' }}>
                      {formatMoney(room.price, currency)}
                    </span>
                  )}
                  <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent)', fontFamily: 'var(--font-display)' }}>
                    {formatMoney(discountedPrice, currency)}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    / {t.rooms.perNight}
                  </span>
                </div>
                <span className="product-rating">
                  <Star size={16} fill="#f59e0b" color="#f59e0b" />
                  {Number(room.rating).toFixed(1)}
                </span>
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.65 }}>
                {localize(room.description, lang)}
              </p>

              <div className="specs-grid">
                <div className="spec-box">
                  <small>{t.roomModal.area}</small>
                  <strong>{room.area} m²</strong>
                </div>
                <div className="spec-box">
                  <small>{t.roomModal.floor}</small>
                  <strong>{room.floor}</strong>
                </div>
                <div className="spec-box">
                  <small>{t.roomModal.capacity}</small>
                  <strong>
                    {room.capacity} {t.rooms.guestsShort}
                  </strong>
                </div>
                <div className="spec-box">
                  <small>{t.roomModal.bed}</small>
                  <strong>{localize(room.bed, lang)}</strong>
                </div>
                <div className="spec-box">
                  <small>{t.roomModal.view}</small>
                  <strong>{localize(room.view, lang)}</strong>
                </div>
                <div className="spec-box">
                  <small>{t.roomModal.status}</small>
                  <strong style={{ color: room.status === 'available' ? 'var(--emerald)' : 'var(--amber)' }}>
                    {t.rooms[room.status] || room.status}
                  </strong>
                </div>
              </div>

              <div>
                <small style={{ fontWeight: 700, color: 'var(--text-soft)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  {t.roomModal.amenities}
                </small>
                <div className="amenity-pills">
                  {(room.amenities || []).map((key) => {
                    const meta = AMENITY_META[key] || { icon: Check, label: key };
                    const Icon = meta.icon;
                    return (
                      <span key={key} className="amenity-pill">
                        <Icon size={13} color="var(--accent)" />
                        {meta.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--emerald)', fontSize: '0.82rem', margin: '18px 0 14px' }}>
                <Check size={15} /> {t.roomModal.freeCancel}
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={room.status === 'maintenance'}
                onClick={() => {
                  onClose();
                  onBook(room);
                }}
              >
                {t.roomModal.instantBook}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
