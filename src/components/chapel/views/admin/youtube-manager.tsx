'use client';

import { useState } from 'react';
import { Youtube, Save, Loader2, AlertCircle, RefreshCw, CalendarClock } from 'lucide-react';
import { useApiSingle, apiFetch } from '@/lib/api-client';
import { errorMessage } from '@/components/chapel/lib/admin-api';
import type { YoutubeConfig } from '@/lib/types';

interface YoutubeForm {
  channelId: string;
  channelUrl: string;
  channelHandle: string;
  liveVideoId: string;
}

/**
 * YouTube configuration manager. Saves the channel settings consumed by the
 * public Watch Online section, and shows the CRON_SECRET-protected sync
 * endpoint that pulls the latest uploads into the Sermon table.
 */
export default function YoutubeManager() {
  const { data, loading, error, refresh } = useApiSingle<YoutubeConfig>('/api/youtube-config');
  const [form, setForm] = useState<YoutubeForm>({
    channelId: '',
    channelUrl: '',
    channelHandle: '',
    liveVideoId: '',
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Sync the form whenever fresh config arrives — render-phase adjustment
  // (the officially recommended alternative to a setState-in-effect).
  const [lastLoaded, setLastLoaded] = useState<YoutubeConfig | null>(null);
  if (data && data !== lastLoaded) {
    setLastLoaded(data);
    setForm({
      channelId: data.channelId ?? '',
      channelUrl: data.channelUrl ?? '',
      channelHandle: data.channelHandle ?? '',
      liveVideoId: data.liveVideoId ?? '',
    });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    setSaved(false);
    try {
      await apiFetch('/api/youtube-config', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      await refresh();
      setSaved(true);
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">YouTube Integration</h2>
        <p className="text-gray-600 text-sm">
          Configure your channel so the public Watch Online section and the sermon sync
          endpoint use the right channel.
        </p>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Loader2 className="w-8 h-8 text-[#1e3a5f] animate-spin mx-auto" />
          <p className="text-gray-500 mt-3">Loading configuration...</p>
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
        <div className="max-w-2xl space-y-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <Youtube className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">Channel Settings</h3>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Channel ID *
                </label>
                <input
                  type="text"
                  required
                  value={form.channelId}
                  onChange={(e) => setForm({ ...form, channelId: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="UCtzDgRiQ1aMzxAfJL9k3Xgw"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Find it in YouTube Studio → Settings → Advanced, or in the channel page URL.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Channel URL
                  </label>
                  <input
                    type="url"
                    value={form.channelUrl}
                    onChange={(e) => setForm({ ...form, channelUrl: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                    placeholder="https://www.youtube.com/@newdawnchapel"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Channel Handle
                  </label>
                  <input
                    type="text"
                    value={form.channelHandle}
                    onChange={(e) => setForm({ ...form, channelHandle: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                    placeholder="@newdawnchapel"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Live Stream Video ID (optional)
                </label>
                <input
                  type="text"
                  value={form.liveVideoId}
                  onChange={(e) => setForm({ ...form, liveVideoId: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="e.g. 5qap5aO4i9A — embedded on the Live tab when set"
                />
              </div>
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {formError}
                </div>
              )}
              {saved && (
                <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
                  Settings saved.
                </div>
              )}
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
                Save Settings
              </button>
            </form>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">Sermon Sync (automated)</h3>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              New uploads on the channel above are pulled into the Sermon table by calling the
              sync endpoint from any scheduler. Protect it with your <code className="text-[#1e3a5f] bg-gray-100 px-1 rounded">CRON_SECRET</code>:
            </p>
            <pre className="bg-gray-900 text-gray-100 rounded-lg p-3 text-xs overflow-x-auto">
{`curl -X POST \\
  -H "Authorization: Bearer $CRON_SECRET" \\
  https://your-domain.com/api/cron/youtube-sync`}
            </pre>
            <p className="text-xs text-gray-500 mt-2 flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5" />
              Run it every 15–60 minutes. Requires YOUTUBE_API_KEY on the server.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
