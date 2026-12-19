import React, { useMemo, useState } from 'react';
import { CheckCircle2, Printer, Tag, X } from 'lucide-react';
import { PROMO_CODES } from '../data/initialData';
import {
  addDaysISO,
  calcNights,
  formatMoney,
  generateBookingCode,
  localize,
} from '../utils/storage';

export default function BookingModal({
  room,
  lang,
  t,
  currency,
  taxPercent = 8,
  initialCheckIn,
  initialCheckOut,
  initialGuests = 2,
  initialPromo = '',
  onClose,
  onCreateBooking,
}) {
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [checkIn, setCheckIn] = useState(initialCheckIn || addDaysISO(1));
  const [checkOut, setCheckOut] = useState(initialCheckOut || addDaysISO(3));
  const [guests, setGuests] = useState(Math.min(initialGuests, room.capacity));
  const [promoInput, setPromoInput] = useState(initialPromo);
  const [appliedPromo, setAppliedPromo] = useState(
    initialPromo && PROMO_CODES[initialPromo.toUpperCase()]
      ? initialPromo.toUpperCase()
      : ''
  );
  const [promoStatus, setPromoStatus] = useState('');
  const [extras, setExtras] = useState({
    breakfast: true,
    transfer: false,
    spa: false,
  });
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const nights = calcNights(checkIn, checkOut);
  const baseRate =
    room.discount > 0 ? Math.round(room.price * (1 - room.discount / 100)) : room.price;

  const totals = useMemo(() => {
    const roomSubtotal = baseRate * nights;
    const extrasTotal =
      (extras.breakfast ? 18 * nights : 0) +
      (extras.transfer ? 35 : 0) +
      (extras.spa ? 28 : 0);
    const promoPercent = appliedPromo ? PROMO_CODES[appliedPromo]?.discountPercent || 0 : 0;
    const discountAmount = Math.round(((roomSubtotal + extrasTotal) * promoPercent) / 100);
    const taxable = roomSubtotal + extrasTotal - discountAmount;
    const taxAmount = Math.round((taxable * taxPercent) / 100);
    return {
      roomSubtotal,
      extrasTotal,
      promoPercent,
      discountAmount,
      taxAmount,
      grandTotal: taxable + taxAmount,
    };
  }, [baseRate, nights, extras, appliedPromo, taxPercent]);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoStatus('ok');
    } else {
      setAppliedPromo('');
      setPromoStatus('err');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!guestName.trim() || !phone.trim() || new Date(checkOut) <= new Date(checkIn)) {
      setError(t.booking.validationErr);
      return;
    }
    setError('');
    const newBooking = {
      id: `bk-${Date.now()}`,
      code: generateBookingCode(),
      guestName: guestName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      roomId: room.id,
      roomName: localize(room.name, lang),
      checkIn,
      checkOut,
      nights,
      guests: Number(guests),
      totalUSD: totals.grandTotal,
      status: 'pending',
      source: 'Website',
      promoCode: appliedPromo,
      extras: Object.keys(extras).filter((k) => extras[k]),
      notes: notes.trim(),
      createdAt: new Date().toISOString().split('T')[0],
    };
    onCreateBooking(newBooking);
    setConfirmed(newBooking);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header no-print">
          <div>
            <span className="product-cat">{localize(room.name, lang)}</span>
            <h3>{t.booking.title}</h3>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {confirmed ? (
            <div className="receipt-card">
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'var(--emerald-soft)',
                  color: 'var(--emerald)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <CheckCircle2 size={32} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: 8 }}>
                {t.booking.successTitle}
              </h3>
              <p style={{ color: 'var(--text-muted)', maxWidth: 460, margin: '0 auto' }}>
                {t.booking.successDesc}
              </p>

              <div className="receipt-code">{confirmed.code}</div>

              <div className="booking-summary-box" style={{ textAlign: 'left', maxWidth: 460, margin: '12px auto 22px' }}>
                <div className="summary-row">
                  <span>{t.booking.fullName}</span>
                  <strong style={{ color: 'var(--text)' }}>{confirmed.guestName}</strong>
                </div>
                <div className="summary-row">
                  <span>{t.nav.rooms}</span>
                  <strong style={{ color: 'var(--text)' }}>{confirmed.roomName}</strong>
                </div>
                <div className="summary-row">
                  <span>{t.booking.checkIn}</span>
                  <strong style={{ color: 'var(--text)' }}>{confirmed.checkIn}</strong>
                </div>
                <div className="summary-row">
                  <span>{t.booking.checkOut}</span>
                  <strong style={{ color: 'var(--text)' }}>{confirmed.checkOut}</strong>
                </div>
                <div className="summary-row total">
                  <span>{t.booking.grandTotal}</span>
                  <span style={{ color: 'var(--accent)' }}>
                    {formatMoney(confirmed.totalUSD, currency)}
                  </span>
                </div>
              </div>

              <div className="no-print" style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
                <button type="button" className="btn btn-outline" onClick={() => window.print()}>
                  <Printer size={16} /> {t.booking.printReceipt}
                </button>
                <button type="button" className="btn btn-primary" onClick={onClose}>
                  {t.booking.done}
                </button>
              </div>
            </div>
          ) : (
            <form className="form-stack" onSubmit={handleSubmit}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 4 }}>
                {t.booking.subtitle}
              </p>

              {error && <div className="login-error">{error}</div>}

              <div className="form-grid-2">
                <div className="form-group">
                  <label>{t.booking.fullName} *</label>
                  <input
                    className="form-control"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Azizbek Karimov"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>{t.booking.phone} *</label>
                  <input
                    className="form-control"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>{t.booking.email}</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="guest@example.com"
                  />
                </div>
                <div className="form-group">
                  <label>{t.booking.guests}</label>
                  <select
                    className="form-control"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                  >
                    {Array.from({ length: room.capacity }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} {t.rooms.guestsShort}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>{t.booking.checkIn}</label>
                  <input
                    type="date"
                    className="form-control"
                    value={checkIn}
                    min={addDaysISO(0)}
                    onChange={(e) => setCheckIn(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>{t.booking.checkOut}</label>
                  <input
                    type="date"
                    className="form-control"
                    value={checkOut}
                    min={checkIn}
                    onChange={(e) => setCheckOut(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>{t.booking.extras}</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label className="extra-check">
                    <input
                      type="checkbox"
                      checked={extras.breakfast}
                      onChange={(e) => setExtras({ ...extras, breakfast: e.target.checked })}
                    />
                    <span>{t.booking.extraBreakfast}</span>
                  </label>
                  <label className="extra-check">
                    <input
                      type="checkbox"
                      checked={extras.transfer}
                      onChange={(e) => setExtras({ ...extras, transfer: e.target.checked })}
                    />
                    <span>{t.booking.extraTransfer}</span>
                  </label>
                  <label className="extra-check">
                    <input
                      type="checkbox"
                      checked={extras.spa}
                      onChange={(e) => setExtras({ ...extras, spa: e.target.checked })}
                    />
                    <span>{t.booking.extraSpa}</span>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>{t.booking.promoCode}</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="form-control"
                    placeholder="WELCOME10 / REGISTON15"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                  />
                  <button type="button" className="btn btn-outline" onClick={handleApplyPromo}>
                    <Tag size={15} /> {t.booking.apply}
                  </button>
                </div>
                {promoStatus === 'ok' && (
                  <small style={{ color: 'var(--emerald)' }}>
                    {t.booking.promoApplied} (-{totals.promoPercent}%)
                  </small>
                )}
                {promoStatus === 'err' && (
                  <small style={{ color: 'var(--rose)' }}>{t.booking.promoInvalid}</small>
                )}
              </div>

              <div className="form-group">
                <label>{t.booking.notes}</label>
                <input
                  className="form-control"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.booking.notesPlaceholder}
                />
              </div>

              <div className="booking-summary-box">
                <div className="summary-row">
                  <span>
                    {t.booking.roomTotal} ({nights} {t.booking.nights} × {formatMoney(baseRate, currency)})
                  </span>
                  <span>{formatMoney(totals.roomSubtotal, currency)}</span>
                </div>
                <div className="summary-row">
                  <span>{t.booking.extrasTotal}</span>
                  <span>{formatMoney(totals.extrasTotal, currency)}</span>
                </div>
                {totals.discountAmount > 0 && (
                  <div className="summary-row" style={{ color: 'var(--emerald)' }}>
                    <span>
                      {t.booking.discount} ({appliedPromo})
                    </span>
                    <span>-{formatMoney(totals.discountAmount, currency)}</span>
                  </div>
                )}
                <div className="summary-row">
                  <span>
                    {t.booking.tax} ({taxPercent}%)
                  </span>
                  <span>{formatMoney(totals.taxAmount, currency)}</span>
                </div>
                <div className="summary-row total">
                  <span>{t.booking.grandTotal}</span>
                  <span style={{ color: 'var(--accent)' }}>
                    {formatMoney(totals.grandTotal, currency)}
                  </span>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', height: 48 }}>
                {t.booking.confirm}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
