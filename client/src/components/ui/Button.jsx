import React from 'react';

const VARIANTS = {
  primary: 'bg-brand text-canvas hover:opacity-90 border border-transparent',
  secondary: 'bg-surface text-ink border border-border hover:bg-subtle',
  accent: 'bg-brand-accent text-white hover:opacity-90 border border-transparent',
  lavender: 'bg-lavender text-white hover:opacity-90 border border-transparent',
  ghost: 'bg-transparent text-ink-secondary hover:bg-subtle hover:text-ink border border-transparent',
  danger: 'bg-red-600 text-white hover:bg-red-700 border border-transparent',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-9 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}
