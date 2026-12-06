import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { MailCheck } from 'lucide-react';
import { Sidebar } from '../components/layout/Sidebar.jsx';
import { Topbar } from '../components/layout/Topbar.jsx';
import { MobileBottomNav } from '../components/layout/MobileBottomNav.jsx';
import { CommandPalette } from '../components/common/CommandPalette.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import { SocketProvider } from '../hooks/useSocket.js';
import { useToast } from '../hooks/useToast.js';
import { authService } from '../services/authService.js';
import { setCredentials } from '../store/slices/authSlice.js';
import { getApiErrorMessage } from '../utils/formatters.js';

export function AppLayout() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const toast = useToast();

  useEffect(() => {
    if (!isAuthenticated) return;
    authService
      .me()
      .then((res) => {
        if (res.data) dispatch(setCredentials(res.data));
      })
      .catch(() => {});
  }, [isAuthenticated, dispatch]);

  const [verifyOpen, setVerifyOpen] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [verifying, setVerifying] = useState(false);

  const handleResend = async () => {
    try {
      const res = await authService.resendVerification();
      if (res.data?.verificationTokenDev) {
        setTokenInput(res.data.verificationTokenDev);
      }
      toast('Verification token sent!', 'success');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const res = await authService.verifyEmail(tokenInput.trim());
      dispatch(setCredentials({ user: res.data.user }));
      setVerifyOpen(false);
      toast('Email verified! Welcome to StudySphere.', 'success');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <SocketProvider>
      <div className="flex min-h-screen bg-canvas text-ink">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />

        {user && !user.isVerified && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50/80 px-4 py-2 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200 lg:px-8">
            <span className="flex items-center gap-2 font-medium">
              <MailCheck className="h-4 w-4 shrink-0" />
              Please verify your university email ({user.email}) to unlock full trust badges.
            </span>
            <Button size="sm" variant="secondary" onClick={() => setVerifyOpen(true)}>
              Verify Email
            </Button>
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl flex-1 overflow-x-hidden px-4 pb-24 pt-6 lg:px-8 lg:pb-8">
          <Outlet />
        </main>
      </div>

      <MobileBottomNav />
      <CommandPalette />

      <Modal open={verifyOpen} onClose={() => setVerifyOpen(false)} title="Verify Your Email Address">
        <form onSubmit={handleVerify} className="space-y-3.5">
          <p className="text-xs text-ink-secondary">
            Click &ldquo;Send Verification Token&rdquo; to generate/send a token to {user?.email}, then confirm below.
          </p>
          <Button type="button" variant="secondary" size="sm" onClick={handleResend}>
            Send Verification Token
          </Button>
          <Input
            label="Verification Token"
            required
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Paste verification token..."
          />
          <Button type="submit" className="w-full" loading={verifying}>
            Verify Account
          </Button>
        </form>
      </Modal>
    </div>
    </SocketProvider>
  );
}
