'use client';

import { useState } from 'react';
import { Mail, CheckCircle, Loader2, Bell, BookOpen, Video, Calendar } from 'lucide-react';
import { useContentStore, apiMutate } from '@/components/chapel/lib/content-store';

export default function SubscribeView() {
  const addSubscriber = useContentStore((s) => s.addSubscriber);
  const [formData, setFormData] = useState({ email: '', name: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulate the network round-trip the production app would make.
    setTimeout(() => {
      const ok = addSubscriber({ email: formData.email, name: formData.name });
      setLoading(false);
      if (ok) {
        setSuccess(true);
        // Also persist the subscriber to the database via the API.
        // Fire-and-forget — apiMutate swallows any failure (e.g. 409 if the
        // email is already in the DB) so the local Zustand success state
        // still drives the UI.
        void apiMutate('/api/subscribers', 'POST', {
          email: formData.email,
          name: formData.name || undefined,
        });
      } else {
        setError('You are already subscribed with that email.');
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <div className="gradient-dawn pt-32 pb-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center">
          <Mail className="w-16 h-16 text-[#f9a825] mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-white mb-4">Stay Connected</h1>
          <p className="text-white/90 max-w-xl mx-auto">
            Subscribe to receive updates on new devotions, sermons, events, and more from
            New Dawn Chapel.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[600px] mx-auto px-4 sm:px-6 py-12">
        {success ? (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-[#1e3a5f] mb-4">You&apos;re Subscribed!</h2>
            <p className="text-gray-600">
              Thank you for subscribing to New Dawn Chapel. You&apos;ll receive updates about
              our latest content and events.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="bg-white rounded-xl shadow-md p-4 text-center">
                <BookOpen className="w-8 h-8 text-[#f9a825] mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1e3a5f]">Daily Devotions</p>
              </div>
              <div className="bg-white rounded-xl shadow-md p-4 text-center">
                <Video className="w-8 h-8 text-[#f9a825] mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1e3a5f]">New Sermons</p>
              </div>
              <div className="bg-white rounded-xl shadow-md p-4 text-center">
                <Calendar className="w-8 h-8 text-[#f9a825] mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1e3a5f]">Upcoming Events</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <Bell className="w-6 h-6 text-[#1e3a5f]" />
                <h2 className="text-xl font-bold text-[#1e3a5f]">Subscribe to Updates</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                    placeholder="your@email.com"
                  />
                </div>

                {error && (
                  <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-[#1e3a5f] text-white rounded-lg font-semibold hover:bg-[#2d5a87] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> Subscribing...
                    </>
                  ) : (
                    <>
                      <Mail className="w-5 h-5" /> Subscribe
                    </>
                  )}
                </button>
              </form>

              <p className="text-xs text-gray-500 text-center mt-4">
                We respect your privacy. Unsubscribe at any time.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
