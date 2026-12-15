import type { Metadata } from 'next';
import { Suspense } from 'react';
import AuthCard from '@/components/auth/AuthCard';
import LoginForm from '@/components/auth/LoginForm';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <AuthCard title="Sign in" intro="Admin access to the CURVA dashboard.">
      <Suspense><LoginForm /></Suspense>
    </AuthCard>
  );
}
