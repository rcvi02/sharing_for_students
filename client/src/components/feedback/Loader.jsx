import React from 'react';

export function PageLoader({ label = 'Loading StudySphere...' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600 dark:border-indigo-900 dark:border-t-indigo-400" />
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-indigo-900 to-sky-800 text-white shadow-card">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path
              d="M7 9.5C7 8.4 7.9 7.5 9 7.5H11.5V16.5H9C7.9 16.5 7 15.6 7 14.5V9.5Z"
              fill="currentColor"
            />
            <path
              d="M17 9.5C17 8.4 16.1 7.5 15 7.5H12.5V16.5H15C16.1 16.5 17 15.6 17 14.5V9.5Z"
              fill="#38BDF8"
            />
          </svg>
        </span>
      </div>
      <div className="space-y-1">
        <p className="text-xs font-semibold tracking-wide text-ink">{label}</p>
        <p className="text-[11px] text-ink-muted">Preparing your academic workspace</p>
      </div>
    </div>
  );
}

export function InlineLoader({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-8 text-xs text-ink-secondary">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-border-strong border-t-indigo-600 dark:border-t-indigo-400" />
      <span>{label}</span>
    </div>
  );
}
