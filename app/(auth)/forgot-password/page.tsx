import type { Metadata } from 'next';
import AuthCard from '@/components/auth/AuthCard';
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm';

export const metadata: Metadata = { title: 'Forgot password' };

export default function ForgotPasswordPage({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <AuthCard title="Forgot password" intro="Enter your account email and we will send you a link to choose a new password.">
      <ForgotPasswordForm linkExpired={searchParams.error === 'link-invalid'} />
    </AuthCard>
  );
}
