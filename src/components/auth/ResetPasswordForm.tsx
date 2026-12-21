// src/components/auth/ResetPasswordForm.tsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../../api/auth';
import { Button } from '../common/Button';
import { useToast } from '../../hooks/useToast';
import {
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowLeftIcon,
  CheckIcon,
  XMarkIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';

export const ResetPasswordForm = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [passwordChecks, setPasswordChecks] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [confirmPasswordFocused, setConfirmPasswordFocused] = useState(false);

  useEffect(() => {
    setPasswordChecks({
      length: newPassword.length >= 8,
      uppercase: /[A-Z]/.test(newPassword),
      lowercase: /[a-z]/.test(newPassword),
      number: /[0-9]/.test(newPassword),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword),
    });
  }, [newPassword]);

  const isPasswordValid = Object.values(passwordChecks).every((check) => check === true);
  const doPasswordsMatch = newPassword === confirmPassword && confirmPassword.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isPasswordValid) {
      showToast('Please meet all password requirements', 'error');
      return;
    }

    if (!doPasswordsMatch) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.resetPassword({
        token,
        newPassword,
        confirmPassword,
      });
      showToast(res.message || 'Password reset successfully!', 'success');
      navigate('/login');
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        'Invalid or expired reset link. Please request a new one.';
      showToast(message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const renderPasswordCheck = (label: string, met: boolean) => (
    <li
      className={`flex items-center gap-2 text-xs transition-colors duration-200 ${
        met ? 'text-green-400' : 'text-gray-500'
      }`}
    >
      {met ? (
        <CheckIcon className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
      ) : (
        <XMarkIcon className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
      )}
      <span className={met ? 'text-green-400' : 'text-gray-500'}>{label}</span>
    </li>
  );

  const getPasswordLockColor = () => {
    if ((!passwordTouched && !passwordFocused) || newPassword.length === 0 || isPasswordValid) {
      return 'text-green-400';
    }
    return 'text-yellow-400';
  };

  const getConfirmPasswordLockColor = () => {
    if (
      (!confirmPasswordTouched && !confirmPasswordFocused) ||
      confirmPassword.length === 0 ||
      doPasswordsMatch
    ) {
      return 'text-green-400';
    }
    return 'text-red-400';
  };

  const getPasswordBorderClasses = () => {
    let classes = 'border-gray-700';
    if ((passwordTouched || passwordFocused) && newPassword.length > 0) {
      classes = isPasswordValid ? 'border-green-500/50' : 'border-yellow-500/50';
    }

    let ringClasses = 'focus:ring-2 focus:ring-green-500';
    if ((passwordTouched || passwordFocused) && newPassword.length > 0 && !isPasswordValid) {
      ringClasses = 'focus:ring-2 focus:ring-yellow-500';
    }

    return `${classes} ${ringClasses}`;
  };

  const getConfirmPasswordBorderClasses = () => {
    let classes = 'border-gray-700';
    if ((confirmPasswordTouched || confirmPasswordFocused) && confirmPassword.length > 0) {
      classes = doPasswordsMatch ? 'border-green-500/50' : 'border-red-500/50';
    }

    let ringClasses = 'focus:ring-2 focus:ring-green-500';
    if (
      (confirmPasswordTouched || confirmPasswordFocused) &&
      confirmPassword.length > 0 &&
      !doPasswordsMatch
    ) {
      ringClasses = 'focus:ring-2 focus:ring-red-500';
    }

    return `${classes} ${ringClasses}`;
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
            <h2 className="text-xl font-semibold text-white">Reset password</h2>
            <p className="text-gray-400 text-sm mt-1">Choose a new password for your account</p>
          </div>

          {!token ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-red-400">Invalid or missing password reset token.</p>
              <Link
                to="/forgot-password"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-green-400 hover:text-white transition-colors hover:underline underline-offset-2"
              >
                Request a new reset link
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* New Password */}
              <div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <LockClosedIcon
                      className={`h-5 w-5 transition-colors duration-200 ${getPasswordLockColor()}`}
                    />
                  </div>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setPasswordTouched(true);
                    }}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                    required
                    className={`w-full pl-10 pr-12 py-3 bg-transparent border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-transparent transition-colors duration-200 ${getPasswordBorderClasses()}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-green-400 transition-colors"
                  >
                    {showNewPassword ? (
                      <EyeSlashIcon className="h-5 w-5" />
                    ) : (
                      <EyeIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>

                {passwordTouched && newPassword.length > 0 && (
                  <div className="mt-2 p-3 bg-gray-800/30 rounded-lg border border-gray-700/50 space-y-1">
                    <p className="text-xs text-gray-400 font-medium mb-1">Password must contain:</p>
                    <ul className="space-y-0.5">
                      {renderPasswordCheck('At least 8 characters', passwordChecks.length)}
                      {renderPasswordCheck('One uppercase letter', passwordChecks.uppercase)}
                      {renderPasswordCheck('One lowercase letter', passwordChecks.lowercase)}
                      {renderPasswordCheck('One number', passwordChecks.number)}
                      {renderPasswordCheck('One special character', passwordChecks.special)}
                    </ul>
                    {isPasswordValid && (
                      <p className="text-xs text-green-400 mt-1.5 flex items-center gap-1">
                        <CheckIcon className="w-3.5 h-3.5" />
                        Strong password! ✓
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <LockClosedIcon
                      className={`h-5 w-5 transition-colors duration-200 ${getConfirmPasswordLockColor()}`}
                    />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setConfirmPasswordTouched(true);
                    }}
                    onFocus={() => setConfirmPasswordFocused(true)}
                    onBlur={() => setConfirmPasswordFocused(false)}
                    required
                    className={`w-full pl-10 pr-12 py-3 bg-transparent border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-transparent transition-colors duration-200 ${getConfirmPasswordBorderClasses()}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-green-400 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeSlashIcon className="h-5 w-5" />
                    ) : (
                      <EyeIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>

                {confirmPasswordTouched && confirmPassword.length > 0 && (
                  <div className="mt-1.5">
                    {doPasswordsMatch ? (
                      <p className="text-xs text-green-400 flex items-center gap-1">
                        <CheckIcon className="w-3.5 h-3.5" />
                        Passwords match ✓
                      </p>
                    ) : (
                      <p className="text-xs text-red-400 flex items-center gap-1">
                        <ExclamationCircleIcon className="w-3.5 h-3.5" />
                        Passwords do not match
                      </p>
                    )}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                variant="glass-green"
                fullWidth
                isLoading={isLoading}
                className="py-3 text-sm font-semibold"
              >
                Reset Password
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

export default ResetPasswordForm;