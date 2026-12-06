import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  BookOpen,
  Bookmark,
  Users,
  HelpCircle,
  MessageSquare,
  CheckSquare,
  Layers,
  CalendarClock,
  Sparkles,
  Trophy,
  ShieldCheck,
  GraduationCap,
  Headphones,
  FileEdit,
  UserCheck,
  Network,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { NAV_SECTIONS } from '../../constants/navigation.js';
import { BrandLogo } from '../common/BrandLogo.jsx';
import { toggleSidebar, setMobileNavOpen } from '../../store/slices/uiSlice.js';

const ICONS = {
  LayoutDashboard,
  BookOpen,
  Bookmark,
  Users,
  HelpCircle,
  MessageSquare,
  CheckSquare,
  Layers,
  CalendarClock,
  Sparkles,
  Trophy,
  GraduationCap,
  Headphones,
  FileEdit,
  UserCheck,
  Network,
};

export function Sidebar() {
  const dispatch = useDispatch();
  const collapsed = useSelector((state) => state.ui.sidebarCollapsed);
  const mobileOpen = useSelector((state) => state.ui.mobileNavOpen);
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user?.role === 'admin' || user?.role === 'moderator';
  const isCompact = collapsed && !mobileOpen;

  const navContent = (
    <div className="relative flex h-full flex-col justify-between border-r border-border bg-subtle/80">
      {/* Desktop Floating Edge Toggle Button (never clips!) */}
      <button
        type="button"
        onClick={() => dispatch(toggleSidebar())}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="absolute -right-3 top-[18px] z-30 hidden h-6 w-6 items-center justify-center rounded-full border border-border bg-surface text-ink-secondary shadow-card transition-colors hover:bg-subtle hover:text-ink lg:flex"
      >
        {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
      </button>

      <div className="flex min-h-0 flex-1 flex-col">
        <div
          className={`flex h-[60px] shrink-0 items-center border-b border-border ${
            isCompact ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <BrandLogo to="/dashboard" compact={isCompact} />
          <button
            type="button"
            onClick={() => dispatch(setMobileNavOpen(false))}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-hover hover:text-ink lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-3 overflow-y-auto p-2.5" aria-label="Primary navigation">
          {NAV_SECTIONS.map((section, sIdx) => (
            <div key={section.title} className="space-y-0.5">
              {!isCompact ? (
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  {section.title}
                </p>
              ) : (
                sIdx > 0 && <div className="mx-2 my-1.5 border-t border-border/80" />
              )}
              {section.items.map((item) => {
                const Icon = ICONS[item.icon] || BookOpen;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={isCompact ? item.label : undefined}
                    onClick={() => dispatch(setMobileNavOpen(false))}
                    className={({ isActive }) =>
                      `flex items-center rounded-lg text-[13px] font-medium transition-colors ${
                        isCompact ? 'justify-center px-0 py-2' : 'gap-3 px-3 py-1.5'
                      } ${
                        isActive
                          ? 'border border-border bg-surface text-ink shadow-card'
                          : 'border border-transparent text-ink-secondary hover:bg-hover hover:text-ink'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0 text-brand-accent" />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}

          {isAdmin && (
            <div className="border-t border-border pt-2">
              <NavLink
                to="/admin"
                title={isCompact ? 'Admin Console' : undefined}
                onClick={() => dispatch(setMobileNavOpen(false))}
                className={({ isActive }) =>
                  `flex items-center rounded-lg text-[13px] font-medium transition-colors ${
                    isCompact ? 'justify-center px-0 py-2' : 'gap-3 px-3 py-2'
                  } ${
                    isActive
                      ? 'border border-border bg-surface text-ink shadow-card'
                      : 'border border-transparent text-ink-secondary hover:bg-hover hover:text-ink'
                  }`
                }
              >
                <ShieldCheck className="h-4 w-4 shrink-0 text-lavender" />
                {!isCompact && <span>Admin Console</span>}
              </NavLink>
            </div>
          )}
        </nav>
      </div>

      {user && (
        <div className="shrink-0 border-t border-border p-2.5">
          {isCompact ? (
            <div
              title={`${user.xp || 0} XP • ${user.streakCount || 0} day streak`}
              className="flex flex-col items-center rounded-xl border border-border bg-surface py-2 text-center"
            >
              <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                {user.xp || 0}
              </span>
              <span className="text-[9px] font-medium uppercase text-ink-muted">XP</span>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-surface p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink-secondary">Academic XP</span>
                <span className="font-mono font-semibold text-brand-accent">{user.xp || 0} XP</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-ink-muted">
                <span>Study Streak</span>
                <span className="font-mono font-medium text-ink">
                  {user.streakCount || 0} {(user.streakCount || 0) === 1 ? 'day' : 'days'}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-[244px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => dispatch(setMobileNavOpen(false))}
          />
          <aside className="relative z-10 h-full w-64">{navContent}</aside>
        </div>
      )}
    </>
  );
}
