import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../validations/schemas.js';
import { authService } from '../services/authService.js';
import { setCredentials } from '../store/slices/authSlice.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../utils/formatters.js';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';

export function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values) => {
    try {
      const res = await authService.register(values);
      dispatch(setCredentials(res.data));
      toast('Account created! Welcome to StudySphere.', 'success');
      navigate('/dashboard');
    } catch (error) {
      toast(getApiErrorMessage(error, 'Registration failed'), 'error');
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-lg items-center px-4 py-12">
      <Card className="w-full p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-ink">Create your student account</h1>
          <p className="mt-1 text-xs text-ink-secondary">
            Join peers sharing notes, solving doubts, and mastering exams together.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="Aarav Sharma"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="aarav@university.edu"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Password"
            type="password"
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            error={errors.password?.message}
            {...register('password')}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <Input label="University" placeholder="e.g. MIT" {...register('university')} />
            <Input label="Branch" placeholder="e.g. CSE" {...register('branch')} />
            <Input label="Semester" placeholder="e.g. 5" {...register('semester')} />
          </div>

          <Button type="submit" className="w-full" loading={isSubmitting}>
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-ink-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-accent hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
