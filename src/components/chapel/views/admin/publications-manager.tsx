'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import {
  FileText,
  Plus,
  Pencil,
  Trash2,
  X,
  Calendar,
  Save,
  BookMarked,
  Newspaper,
  File,
  Search,
} from 'lucide-react';
import { useContentStore, apiMutate, toApiDate, optionalUrl } from '@/components/chapel/lib/content-store';
import type { Publication } from '@/components/chapel/data/sample-data';

const typeOptions: { value: Publication['type']; label: string }[] = [
  { value: 'newsletter', label: 'Newsletter' },
  { value: 'article', label: 'Article' },
  { value: 'magazine', label: 'Magazine' },
  { value: 'pdf', label: 'Document (PDF)' },
];

const typeIcons: Record<Publication['type'], typeof FileText> = {
  newsletter: Newspaper,
  article: BookMarked,
  magazine: BookMarked,
  pdf: File,
};

const emptyForm: Omit<Publication, 'id'> = {
  title: '',
  type: 'newsletter',
  publishDate: new Date().toISOString().slice(0, 10),
  description: '',
  excerpt: '',
  author: '',
  pages: 0,
  fileFormat: 'pdf',
  fileSize: '',
  fileUrl: '',
};

interface PublicationsManagerProps {
  /** When > 0, the dashboard remounts this component (via key) so the create form opens on mount. */
  createSignal?: number;
}

export default function PublicationsManager({ createSignal = 0 }: PublicationsManagerProps) {
  const publications = useContentStore((s) => s.publications);
  const addPublication = useContentStore((s) => s.addPublication);
  const updatePublication = useContentStore((s) => s.updatePublication);
  const deletePublication = useContentStore((s) => s.deletePublication);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState<boolean>(() => createSignal > 0);
  const [form, setForm] = useState<Omit<Publication, 'id'>>(emptyForm);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | Publication['type']>('all');

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setCreating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEdit = (pub: Publication) => {
    setForm({
      title: pub.title,
      type: pub.type,
      publishDate: pub.publishDate,
      description: pub.description,
      coverUrl: pub.coverUrl,
      excerpt: pub.excerpt,
      author: pub.author,
      pages: pub.pages,
      fileFormat: pub.fileFormat,
      fileSize: pub.fileSize,
      fileUrl: pub.fileUrl,
    });
    setEditingId(pub.id);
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
    if (editingId) {
      updatePublication(editingId, form);
    } else {
      addPublication(form);
      // The publications API only exposes GET/POST (no PUT/DELETE), so we
      // only sync newly created publications. apiMutate swallows any failure
      // (e.g. 404 if the route is not deployed) silently — the local
      // Zustand mutation already took effect.
      void apiMutate('/api/publications', 'POST', {
        title: form.title,
        type: form.type,
        publishDate: toApiDate(form.publishDate),
        description: form.description,
        excerpt: form.excerpt || undefined,
        author: form.author || undefined,
        pages: form.pages,
        fileFormat: form.fileFormat,
        fileSize: form.fileSize || undefined,
        fileUrl: optionalUrl(form.fileUrl),
        coverUrl: optionalUrl(form.coverUrl),
        published: true,
      });
    }
    closeForm();
  };

  const filteredPublications = publications.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.author ?? '').toLowerCase().includes(q);
    const matchesType = filterType === 'all' || p.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Publications</h2>
          <p className="text-gray-600 text-sm">
            {publications.length} publication{publications.length === 1 ? '' : 's'} available
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Publication
        </button>
      </div>

      {creating && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#1e3a5f]" />
              {editingId ? 'Edit Publication' : 'New Publication'}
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
                placeholder="Quarterly Newsletter — Q4 2026"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value as Publication['type'] })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none bg-white"
                >
                  {typeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Publish Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.publishDate}
                  onChange={(e) => setForm({ ...form, publishDate: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cover Image URL (optional)
              </label>
              <input
                type="url"
                value={form.coverUrl ?? ''}
                onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                placeholder="https://..."
              />
              <p className="text-xs text-gray-500 mt-1">
                Leave empty to use the chapel&apos;s default cover (icon on a navy gradient).
              </p>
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
                placeholder="A short summary of what's inside..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Excerpt *
              </label>
              <textarea
                required
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none resize-y"
                placeholder="A representative passage shown in the detail modal..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Author *
              </label>
              <input
                type="text"
                required
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                placeholder="Pastor Daniel Mararo Kimani / Editorial Team"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pages</label>
                <input
                  type="number"
                  min="0"
                  value={form.pages}
                  onChange={(e) =>
                    setForm({ ...form, pages: Number(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  File Format *
                </label>
                <select
                  value={form.fileFormat}
                  onChange={(e) =>
                    setForm({ ...form, fileFormat: e.target.value as Publication['fileFormat'] })
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none bg-white"
                >
                  <option value="pdf">PDF</option>
                  <option value="ppt">PPT</option>
                  <option value="docx">DOCX</option>
                  <option value="epub">EPUB</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  File Size
                </label>
                <input
                  type="text"
                  value={form.fileSize}
                  onChange={(e) => setForm({ ...form, fileSize: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="2.4 MB"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  File URL
                </label>
                <input
                  type="url"
                  value={form.fileUrl}
                  onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="https://..."
                />
              </div>
            </div>
            {form.fileUrl && (
              <p className="text-xs text-gray-500 -mt-2">
                When a file URL is provided, the download button opens it directly. Otherwise,
                a text summary is generated for download.
              </p>
            )}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors font-medium"
              >
                <Save className="w-4 h-4" />
                {editingId ? 'Save Changes' : 'Publish'}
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
            placeholder="Search publications by title, author, or description..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(['all', ...typeOptions.map((o) => o.value)] as Array<'all' | Publication['type']>).map(
            (t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${
                  filterType === t
                    ? 'bg-[#1e3a5f] text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {t === 'pdf' ? 'document (pdf)' : t}
              </button>
            ),
          )}
        </div>
      </div>

      {filteredPublications.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">
            No publications yet. Click &quot;Add Publication&quot; to create one.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {filteredPublications.map((pub) => {
            const Icon = typeIcons[pub.type] ?? FileText;
            return (
              <div key={pub.id} className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col">
                <div className="w-full aspect-[3/2] bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87] flex items-center justify-center relative">
                  {pub.coverUrl ? (
                    <img
                      src={pub.coverUrl}
                      alt={pub.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Icon className="w-10 h-10 text-[#f9a825]" />
                  )}
                  {pub.coverUrl && (
                    <span className="absolute bottom-1 left-1 text-[8px] uppercase font-bold text-white bg-black/60 px-1 py-0.5 rounded">
                      {pub.fileFormat}
                    </span>
                  )}
                </div>
                <div className="flex-1 p-4 min-w-0 flex flex-col">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-[#f4e4c1] text-[#1e3a5f] rounded-full text-xs font-medium capitalize">
                      {pub.type}
                    </span>
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(pub.publishDate), 'MMM d, yyyy')}
                    </span>
                  </div>
                  <p className="font-semibold text-gray-800 line-clamp-2">{pub.title}</p>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">{pub.description}</p>
                  <div className="flex items-center gap-2 mt-auto pt-3">
                    <button
                      onClick={() => openEdit(pub)}
                      className="p-1.5 text-gray-500 hover:text-[#1e3a5f] hover:bg-blue-50 rounded transition-colors"
                      aria-label="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(pub.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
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
              <h3 className="text-lg font-bold text-gray-800">Delete publication?</h3>
            </div>
            <p className="text-gray-600 text-sm mb-5">
              This permanently removes the publication. This action cannot be undone.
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
                  deletePublication(confirmDeleteId);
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
