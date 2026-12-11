'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { BookOpen, Plus, Pencil, Trash2, X, Calendar, Save, Search } from 'lucide-react';
import { useContentStore } from '@/components/chapel/lib/content-store';
import { toast } from 'sonner';
import type { Devotion } from '@/components/chapel/lib/types';

const emptyForm: Omit<Devotion, 'id'> = {
  title: '',
  scripture: '',
  content: '',
  date: new Date().toISOString().slice(0, 10),
};

interface DevotionsManagerProps {
  /** When > 0, the dashboard remounts this component (via key) so the create form opens on mount. */
  createSignal?: number;
}

export default function DevotionsManager({ createSignal = 0 }: DevotionsManagerProps) {
  const devotions = useContentStore((s) => s.devotions);
  const addDevotion = useContentStore((s) => s.addDevotion);
  const updateDevotion = useContentStore((s) => s.updateDevotion);
  const deleteDevotion = useContentStore((s) => s.deleteDevotion);

  const [editingId, setEditingId] = useState<string | null>(null);
  // Lazy initializer reads createSignal on mount; the dashboard bumps the key
  // (and thus createSignal) when the user clicks a quick-action, forcing a
  // fresh mount with the create form already open.
  const [creating, setCreating] = useState<boolean>(() => createSignal > 0);
  const [form, setForm] = useState<Omit<Devotion, 'id'>>(emptyForm);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBook, setFilterBook] = useState('all');

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setCreating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEdit = (devotion: Devotion) => {
    setForm({
      title: devotion.title,
      scripture: devotion.scripture,
      content: devotion.content,
      date: devotion.date,
    });
    setEditingId(devotion.id);
    setCreating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setCreating(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDevotion(editingId, form);
        toast.success('Devotion updated');
      } else {
        await addDevotion(form);
        toast.success('Devotion published');
      }
      closeForm();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save devotion');
    }
  };

  const extractScriptureBook = (scripture: string) => {
    const m = scripture.match(/^(.+?)\s+\d/);
    return m ? m[1].trim() : 'Other';
  };

  const scriptureBooks = Array.from(
    new Set(devotions.map((d) => extractScriptureBook(d.scripture))),
  ).sort();

  const filteredDevotions = devotions.filter((d) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.content.toLowerCase().includes(q) ||
      d.scripture.toLowerCase().includes(q);
    const matchesBook =
      filterBook === 'all' || extractScriptureBook(d.scripture) === filterBook;
    return matchesSearch && matchesBook;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Devotions</h2>
          <p className="text-gray-600 text-sm">
            {devotions.length} devotion{devotions.length === 1 ? '' : 's'} published
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Devotion
        </button>
      </div>

      {creating && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#1e3a5f]" />
              {editingId ? 'Edit Devotion' : 'New Devotion'}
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
                placeholder="Walking by Faith"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Scripture *</label>
              <input
                type="text"
                required
                value={form.scripture}
                onChange={(e) => setForm({ ...form, scripture: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                placeholder="Hebrews 11:1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full sm:w-60 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
              <textarea
                required
                rows={6}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none resize-y"
                placeholder="The body of the devotion..."
              />
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors font-medium"
              >
                <Save className="w-4 h-4" />
                {editingId ? 'Save Changes' : 'Publish Devotion'}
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
            placeholder="Search devotions by title, scripture, or content..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
          />
        </div>
        {scriptureBooks.length > 1 && (
          <div className="flex items-center gap-2 flex-wrap">
            {['all', ...scriptureBooks].map((b) => (
              <button
                key={b}
                onClick={() => setFilterBook(b)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${
                  filterBook === b
                    ? 'bg-[#1e3a5f] text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        )}
      </div>

      {filteredDevotions.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No devotions yet. Click &quot;Add Devotion&quot; to create one.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {filteredDevotions.map((devotion, idx) => (
            <div
              key={devotion.id}
              className={`flex items-start gap-4 p-4 hover:bg-gray-50 ${
                idx > 0 ? 'border-t border-gray-100' : ''
              }`}
            >
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800">{devotion.title}</p>
                <p className="text-sm text-[#f9a825] font-medium">{devotion.scripture}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(devotion.date), 'MMMM d, yyyy')}
                </p>
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{devotion.content}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => openEdit(devotion)}
                  className="p-2 text-gray-500 hover:text-[#1e3a5f] hover:bg-blue-50 rounded-lg transition-colors"
                  aria-label="Edit"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setConfirmDeleteId(devotion.id)}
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

      {/* Delete confirmation */}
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
              <h3 className="text-lg font-bold text-gray-800">Delete devotion?</h3>
            </div>
            <p className="text-gray-600 text-sm mb-5">
              This permanently removes the devotion from the public site. This action cannot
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
                onClick={async () => {
                  try {
                    await deleteDevotion(confirmDeleteId);
                    toast.success('Devotion deleted');
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : 'Could not delete');
                  }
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
