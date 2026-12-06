import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Search, ArrowRight, Sun } from 'lucide-react';
import { APP_NAV_ITEMS } from '../../constants/navigation.js';
import { toggleTheme } from '../../store/slices/uiSlice.js';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!open) return null;

  const filtered = APP_NAV_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase())
  );

  const go = (to) => {
    setOpen(false);
    setQuery('');
    navigate(to);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/45 pt-20 px-4 backdrop-blur-[2px]"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface shadow-popover"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-ink-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to page or search notes..."
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <kbd className="rounded border border-border bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 overflow-y-auto p-2">
          {query.trim() && (
            <button
              type="button"
              onClick={() => go(`/notes?q=${encodeURIComponent(query.trim())}`)}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-brand-accent hover:bg-subtle"
            >
              <span>Search notes for &ldquo;{query.trim()}&rdquo;</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}

          {filtered.map((item) => (
            <button
              key={item.to}
              type="button"
              onClick={() => go(item.to)}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs text-ink hover:bg-subtle"
            >
              <span>{item.label}</span>
              <span className="font-mono text-[10px] text-ink-muted">{item.to}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              dispatch(toggleTheme());
              setOpen(false);
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-border px-3 py-2.5 text-left text-xs text-ink-secondary hover:bg-subtle"
          >
            <Sun className="h-3.5 w-3.5" />
            Toggle Light / Dark Theme
          </button>
        </div>
      </div>
    </div>
  );
}
