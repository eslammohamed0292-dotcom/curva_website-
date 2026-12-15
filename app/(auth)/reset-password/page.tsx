import type { Metadata } from 'next';
import AuthCard from '@/components/auth/AuthCard';
import ResetPasswordForm from '@/components/auth/ResetPasswordForm';

export const metadata: Metadata = { title: 'Reset password' };

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Choose a new password" intro="Use at least 8 characters.">
      <ResetPasswordForm />
    </AuthCard>
  );
}
