import React, { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Sun, Moon, Menu, X } from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo.jsx';
import { Button } from '../components/ui/Button.jsx';
import { toggleTheme } from '../store/slices/uiSlice.js';

export function PublicLayout() {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-8">
          <BrandLogo to="/" />

          <nav className="hidden items-center gap-7 text-sm font-medium text-ink-secondary md:flex">
            <a href="#features" className="transition-colors hover:text-ink">Features</a>
            <a href="#workflow" className="transition-colors hover:text-ink">How it works</a>
            <Link to="/notes" className="transition-colors hover:text-ink">Explore Notes</Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => dispatch(toggleTheme())}
              aria-label="Toggle theme"
              className="rounded-xl border border-border bg-surface p-2 text-ink-secondary transition-colors hover:bg-subtle hover:text-ink"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              {isAuthenticated ? (
                <Link to="/dashboard">
                  <Button size="sm">Open Workspace</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="ghost" size="sm">Sign in</Button>
                  </Link>
                  <Link to="/register">
                    <Button size="sm" className="bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-700 text-white shadow-card">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="rounded-xl border border-border bg-surface p-2 text-ink-secondary md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="space-y-2 border-t border-border bg-surface px-4 py-4 md:hidden">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-subtle"
            >
              Features
            </a>
            <a
              href="#workflow"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-subtle"
            >
              How it works
            </a>
            <Link
              to="/notes"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-subtle"
            >
              Explore Notes
            </Link>
            <div className="flex gap-2 pt-2">
              {isAuthenticated ? (
                <Link to="/dashboard" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full" size="sm">Open Workspace</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="secondary" className="w-full" size="sm">Sign in</Button>
                  </Link>
                  <Link to="/register" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full" size="sm">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-subtle/60 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-ink-secondary sm:flex-row lg:px-8">
          <BrandLogo to="/" />
          <p>StudySphere — Learn Together. Share Knowledge. Grow Together.</p>
          <p>© {new Date().getFullYear()} StudySphere</p>
        </div>
      </footer>
    </div>
  );
}
