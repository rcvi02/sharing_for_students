import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../validations/schemas.js';
import { authService } from '../services/authService.js';
import { setCredentials } from '../store/slices/authSlice.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../utils/formatters.js';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';

export function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    try {
      const res = await authService.login(values);
      dispatch(setCredentials(res.data));
      toast('Welcome back to StudySphere!', 'success');
      navigate('/dashboard');
    } catch (error) {
      toast(getApiErrorMessage(error, 'Invalid credentials'), 'error', 'Sign in failed');
    }
  };

  const handleDemoLogin = async (role) => {
    try {
      const res = await authService.demoLogin(role);
      dispatch(setCredentials(res.data));
      toast(
        role === 'admin'
          ? 'Signed into Pre-Filled Admin Sandbox!'
          : 'Signed into Pre-Filled Student Sandbox!',
        'success'
      );
      navigate(role === 'admin' ? '/admin' : '/dashboard');
    } catch (error) {
      toast(getApiErrorMessage(error, 'Demo login failed'), 'error');
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-12">
      <Card className="w-full p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-ink">Sign in to StudySphere</h1>
          <p className="mt-1 text-xs text-ink-secondary">
            Access your notes, communities, and AI study workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="University Email"
            type="email"
            placeholder="you@university.edu"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-xs font-medium text-brand-accent hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-full" loading={isSubmitting}>
            Sign In
          </Button>
        </form>

        <div className="mt-5 space-y-2.5 border-t border-border pt-4">
          <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Temporary Testing Sandbox (Pre-Filled Data)
          </p>
          <p className="text-center text-[11px] text-ink-muted">
            One click logs you in with notes, quizzes, folders, chats, and analytics already populated.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" size="sm" onClick={() => handleDemoLogin('student')}>
              Demo Student
            </Button>
            <Button variant="secondary" size="sm" onClick={() => handleDemoLogin('admin')}>
              Demo Admin
            </Button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-ink-secondary">
          New to StudySphere?{' '}
          <Link to="/register" className="font-semibold text-brand-accent hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
