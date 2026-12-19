import React, { useState } from 'react';
import { formatMoney } from '../../utils/storage';

export function RevenueBarChart({ data, currency }) {
  const [hovered, setHovered] = useState(null);
  const maxVal = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div style={{ width: '100%' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${data.length}, 1fr)`,
          gap: 12,
          alignItems: 'end',
          height: 220,
          paddingTop: 28,
          paddingBottom: 8,
        }}
      >
        {data.map((item, idx) => {
          const heightPct = Math.max(12, Math.round((item.revenue / maxVal) * 100));
          const isActive = hovered === idx;
          return (
            <div
              key={item.label}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%',
                justifyContent: 'flex-end',
                gap: 8,
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: isActive ? 'var(--accent)' : 'var(--text-soft)',
                  opacity: isActive ? 1 : 0.72,
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {formatMoney(item.revenue, currency)}
              </div>
              <div
                style={{
                  width: '100%',
                  maxWidth: 48,
                  height: `${heightPct}%`,
                  borderRadius: '10px 10px 4px 4px',
                  background: isActive
                    ? 'linear-gradient(180deg, var(--accent-hover) 0%, var(--accent) 100%)'
                    : 'linear-gradient(180deg, var(--accent) 0%, rgba(212,175,106,0.28) 100%)',
                  transform: isActive ? 'scaleY(1.03)' : 'scaleY(1)',
                  transformOrigin: 'bottom',
                  transition: 'all 0.25s ease',
                }}
              />
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SourceDonutChart({ bookings }) {
  const palette = ['#d4af6a', '#38bdf8', '#34d399', '#fb7185', '#a78bfa'];
  const map = {};
  bookings.forEach((b) => {
    const key = b.source || 'Website';
    map[key] = (map[key] || 0) + 1;
  });

  const entries = Object.entries(map).map(([label, count], idx) => ({
    label,
    count,
    color: palette[idx % palette.length],
  }));

  const total = Math.max(bookings.length, 1);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="donut-wrap">
      <svg width="148" height="148" viewBox="0 0 148 148">
        <circle
          cx="74"
          cy="74"
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth="18"
        />
        {entries.map((e) => {
          const pct = e.count / total;
          const dash = pct * circumference;
          const strokeOffset = -offset;
          offset += dash;
          return (
            <circle
              key={e.label}
              cx="74"
              cy="74"
              r={radius}
              fill="none"
              stroke={e.color}
              strokeWidth="18"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={strokeOffset}
              transform="rotate(-90 74 74)"
            />
          );
        })}
        <text
          x="74"
          y="70"
          textAnchor="middle"
          fill="var(--text)"
          fontSize="24"
          fontWeight="800"
          fontFamily="var(--font-display)"
        >
          {bookings.length}
        </text>
        <text
          x="74"
          y="88"
          textAnchor="middle"
          fill="var(--text-soft)"
          fontSize="11"
          fontWeight="600"
        >
          TOTAL
        </text>
      </svg>

      <div className="donut-legend">
        {entries.map((e) => (
          <div key={e.label} className="legend-item">
            <span style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
              <span className="legend-dot" style={{ background: e.color }} />
              {e.label}
            </span>
            <strong>
              {e.count} ({Math.round((e.count / total) * 100)}%)
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}
