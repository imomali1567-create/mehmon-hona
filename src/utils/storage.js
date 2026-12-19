const STORAGE_KEYS = {
  STATE: 'registon_grand_hotel_state_v1',
  THEME: 'registon_grand_theme_v1',
  LANG: 'registon_grand_lang_v1',
  SNOW: 'registon_grand_snow_v1',
  WISHLIST: 'registon_grand_wishlist_v1',
  ADMIN_AUTH: 'registon_grand_admin_session_v1',
};

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export { STORAGE_KEYS };

export const UZS_RATE = 12850;

export function formatMoney(amountUSD, currency = 'USD') {
  const num = Number(amountUSD) || 0;
  if (currency === 'UZS') {
    const uzs = Math.round(num * UZS_RATE);
    return `${uzs.toLocaleString('en-US').replace(/,/g, ' ')} so'm`;
  }
  return `$${num.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function calcNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

export function addDaysISO(days = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function generateBookingCode() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RG-${rand}`;
}

export function localize(field, lang) {
  if (!field) return '';
  if (typeof field === 'string') return field;
  return field[lang] || field.uz || field.en || field.ru || '';
}

export function exportToCSV(filename, headers, rows) {
  const escape = (val) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.map(escape).join(','),
    ...rows.map((row) => row.map(escape).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
