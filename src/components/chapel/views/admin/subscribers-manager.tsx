'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Users, Trash2, Mail, Calendar, Power, Search } from 'lucide-react';
import { useContentStore } from '@/components/chapel/lib/content-store';
import { toast } from 'sonner';

export default function SubscribersManager() {
  const subscribers = useContentStore((s) => s.subscribers);
  const deleteSubscriber = useContentStore((s) => s.deleteSubscriber);
  const toggleSubscriberActive = useContentStore((s) => s.toggleSubscriberActive);

  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = subscribers.filter(
    (s) =>
      s.email.toLowerCase().includes(query.toLowerCase()) ||
      (s.name ?? '').toLowerCase().includes(query.toLowerCase()),
  );

  const activeCount = subscribers.filter((s) => s.active).length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Subscribers</h2>
          <p className="text-gray-600 text-sm">
            {subscribers.length} total &middot; {activeCount} active
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search email or name..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none bg-white text-sm"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">
            {subscribers.length === 0
              ? 'No subscribers yet. Subscribers added through the public subscribe form will appear here.'
              : 'No subscribers match your search.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="hidden sm:grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 text-xs font-semibold text-gray-600 uppercase tracking-wider">
            <div className="col-span-5">Subscriber</div>
            <div className="col-span-4">Email</div>
            <div className="col-span-2">Joined</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>
          {filtered.map((sub, idx) => (
            <div
              key={sub.id}
              className={`grid grid-cols-12 gap-4 px-4 py-3 items-center hover:bg-gray-50 ${
                idx > 0 ? 'border-t border-gray-100' : ''
              }`}
            >
              <div className="col-span-12 sm:col-span-5 flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm ${
                    sub.active
                      ? 'bg-pink-100 text-pink-700'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {(sub.name || sub.email).charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-gray-800 truncate">
                    {sub.name || <span className="text-gray-400 italic">(no name)</span>}
                  </p>
                  <p className="text-xs text-gray-500 sm:hidden flex items-center gap-1">
                    <Mail className="w-3 h-3" /> {sub.email}
                  </p>
                </div>
              </div>
              <div className="hidden sm:flex col-span-4 items-center gap-2 text-sm text-gray-600 min-w-0">
                <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span className="truncate">{sub.email}</span>
              </div>
              <div className="col-span-6 sm:col-span-2 text-xs text-gray-500 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(sub.subscribedAt), 'MMM d, yyyy')}
              </div>
              <div className="col-span-6 sm:col-span-1 flex items-center justify-end gap-1">
                <button
                  onClick={async () => {
                    try {
                      await toggleSubscriberActive(sub.id);
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : 'Could not update subscriber');
                    }
                  }}
                  className={`p-2 rounded-lg transition-colors ${
                    sub.active
                      ? 'text-green-600 hover:bg-green-50'
                      : 'text-gray-400 hover:bg-gray-100'
                  }`}
                  aria-label={sub.active ? 'Deactivate' : 'Activate'}
                  title={sub.active ? 'Active — click to deactivate' : 'Inactive — click to activate'}
                >
                  <Power className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setConfirmDeleteId(sub.id)}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  aria-label="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmDeleteId && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">Remove subscriber?</h3>
            </div>
            <p className="text-gray-600 text-sm mb-5">
              This permanently removes the subscriber from your mailing list. They can always
              re-subscribe from the public site.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await deleteSubscriber(confirmDeleteId);
                    toast.success('Subscriber removed');
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : 'Could not remove subscriber');
                  }
                  setConfirmDeleteId(null);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
