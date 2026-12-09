'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import {
  UserCog,
  Plus,
  Trash2,
  X,
  Save,
  Loader2,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { useApiList, apiFetch } from '@/lib/api-client';
import { errorMessage } from '@/components/chapel/lib/admin-api';
import { useSession } from 'next-auth/react';
import type { AdminUser } from '@/lib/types';

/**
 * Manage admin accounts: invite new administrators, reset passwords, and
 * revoke access. Passwords are hashed server-side (bcrypt) and never shown
 * or returned by the API.
 */
export default function AdminsManager() {
  const { data: session } = useSession();
  const { items: admins, loading, error, refresh } = useApiList<AdminUser>(
    '/api/admin/users',
  );

  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const openCreate = () => {
    setForm({ name: '', email: '', password: '' });
    setFormError(null);
    setCreating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setCreating(false);
    setForm({ name: '', email: '', password: '' });
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await apiFetch('/api/admin/users', { method: 'POST', body: JSON.stringify(form) });
      await refresh();
      closeForm();
      setSuccessMessage(`Admin account for ${form.email} created.`);
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async (id: string) => {
    if (resetPassword.length < 8) {
      setListError('New password must be at least 8 characters.');
      return;
    }
    setSaving(true);
    setListError(null);
    try {
      await apiFetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ password: resetPassword }),
      });
      setResettingId(null);
      setResetPassword('');
      setSuccessMessage('Password updated.');
    } catch (err) {
      setListError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    setListError(null);
    try {
      await apiFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      await refresh();
      setConfirmDeleteId(null);
    } catch (err) {
      setListError(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Manage Admins</h2>
          <p className="text-gray-600 text-sm">
            {admins.length} admin account{admins.length === 1 ? '' : 's'} — authentication runs
            through NextAuth against the User table
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Admin
        </button>
      </div>

      {listError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {listError}
        </div>
      )}
      {successMessage && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
          {successMessage}
        </div>
      )}

      {creating && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <UserCog className="w-5 h-5 text-[#1e3a5f]" />
              New Admin
            </h3>
            <button
              onClick={closeForm}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded"
              aria-label="Close form"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="Jane Wanjiru"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="jane@newdawnchapel.org"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password * (minimum 8 characters)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                autoComplete="new-password"
              />
              <p className="text-xs text-gray-500 mt-1">
                Stored as a bcrypt hash. Share it with the new admin over a secure channel.
              </p>
            </div>
            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {formError}
              </div>
            )}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Create Account
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="px-5 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Loader2 className="w-8 h-8 text-[#1e3a5f] animate-spin mx-auto" />
          <p className="text-gray-500 mt-3">Loading admin accounts...</p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <AlertCircle className="w-12 h-12 text-red-300 mx-auto mb-3" />
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => void refresh()}
            className="px-4 py-2 bg-[#1e3a5f] text-white rounded-lg text-sm font-medium hover:bg-[#2d5a87] transition-colors"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {admins.map((admin, idx) => (
            <div
              key={admin.id}
              className={`p-4 ${idx > 0 ? 'border-t border-gray-100' : ''}`}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#1e3a5f]/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <UserCog className="w-5 h-5 text-[#1e3a5f]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800">
                    {admin.name}
                    {admin.id === session?.user?.id && (
                      <span className="ml-2 text-xs bg-[#f9a825]/20 text-[#1e3a5f] px-2 py-0.5 rounded-full font-medium">
                        You
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-gray-500">{admin.email} &middot; admin &middot; joined {format(new Date(admin.createdAt), 'MMM d, yyyy')}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => {
                      setResettingId(resettingId === admin.id ? null : admin.id);
                      setResetPassword('');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1e3a5f] border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    Reset password
                  </button>
                  <button
                    onClick={() => setConfirmDeleteId(admin.id)}
                    disabled={admin.id === session?.user?.id}
                    title={
                      admin.id === session?.user?.id
                        ? 'You cannot delete your own account'
                        : 'Delete'
                    }
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {resettingId === admin.id && (
                <div className="mt-3 ml-14 flex flex-col sm:flex-row gap-2 sm:items-center">
                  <input
                    type="password"
                    value={resetPassword}
                    onChange={(e) => setResetPassword(e.target.value)}
                    placeholder="New password (min 8 chars)"
                    className="flex-1 max-w-sm px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none text-sm"
                    autoComplete="new-password"
                  />
                  <button
                    onClick={() => void handleResetPassword(admin.id)}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#1e3a5f] text-white rounded-lg text-xs font-medium hover:bg-[#2d5a87] transition-colors disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <KeyRound className="w-3 h-3" />
                    )}
                    Save password
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {confirmDeleteId && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => !deleting && setConfirmDeleteId(null)}
        >
          <div
            className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">Delete admin account?</h3>
            </div>
            <p className="text-gray-600 text-sm mb-5">
              This permanently revokes this administrator&apos;s access. The last remaining
              admin cannot be deleted.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleDelete(confirmDeleteId)}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium disabled:opacity-50 flex items-center gap-2"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
