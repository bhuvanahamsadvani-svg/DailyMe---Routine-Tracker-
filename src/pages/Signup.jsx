import { AlertCircle, ArrowRight, Sprout } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.password || !form.confirmPassword) {
      setError('All fields are required.');
      return;
    }

    if (form.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    try {
      setSubmitting(true);
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      navigate('/login', {
        replace: true,
        state: { message: 'Account created! Please sign in with your new credentials.' },
      });
    } catch (err) {
      setError(err.message || 'Unable to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6"
      style={{ backgroundColor: 'var(--bg-main)' }}
    >
      <div
        className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden border shadow-xl"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
      >
        {/* Left Brand Panel */}
        <div
          className="md:col-span-5 p-8 flex flex-col justify-between gap-8"
          style={{ backgroundColor: '#4A4A4A', color: '#FFFFE3' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: '#6D8196', color: '#FFFFE3' }}
            >
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold font-display block leading-tight">DailyMe</span>
              <span className="text-xs text-[#CBCBCB]">Personal Growth Platform</span>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-bold font-display leading-snug text-[#FFFFE3]">
              Start building intentional habits.
            </h1>
            <p className="text-sm leading-relaxed text-[#CBCBCB]">
              Create your personal workspace to schedule routines, monitor streaks, and keep a daily journal.
            </p>
          </div>

          <p className="text-xs text-[#FFFFE3]/80 italic">
            “Build better days, one routine at a time.”
          </p>
        </div>

        {/* Right Signup Form */}
        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              Create your account
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Join DailyMe to save your routines and reflections securely.
            </p>
          </div>

          {error && (
            <div
              className="mb-4 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-medium border"
              style={{
                backgroundColor: 'var(--status-missed-bg)',
                borderColor: 'var(--status-missed-border)',
                color: 'var(--text-primary)',
              }}
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                Full Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Aarav Mehta"
                className="dm-input"
                autoComplete="off"
                data-lpignore="true"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="dm-input"
                autoComplete="off"
                data-lpignore="true"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  Password
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min 6 characters"
                  className="dm-input"
                  autoComplete="one-time-code"
                  data-lpignore="true"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Re-enter password"
                  className="dm-input"
                  autoComplete="one-time-code"
                  data-lpignore="true"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-60"
              style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }}
            >
              <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="text-sm text-center mt-6" style={{ color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
