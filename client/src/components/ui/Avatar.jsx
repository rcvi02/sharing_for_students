import React from 'react';

export function Avatar({ name = 'Student', src = '', size = 'md', online = false }) {
  const sizes = {
    sm: 'h-7 w-7 text-xs',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
    xl: 'h-16 w-16 text-lg',
  };

  const initials = String(name)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div className="relative inline-flex shrink-0">
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizes[size]} rounded-full border border-border object-cover`}
          loading="lazy"
        />
      ) : (
        <div
          className={`${sizes[size]} flex items-center justify-center rounded-full border border-border bg-subtle font-semibold text-ink`}
        >
          {initials || 'S'}
        </div>
      )}
      {online && (
        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-surface bg-emerald-500" />
      )}
    </div>
  );
}
