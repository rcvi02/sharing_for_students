import React from 'react';
import { Link } from 'react-router-dom';

export function BrandLogo({ to = '/', compact = false }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5 font-semibold tracking-tight text-ink">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-indigo-900 to-sky-800 text-white shadow-[0_6px_16px_-4px_rgba(79,70,229,0.45)] transition-transform duration-200 group-hover:scale-105">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" />
          <path
            d="M7 9.5C7 8.4 7.9 7.5 9 7.5H11.5V16.5H9C7.9 16.5 7 15.6 7 14.5V9.5Z"
            fill="currentColor"
            fillOpacity="0.92"
          />
          <path
            d="M17 9.5C17 8.4 16.1 7.5 15 7.5H12.5V16.5H15C16.1 16.5 17 15.6 17 14.5V9.5Z"
            fill="#38BDF8"
          />
          <circle cx="17.5" cy="6.5" r="2" fill="#A5B4FC" />
        </svg>
      </span>
      {!compact && (
        <div className="leading-none">
          <span className="text-[15px] font-extrabold tracking-tight text-ink">
            Study<span className="text-indigo-600 dark:text-indigo-400">Sphere</span>
          </span>
          <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Academic OS
          </span>
        </div>
      )}
    </Link>
  );
}
