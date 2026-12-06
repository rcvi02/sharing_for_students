import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/authService.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../utils/formatters.js';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';

export function ForgotPasswordPage() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState('request');
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      if (res.data?.resetTokenDev) {
        setToken(res.data.resetTokenDev);
      }
      toast('Reset instructions sent! Check your email or dev token.', 'success');
      setStep('reset');
    } catch (error) {
      toast(getApiErrorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.resetPassword({ token, password });
      toast('Password updated! You can now sign in.', 'success');
      setStep('done');
    } catch (error) {
      toast(getApiErrorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-12">
      <Card className="w-full p-6 sm:p-8">
        <h1 className="text-xl font-bold text-ink">Reset your password</h1>
        <p className="mt-1 mb-6 text-xs text-ink-secondary">
          Recover access to your StudySphere account securely.
        </p>

        {step === 'request' && (
          <form onSubmit={handleRequest} className="space-y-4">
            <Input
              label="Account Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" className="w-full" loading={loading}>
              Send Reset Token
            </Button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            <Input
              label="Reset Token"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <Input
              label="New Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button type="submit" className="w-full" loading={loading}>
              Update Password
            </Button>
          </form>
        )}

        {step === 'done' && (
          <div className="space-y-4 text-center">
            <p className="text-sm text-ink">Your password has been reset.</p>
            <Link to="/login">
              <Button className="w-full">Return to Sign In</Button>
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
}
