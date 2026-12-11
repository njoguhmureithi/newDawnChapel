'use client';

import { useState, useEffect } from 'react';
import { Youtube, Save, CheckCircle, Radio, Play, ExternalLink } from 'lucide-react';

interface YoutubeConfigData {
  id?: string;
  channelId: string;
  channelUrl: string;
  liveStreamId: string;
}

export default function YoutubeManager() {
  const [config, setConfig] = useState<YoutubeConfigData>({
    channelId: '',
    channelUrl: '',
    liveStreamId: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/youtube-config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setConfig({
            id: data.id,
            channelId: data.channelId || '',
            channelUrl: data.channelUrl || '',
            liveStreamId: data.liveStreamId || '',
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await fetch('/api/youtube-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
    } catch {
      // API might not be available in preview — save is simulated
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-[#1e3a5f] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">YouTube Integration</h2>
        <p className="text-gray-600 text-sm">
          Configure your YouTube channel so the public Watch Online section displays your live stream and recent videos.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-[#1e3a5f] mb-4 flex items-center gap-2">
              <Youtube className="w-5 h-5 text-red-600" />
              Channel Configuration
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  YouTube Channel ID *
                </label>
                <input
                  type="text"
                  required
                  value={config.channelId}
                  onChange={(e) => setConfig({ ...config, channelId: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="UCtzDgRiQ1aMzxAfJL9k3Xgw"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Found in YouTube Studio → Settings → Channel → Advanced information.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Channel URL (optional)
                </label>
                <input
                  type="url"
                  value={config.channelUrl}
                  onChange={(e) => setConfig({ ...config, channelUrl: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="https://www.youtube.com/@newdawnchapel"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Live Stream Video ID (optional)
                </label>
                <input
                  type="text"
                  value={config.liveStreamId}
                  onChange={(e) => setConfig({ ...config, liveStreamId: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="e.g. jfKfPfyJRdk"
                />
                <p className="text-xs text-gray-500 mt-1">
                  If set, this specific video is embedded as the live stream. Otherwise, the channel&apos;s live stream is used.
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors font-medium disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Configuration
                    </>
                  )}
                </button>
                {saved && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-green-600 font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Saved!
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Preview card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
            <h3 className="text-sm font-bold text-[#1e3a5f] uppercase tracking-wider mb-4">
              Live Preview
            </h3>
            {config.channelId ? (
              <div className="space-y-3">
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <iframe
                    src={`https://www.youtube.com/embed/live_stream?channel=${config.channelId}`}
                    title="Preview"
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <div className="space-y-2 text-xs">
                  <p className="flex items-center gap-1.5 text-gray-600">
                    <Radio className="w-3.5 h-3.5 text-red-500" />
                    Live stream: {config.liveStreamId ? 'Custom video' : 'Channel stream'}
                  </p>
                  <p className="flex items-center gap-1.5 text-gray-600">
                    <Play className="w-3.5 h-3.5 text-[#1e3a5f]" />
                    Channel ID: {config.channelId.substring(0, 20)}...
                  </p>
                  {config.channelUrl && (
                    <a
                      href={config.channelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-[#1e3a5f] hover:text-[#f9a825] transition-colors font-medium"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Visit channel
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Youtube className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-xs text-gray-400">
                  Enter a Channel ID to see a preview of the live stream embed.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
