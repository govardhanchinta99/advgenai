import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, KeyRound, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import api from '../utils/api';
import AuthShell from '../components/AuthShell';

const ForgotPassword = () => {
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPasswords, setShowPasswords] = useState(false);

    const [error, setError] = useState('');
    const [info, setInfo] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (step !== 3) return undefined;
        const timer = setTimeout(() => {
            navigate('/login', { state: { message: 'Password reset successful. Please sign in.' } });
        }, 2200);
        return () => clearTimeout(timer);
    }, [step, navigate]);

    const handleEmailSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim()) {
            setError('Email is required.');
            return;
        }
        setLoading(true);
        setError('');
        setInfo('');
        try {
            const response = await api.post('/users/forgot-password', { email });
            setInfo(response.data.message || 'OTP sent to your email address.');
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResetSubmit = async (e) => {
        e.preventDefault();
        if (!otp || !newPassword || !confirmPassword) {
            setError('All fields are required.');
            return;
        }
        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('New password and confirm password must match.');
            return;
        }

        setLoading(true);
        setError('');
        setInfo('');
        try {
            const response = await api.post('/users/reset-password', {
                email,
                otp,
                newPassword,
                confirmPassword,
            });
            setInfo(response.data.message || 'Password updated successfully.');
            setStep(3);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password. Please check your OTP and try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        setLoading(true);
        setError('');
        setInfo('');
        try {
            const response = await api.post('/users/forgot-password', { email });
            setInfo(response.data.message || 'A new OTP has been sent to your email address.');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to resend OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const titleByStep = {
        1: 'Forgot your password?',
        2: 'Verify code & reset',
        3: 'Password updated',
    };

    const subtitleByStep = {
        1: "Enter your email address and we'll send a 6-digit reset code.",
        2: `Enter the 6-digit code sent to ${email} and choose a new password.`,
        3: 'Your password has been updated. Redirecting you to sign in...',
    };

    return (
        <AuthShell title={titleByStep[step]} subtitle={subtitleByStep[step]}>
            {/* Step Progress Indicator */}
            <div className="flex items-center gap-2 mb-6">
                {[1, 2, 3].map((s) => (
                    <div
                        key={s}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                            step >= s ? 'bg-indigo-600' : 'bg-slate-200'
                        }`}
                    />
                ))}
            </div>

            {error && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-sm text-rose-700">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {info && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-3 text-sm text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{info}</span>
                </div>
            )}

            {step === 1 && (
                <form onSubmit={handleEmailSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="fp-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                id="fp-email"
                                type="email"
                                name="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="you@example.com"
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                        {loading ? 'Sending OTP...' : 'Send Reset Code'}
                        {!loading && <ArrowRight className="h-4 w-4" />}
                    </button>
                </form>
            )}

            {step === 2 && (
                <form onSubmit={handleResetSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="fp-otp" className="block text-sm font-medium text-slate-700 mb-1.5">
                            6-Digit OTP Code
                        </label>
                        <div className="relative">
                            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                id="fp-otp"
                                type="text"
                                name="otp"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                required
                                maxLength={6}
                                placeholder="123456"
                                className="w-full pl-10 pr-4 py-2.5 text-sm tracking-widest font-semibold rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label htmlFor="fp-new-pass" className="block text-sm font-medium text-slate-700">
                                New Password
                            </label>
                            <button
                                type="button"
                                onClick={() => setShowPasswords((prev) => !prev)}
                                className="text-xs font-medium text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
                            >
                                {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                {showPasswords ? 'Hide' : 'Show'}
                            </button>
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                id="fp-new-pass"
                                type={showPasswords ? 'text' : 'password'}
                                name="newPassword"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                minLength={6}
                                placeholder="Minimum 6 characters"
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="fp-confirm-pass" className="block text-sm font-medium text-slate-700 mb-1.5">
                            Confirm New Password
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                id="fp-confirm-pass"
                                type={showPasswords ? 'text' : 'password'}
                                name="confirmPassword"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                minLength={6}
                                placeholder="Re-enter new password"
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
                    >
                        {loading ? 'Resetting password...' : 'Reset Password'}
                    </button>

                    <div className="flex items-center justify-between pt-1">
                        <button
                            type="button"
                            onClick={() => {
                                setStep(1);
                                setError('');
                                setInfo('');
                            }}
                            className="text-xs font-medium text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" /> Change email
                        </button>
                        <button
                            type="button"
                            onClick={handleResendOtp}
                            disabled={loading}
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 disabled:opacity-50"
                        >
                            <RotateCcw className="h-3.5 w-3.5" /> Resend OTP
                        </button>
                    </div>
                </form>
            )}

            {step === 3 && (
                <div className="text-center py-4 space-y-4">
                    <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <Link
                        to="/login"
                        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold transition-colors"
                    >
                        Go to Sign In <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            )}

            {step !== 3 && (
                <p className="mt-6 text-center text-sm text-slate-500">
                    Remembered your password?{' '}
                    <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
                        Sign in
                    </Link>
                </p>
            )}
        </AuthShell>
    );
};

export default ForgotPassword;
