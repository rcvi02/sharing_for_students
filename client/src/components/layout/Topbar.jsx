import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  LogOut,
  User as UserIcon,
  Upload,
} from 'lucide-react';
import { toggleTheme, setMobileNavOpen } from '../../store/slices/uiSlice.js';
import { clearCredentials } from '../../store/slices/authSlice.js';
import { setNotifications, markAllLocalRead } from '../../store/slices/notificationsSlice.js';
import { authService } from '../../services/authService.js';
import { communityService } from '../../services/communityService.js';
import { Avatar } from '../ui/Avatar.jsx';
import { Button } from '../ui/Button.jsx';

export function Topbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);
  const user = useSelector((state) => state.auth.user);
  const profile = useSelector((state) => state.auth.profile);
  const { items: notifications, unreadCount } = useSelector((state) => state.notifications);

  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  useEffect(() => {
    communityService
      .listNotifications()
      .then((res) => dispatch(setNotifications(res.data)))
      .catch(() => {});
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/notes${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore network errors on logout
    }
    dispatch(clearCredentials());
    navigate('/login');
  };

  const handleMarkAllRead = async () => {
    try {
      await communityService.markAllNotificationsRead();
      dispatch(markAllLocalRead());
    } catch {
      // Ignore
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-4 border-b border-border bg-canvas/90 px-4 backdrop-blur-sm lg:px-6">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(setMobileNavOpen(true))}
          aria-label="Open menu"
          className="rounded-lg p-2 text-ink-secondary hover:bg-subtle lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form onSubmit={handleSearch} className="relative hidden max-w-md flex-1 sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, subjects, PYQs... (Ctrl+K)"
            className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-14 text-sm text-ink placeholder:text-ink-muted focus:border-brand-accent focus:outline-none"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
            ⌘K
          </kbd>
        </form>
      </div>

      <div className="flex items-center gap-2">
        <Link to="/notes?upload=1">
          <Button variant="secondary" size="sm" className="hidden sm:inline-flex">
            <Upload className="h-3.5 w-3.5" />
            Upload Note
          </Button>
        </Link>

        <button
          type="button"
          onClick={() => dispatch(toggleTheme())}
          aria-label="Toggle color theme"
          className="rounded-lg border border-border bg-surface p-2 text-ink-secondary hover:bg-subtle hover:text-ink"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            className="relative rounded-lg border border-border bg-surface p-2 text-ink-secondary hover:bg-subtle hover:text-ink"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-lavender px-1 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-surface p-3 shadow-popover">
              <div className="mb-2 flex items-center justify-between border-b border-border pb-2">
                <span className="text-xs font-semibold text-ink">Notifications</span>
                <div className="flex items-center gap-2">
                  {typeof window !== 'undefined' && 'Notification' in window && Notification.permission !== 'granted' && (
                    <button
                      type="button"
                      onClick={() => Notification.requestPermission()}
                      className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Enable Push
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-[11px] font-medium text-brand-accent hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
              </div>
              {notifications.length === 0 ? (
                <p className="py-6 text-center text-xs text-ink-muted">You are all caught up.</p>
              ) : (
                <div className="max-h-64 space-y-1.5 overflow-y-auto">
                  {notifications.slice(0, 8).map((n) => (
                    <button
                      key={n._id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate(n.link || '/dashboard');
                      }}
                      className={`block w-full rounded-lg p-2 text-left text-xs transition-colors hover:bg-hover ${
                        n.isRead ? 'opacity-70' : 'bg-subtle'
                      }`}
                    >
                      <p className="font-medium text-ink">{n.title}</p>
                      <p className="text-ink-secondary">{n.message}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <Link
          to="/profile"
          className="flex items-center gap-2 rounded-lg border border-border bg-surface py-1 pl-1.5 pr-2.5 hover:bg-subtle"
        >
          <Avatar name={user?.name} src={profile?.avatarUrl} size="sm" />
          <span className="hidden max-w-[110px] truncate text-xs font-medium text-ink md:block">
            {user?.name || 'Profile'}
          </span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          aria-label="Sign out"
          title="Sign out"
          className="rounded-lg border border-border bg-surface p-2 text-ink-secondary hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
