// src/components/auth/ForgotPasswordForm.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../api/auth';
import { Button } from '../common/Button';
import { useToast } from '../../hooks/useToast';
import { EnvelopeIcon, ArrowLeftIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

export const ForgotPasswordForm = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      showToast('Please enter your email address', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.forgotPassword({ email: email.trim() });
      showToast(res.message || 'If an account exists, a reset link has been sent.', 'success');
      setIsSubmitted(true);
    } catch (error: any) {
      const message =
        error?.response?.data?.message || 'Unable to process request right now. Please try again.';
      showToast(message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="w-full max-w-md">
        <div className="bg-gray-900 rounded-2xl shadow-2xl border border-green-500/20 p-8">
          <div className="text-center mb-6">
            <div
              className="
                w-16 h-16 
                bg-green-500/10 backdrop-blur-sm 
                border border-green-500/20 
                rounded-2xl 
                flex items-center justify-center 
                mx-auto
                shadow-sm
                shadow-green-500/5
                transition-all duration-300
                hover:bg-green-500/20
                hover:border-green-500/30
                hover:shadow-green-500/20
                hover:scale-[1.02]
                mb-4
              "
            >
              <span className="text-green-400 font-bold text-2xl transition-colors">LF</span>
            </div>
            <h2 className="text-xl font-semibold text-white">Forgot password</h2>
            <p className="text-gray-400 text-sm mt-1">
              Enter your email and we&apos;ll send you a reset link
            </p>
          </div>

          {isSubmitted ? (
            <div className="text-center space-y-4">
              <CheckCircleIcon className="w-12 h-12 text-green-400 mx-auto" />
              <p className="text-sm text-gray-300 leading-relaxed">
                If an account exists for <span className="font-semibold text-white">{email}</span>, a
                password reset link has been sent. Please check your inbox and spam folder.
              </p>
              <div className="pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-green-400 hover:text-white transition-colors hover:underline underline-offset-2"
                >
                  <ArrowLeftIcon className="w-4 h-4" />
                  Back to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <EnvelopeIcon className="h-5 w-5 text-green-400" />
                </div>
                <input
                  type="email"
                  placeholder="Admin Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-transparent border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <Button
                type="submit"
                variant="glass-green"
                fullWidth
                isLoading={isLoading}
                className="py-3 text-sm font-semibold"
              >
                Send Reset Link
              </Button>

              <div className="text-center pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-white hover:underline underline-offset-2 transition-colors"
                >
                  <ArrowLeftIcon className="w-4 h-4" />
                  Back to Sign In
                </Link>
              </div>
            </form>
          )}

          <p className="text-center text-xs text-gray-600 mt-6">
            Secure • Encrypted • Protected
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordForm;