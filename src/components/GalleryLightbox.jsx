import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { localize } from '../utils/storage';

export default function GalleryLightbox({ items, index, lang, onChange, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChange((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onChange((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, items.length, onChange, onClose]);

  const item = items[index];
  if (!item) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <button
        type="button"
        className="btn-icon"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        style={{ position: 'fixed', top: 24, right: 24, zIndex: 1000 }}
        aria-label="Close"
      >
        <X size={20} />
      </button>

      <button
        type="button"
        className="btn-icon"
        onClick={(e) => {
          e.stopPropagation();
          onChange((index - 1 + items.length) % items.length);
        }}
        style={{ position: 'fixed', left: 24, top: '50%', transform: 'translateY(-50%)', zIndex: 1000 }}
        aria-label="Previous"
      >
        <ChevronLeft size={22} />
      </button>

      <div onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
        <img src={item.url} alt={localize(item.title, lang)} className="lightbox-img" />
        <p style={{ marginTop: 14, color: '#f6f2eb', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
          {localize(item.title, lang)}
          <span style={{ fontSize: '0.9rem', opacity: 0.7, marginLeft: 12, fontFamily: 'var(--font-sans)' }}>
            {index + 1} / {items.length}
          </span>
        </p>
      </div>

      <button
        type="button"
        className="btn-icon"
        onClick={(e) => {
          e.stopPropagation();
          onChange((index + 1) % items.length);
        }}
        style={{ position: 'fixed', right: 24, top: '50%', transform: 'translateY(-50%)', zIndex: 1000 }}
        aria-label="Next"
      >
        <ChevronRight size={22} />
      </button>
    </div>
  );
}
