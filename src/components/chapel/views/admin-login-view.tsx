'use client';

import { useState, useEffect } from 'react';
import { Sun, Lock, Mail, Loader2 } from 'lucide-react';
import { verifyCredentials, login, getSession } from '@/components/chapel/lib/admin-auth';
import { navigateTo } from '@/components/chapel/use-hash-route';

interface AdminLoginViewProps {
  onNavigate: (view: string) => void;
}

export default function AdminLoginView({ onNavigate: _onNavigate }: AdminLoginViewProps) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // Read once on mount; if a session already exists, bounce to the dashboard.
  const [hasSession] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return getSession() !== null;
  });

  useEffect(() => {
    if (hasSession) {
      navigateTo('admin-dashboard');
    }
  }, [hasSession]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Try the API first (checks the real database with bcrypt)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        const user = await res.json();
        login({
          email: user.email,
          name: user.name || 'Admin',
          loggedInAt: Date.now(),
        });
        navigateTo('admin-dashboard');
        return;
      }
    } catch {
      // API not available — fall through to browser-side auth
    }

    // Fallback: browser-side auth (hardcoded john@doe.com / johndoe123)
    const session = await verifyCredentials(formData.email, formData.password);
    if (session) {
      login(session);
      navigateTo('admin-dashboard');
      return;
    }

    setLoading(false);
    setError('Invalid email or password.');
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{ paddingTop: '5rem', paddingBottom: '5rem' }}
    >
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/admin-login-bg.jpg')" }}
      />
      <div className="absolute inset-0 bg-black/40" />
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Sun className="w-16 h-16 text-[#f9a825] mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white">Admin Login</h1>
          <p className="text-white/80 mt-2">New Dawn Chapel Dashboard</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="admin@newdawnchapel.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#1e3a5f] text-white rounded-lg font-semibold hover:bg-[#2d5a87] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 p-3 bg-[#faf8f5] border border-[#1e3a5f]/10 rounded-lg text-xs text-gray-600 text-center">
            <p className="font-medium text-[#1e3a5f] mb-1">Admin Access</p>
            <p>Use credentials created in the Manage Admins section.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
