import React from 'react';
import { NavLink } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { LayoutDashboard, BookOpen, MessageSquare, Sparkles, Menu } from 'lucide-react';
import { setMobileNavOpen } from '../../store/slices/uiSlice.js';

const MOBILE_TABS = [
  { label: 'Home', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Notes', to: '/notes', icon: BookOpen },
  { label: 'Chat', to: '/chat', icon: MessageSquare },
  { label: 'AI', to: '/ai', icon: Sparkles },
];

export function MobileBottomNav() {
  const dispatch = useDispatch();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-border bg-surface/95 px-2 backdrop-blur-md lg:hidden"
    >
      {MOBILE_TABS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={() => dispatch(setMobileNavOpen(false))}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-medium transition-colors ${
              isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-ink-muted hover:text-ink'
            }`
          }
        >
          <item.icon className="h-5 w-5" />
          <span>{item.label}</span>
        </NavLink>
      ))}
      <button
        type="button"
        onClick={() => dispatch(setMobileNavOpen(true))}
        className="flex flex-col items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-medium text-ink-muted hover:text-ink"
      >
        <Menu className="h-5 w-5" />
        <span>More</span>
      </button>
    </nav>
  );
}
