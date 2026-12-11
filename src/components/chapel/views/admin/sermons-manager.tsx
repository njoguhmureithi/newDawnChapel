'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Video, Plus, Pencil, Trash2, X, Calendar, User, Clock, Save, Search } from 'lucide-react';
import { useContentStore, apiMutate, toApiDate, optionalUrl } from '@/components/chapel/lib/content-store';
import type { Sermon } from '@/components/chapel/data/sample-data';

const emptyForm: Omit<Sermon, 'id'> = {
  title: '',
  speaker: '',
  date: new Date().toISOString().slice(0, 10),
  duration: '',
  thumbnailUrl: '',
  youtubeId: '',
  description: '',
};

/** Pull the 11-char YouTube video id out of any common YouTube URL shape. */
function extractYoutubeId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  // Already an id (11 chars, no slashes/colons)
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const m = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([A-Za-z0-9_-]{11})/,
  );
  return m ? m[1] : '';
}

interface SermonsManagerProps {
  /** When > 0, the dashboard remounts this component (via key) so the create form opens on mount. */
  createSignal?: number;
}

export default function SermonsManager({ createSignal = 0 }: SermonsManagerProps) {
  const sermons = useContentStore((s) => s.sermons);
  const addSermon = useContentStore((s) => s.addSermon);
  const updateSermon = useContentStore((s) => s.updateSermon);
  const deleteSermon = useContentStore((s) => s.deleteSermon);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState<boolean>(() => createSignal > 0);
  const [form, setForm] = useState<Omit<Sermon, 'id'>>(emptyForm);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSpeaker, setFilterSpeaker] = useState('all');

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setCreating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEdit = (sermon: Sermon) => {
    setForm({
      title: sermon.title,
      speaker: sermon.speaker,
      date: sermon.date,
      duration: sermon.duration,
      thumbnailUrl: sermon.thumbnailUrl,
      youtubeId: sermon.youtubeId,
      description: sermon.description,
    });
    setEditingId(sermon.id);
    setCreating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setCreating(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const youtubeId = extractYoutubeId(form.youtubeId);
    const thumbnailUrl =
      form.thumbnailUrl ||
      (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : '');
    const payload = { ...form, youtubeId, thumbnailUrl };
    if (editingId) {
      updateSermon(editingId, payload);
    } else {
      addSermon(payload);
      // The sermons API only exposes GET/POST (no PUT/DELETE), so we only
      // sync newly created sermons. Updates/deletes stay local to the
      // Zustand store. apiMutate swallows any failure silently.
      void apiMutate('/api/sermons', 'POST', {
        title: payload.title,
        speaker: payload.speaker,
        date: toApiDate(payload.date),
        duration: payload.duration || undefined,
        thumbnailUrl: optionalUrl(payload.thumbnailUrl),
        youtubeId: payload.youtubeId,
        description: payload.description,
        published: true,
      });
    }
    closeForm();
  };

  const speakers = Array.from(new Set(sermons.map((s) => s.speaker))).sort();

  const filteredSermons = sermons.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.speaker.toLowerCase().includes(q);
    const matchesSpeaker =
      filterSpeaker === 'all' || s.speaker === filterSpeaker;
    return matchesSearch && matchesSpeaker;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Sermons</h2>
          <p className="text-gray-600 text-sm">
            {sermons.length} sermon{sermons.length === 1 ? '' : 's'} published
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Sermon
        </button>
      </div>

      {creating && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Video className="w-5 h-5 text-[#1e3a5f]" />
              {editingId ? 'Edit Sermon' : 'New Sermon'}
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                placeholder="The Kingdom of God Is at Hand"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Speaker *</label>
                <input
                  type="text"
                  required
                  value={form.speaker}
                  onChange={(e) => setForm({ ...form, speaker: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="Pastor Daniel Mararo Kimani"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                <input
                  type="text"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="52:14"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  YouTube URL or ID *
                </label>
                <input
                  type="text"
                  required
                  value={form.youtubeId}
                  onChange={(e) => setForm({ ...form, youtubeId: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Paste any YouTube URL or the 11-character video id. The thumbnail is
                  fetched automatically.
                </p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none resize-y"
                placeholder="A summary of the sermon's message and key takeaways..."
              />
              <p className="text-xs text-gray-500 mt-1">
                Shown on the sermon card and in the detail modal.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors font-medium"
              >
                <Save className="w-4 h-4" />
                {editingId ? 'Save Changes' : 'Publish Sermon'}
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

      {/* Filters */}
      <div className="mb-4 space-y-3">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sermons by title, speaker, or description..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
          />
        </div>
        {speakers.length > 1 && (
          <div className="flex items-center gap-2 flex-wrap">
            {['all', ...speakers].map((sp) => (
              <button
                key={sp}
                onClick={() => setFilterSpeaker(sp)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  filterSpeaker === sp
                    ? 'bg-[#1e3a5f] text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {sp}
              </button>
            ))}
          </div>
        )}
      </div>

      {filteredSermons.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Video className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No sermons yet. Click &quot;Add Sermon&quot; to create one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {filteredSermons.map((sermon) => (
            <div
              key={sermon.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col"
            >
              <div className="w-full aspect-video bg-[#1e3a5f] relative">
                {sermon.thumbnailUrl && (
                  <img
                    src={sermon.thumbnailUrl}
                    alt={sermon.title}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="flex-1 p-4 min-w-0 flex flex-col">
                <p className="font-semibold text-gray-800 line-clamp-2">{sermon.title}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <User className="w-3 h-3" /> {sermon.speaker}
                </p>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(sermon.date), 'MMM d, yyyy')}
                  {sermon.duration && (
                    <>
                      <Clock className="w-3 h-3 ml-2" /> {sermon.duration}
                    </>
                  )}
                </p>
                <div className="flex items-center gap-2 mt-auto pt-3">
                  <button
                    onClick={() => openEdit(sermon)}
                    className="p-1.5 text-gray-500 hover:text-[#1e3a5f] hover:bg-blue-50 rounded transition-colors"
                    aria-label="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setConfirmDeleteId(sermon.id)}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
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
              <h3 className="text-lg font-bold text-gray-800">Delete sermon?</h3>
            </div>
            <p className="text-gray-600 text-sm mb-5">
              This permanently removes the sermon from the public site. This action cannot
              be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteSermon(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
