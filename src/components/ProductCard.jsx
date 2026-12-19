import React from 'react';
import {
  BedDouble,
  Eye,
  Heart,
  Maximize2,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { formatMoney, localize } from '../utils/storage';

/**
 * ProductCard — Luxury hotel room / suite showcase card.
 * Displays live price, discount, availability status, specs, favorite toggle,
 * quick detail view, and instant booking trigger.
 */
export default function ProductCard({
  room,
  lang,
  t,
  currency,
  isSaved,
  onToggleSave,
  onViewDetails,
  onBookNow,
}) {
  const discountedPrice =
    room.discount > 0 ? Math.round(room.price * (1 - room.discount / 100)) : room.price;

  const statusText = t.rooms[room.status] || room.status;
  const catText = t.rooms[room.category] || room.category;

  return (
    <article className="product-card">
      <div className="product-media">
        <img src={room.image} alt={localize(room.name, lang)} loading="lazy" />
        <div className="product-media-overlay" />

        <div className="product-badges">
          {room.featured && (
            <span className="badge badge-gold">
              <Sparkles size={11} /> {t.rooms.featured}
            </span>
          )}
          <span className={`badge status-${room.status}`}>{statusText}</span>
          {room.discount > 0 && (
            <span className="badge" style={{ background: '#e11d48', color: '#fff' }}>
              -{room.discount}%
            </span>
          )}
        </div>

        <button
          type="button"
          className={`product-fav ${isSaved ? 'saved' : ''}`}
          onClick={() => onToggleSave(room.id)}
          title={isSaved ? t.rooms.saved : t.rooms.save}
          aria-label={isSaved ? t.rooms.saved : t.rooms.save}
        >
          <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
        </button>

        <div className="product-price-tag">
          {room.discount > 0 && (
            <span className="product-price-old">{formatMoney(room.price, currency)}</span>
          )}
          <span className="product-price-now">{formatMoney(discountedPrice, currency)}</span>
          <span className="product-price-unit">/ {t.rooms.perNight}</span>
        </div>
      </div>

      <div className="product-body">
        <div className="product-top-row">
          <span className="product-cat">
            {catText} • №{room.number}
          </span>
          <span className="product-rating">
            <Star size={14} fill="#f59e0b" color="#f59e0b" />
            {Number(room.rating).toFixed(1)}
            <small style={{ color: 'var(--text-soft)', fontWeight: 500 }}>
              ({room.reviewsCount || 24})
            </small>
          </span>
        </div>

        <h3 className="product-title">{localize(room.name, lang)}</h3>
        <p className="product-desc">{localize(room.description, lang)}</p>

        <div className="product-meta">
          <span className="meta-chip">
            <Users size={14} /> {room.capacity} {t.rooms.guestsShort}
          </span>
          <span className="meta-chip">
            <Maximize2 size={14} /> {room.area} m²
          </span>
          <span className="meta-chip">
            <BedDouble size={14} /> {room.floor}-fl
          </span>
        </div>

        <div className="product-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onViewDetails(room)}
          >
            <Eye size={14} /> {t.rooms.details}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onBookNow(room)}
            disabled={room.status === 'maintenance'}
            style={room.status === 'maintenance' ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
          >
            {t.rooms.bookNow}
          </button>
        </div>
      </div>
    </article>
  );
}
