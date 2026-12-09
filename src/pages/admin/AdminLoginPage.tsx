import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AdminLoginPage() {
  const { isAdmin, loading, signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAdmin, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const { error: err } = await signIn(email.trim(), password);
    setSubmitting(false);
    if (err) {
      setError(err);
    } else {
      navigate('/admin', { replace: true });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#380711] via-[#5B0E1D] to-[#2A050C] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#C89B3C]/50 bg-[#FAF6EE] p-8 shadow-2xl">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B0E1D] hover:text-[#A57C24]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to SareeVerse Store
        </Link>

        <div className="mt-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#5B0E1D] text-[#E6C26E] shadow-md">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-bold text-[#5B0E1D]">
            SareeVerse Admin
          </h1>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#A57C24]">
            Authorized Store Management
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
              Administrator Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@sareeverse.in"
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
                <Loader2 className="h-4 w-4 animate-spin" /> Verifying...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4 text-[#E6C26E]" /> Sign In Securely
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
