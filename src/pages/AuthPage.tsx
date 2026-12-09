import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, LogIn, LogOut, User, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function formatAuthError(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes('email not confirmed')) {
    return 'Your email address is not confirmed yet. Please check your inbox (and spam folder) for the verification link.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check and try again.';
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists. Please switch to Login.';
  }
  return msg;
}

export function AuthPage() {
  const { user, profile, isAdmin, loading, customerSignIn, signUp, signOut } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/collections';

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setError(null);
    setInfoMsg(null);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-[#5B0E1D]">
        Checking your session...
      </div>
    );
  }

  if (user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <div className="rounded-3xl border border-[#C89B3C]/50 bg-[#FDFBF7] p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#5B0E1D] text-[#E6C26E]">
            <User className="h-7 w-7" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-bold text-[#5B0E1D]">
            Welcome, {profile?.full_name || user.email}
          </h1>
          <p className="mt-1 text-sm text-[#6E5358]">{user.email}</p>
          <span className="mt-3 inline-block rounded-full bg-[#F3ECE0] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#5B0E1D]">
            {profile?.role === 'admin' ? 'Store Administrator' : 'SareeVerse Member'}
          </span>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              to="/collections"
              className="rounded-xl bg-[#5B0E1D] px-6 py-3 text-sm font-bold text-[#FAF6EE] hover:bg-[#7A1428]"
            >
              Continue Shopping
            </Link>
            {isAdmin && (
              <Link
                to="/admin/dashboard"
                className="rounded-xl border border-[#C89B3C] bg-[#FAF6EE] px-6 py-3 text-sm font-bold text-[#5B0E1D] hover:bg-[#F3ECE0]"
              >
                Open Admin Dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={async () => {
                await signOut();
                showToast('Signed out successfully.', 'success');
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7DCC9] bg-white px-6 py-3 text-sm font-semibold text-[#5B0E1D] hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    setSubmitting(true);

    if (mode === 'login') {
      const { error: err } = await customerSignIn(email.trim(), password);
      setSubmitting(false);
      if (err) {
        setError(formatAuthError(err));
      } else {
        showToast('Welcome back to SareeVerse!', 'success');
        navigate(redirectTarget);
      }
    } else {
      if (!fullName.trim()) {
        setSubmitting(false);
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setSubmitting(false);
        setError('Password must be at least 6 characters.');
        return;
      }
      const { error: err, needsEmailConfirmation } = await signUp(
        email.trim(),
        password,
        fullName.trim()
      );
      setSubmitting(false);
      if (err) {
        setError(formatAuthError(err));
      } else if (needsEmailConfirmation) {
        setInfoMsg(
          'Account created! Please check your email inbox to confirm your email address, then log in.'
        );
        setMode('login');
      } else {
        showToast('Account created! Welcome to SareeVerse.', 'success');
        navigate(redirectTarget);
      }
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-[#C89B3C]/50 bg-[#FDFBF7] p-8 shadow-lg">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A57C24]">
            SareeVerse Account
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#5B0E1D]">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </h1>
        </div>

        {/* Mode Tabs */}
        <div className="mt-6 grid grid-cols-2 rounded-full border border-[#E7DCC9] bg-[#FAF6EE] p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`rounded-full py-2 transition ${
              mode === 'login' ? 'bg-[#5B0E1D] text-[#FAF6EE]' : 'text-[#5B0E1D]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`rounded-full py-2 transition ${
              mode === 'signup' ? 'bg-[#5B0E1D] text-[#FAF6EE]' : 'text-[#5B0E1D]'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          {infoMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ananya Krishnan"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
              Email Address
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5B0E1D] px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-[#FAF6EE] shadow-md transition hover:bg-[#7A1428] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Please wait...
              </>
            ) : mode === 'login' ? (
              <>
                <LogIn className="h-4 w-4 text-[#E6C26E]" /> Sign In
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 text-[#E6C26E]" /> Create Account
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
