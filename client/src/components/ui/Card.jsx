import React from 'react';

export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-border bg-surface shadow-[0_2px_10px_-3px_rgba(15,23,42,0.06)] ${
        hover
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300/80 hover:shadow-[0_14px_30px_-10px_rgba(79,70,229,0.18)] dark:hover:border-indigo-700/80'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
