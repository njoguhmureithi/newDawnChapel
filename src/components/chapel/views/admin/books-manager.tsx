'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import {
  BookMarked,
  Plus,
  Pencil,
  Trash2,
  X,
  Calendar,
  Save,
  BookOpen,
  Clock,
  CheckCircle,
  Mail,
  Loader2,
  AlertCircle,
  Upload,
} from 'lucide-react';
import { useApiList, useApiSingle, apiFetch } from '@/lib/api-client';
import { errorMessage, uploadFile } from '@/components/chapel/lib/admin-api';
import type { Book, BookPurchase, BookStatus } from '@/lib/types';

interface BookForm {
  title: string;
  author: string;
  description: string;
  excerpt: string;
  coverUrl: string;
  status: BookStatus;
  publishDate: string;
  pages: number;
  isbn: string;
  price: string;
  buyUrl: string;
  genre: string;
  published: boolean;
}

const emptyForm: BookForm = {
  title: '',
  author: '',
  description: '',
  excerpt: '',
  coverUrl: '',
  status: 'forthcoming',
  publishDate: new Date().toISOString().slice(0, 10),
  pages: 0,
  isbn: '',
  price: '',
  buyUrl: '',
  genre: '',
  published: true,
};

interface BooksManagerProps {
  /** When > 0, the dashboard remounts this component (via key) so the create form opens on mount. */
  createSignal?: number;
}

export default function BooksManager({ createSignal = 0 }: BooksManagerProps) {
  const { items: books, loading, error, refresh } = useApiList<Book>('/api/books', {
    scope: 'all',
    pageSize: 100,
  });
  const purchasesQuery = useApiSingle<{ items: BookPurchase[]; total: number }>(
    '/api/book-purchases?pageSize=100',
  );

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState<boolean>(() => createSignal > 0);
  const [form, setForm] = useState<BookForm>(emptyForm);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [filter, setFilter] = useState<'all' | BookStatus>('all');
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const bookPurchases = purchasesQuery.data?.items ?? [];

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFormError(null);
    setCreating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEdit = (book: Book) => {
    setForm({
      title: book.title,
      author: book.author,
      description: book.description,
      excerpt: book.excerpt,
      coverUrl: book.coverUrl ?? '',
      status: book.status,
      publishDate: book.publishDate.slice(0, 10),
      pages: book.pages,
      isbn: book.isbn ?? '',
      price: book.price ?? '',
      buyUrl: book.buyUrl ?? '',
      genre: book.genre ?? '',
      published: book.published,
    });
    setEditingId(book.id);
    setFormError(null);
    setCreating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setCreating(false);
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);
  };

  const handleCoverUpload = async (file: File) => {
    setUploading(true);
    setFormError(null);
    try {
      const url = await uploadFile('book-cover', file);
      setForm((f) => ({ ...f, coverUrl: url }));
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const payload = { ...form, publishDate: new Date(form.publishDate).toISOString() };
      if (editingId) {
        await apiFetch(`/api/books/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/books', { method: 'POST', body: JSON.stringify(payload) });
      }
      await refresh();
      closeForm();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    setListError(null);
    try {
      await apiFetch(`/api/books/${id}`, { method: 'DELETE' });
      await refresh();
      setConfirmDeleteId(null);
    } catch (err) {
      setListError(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  /** Approve a purchase → server emails the download link. */
  const approvePurchase = async (purchase: BookPurchase) => {
    setApprovingId(purchase.id);
    setListError(null);
    setSentMessage(null);
    try {
      await apiFetch(`/api/book-purchases/${purchase.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ approve: true }),
      });
      setSentMessage(`Download link for "${purchase.bookTitle}" sent to ${purchase.email}`);
      await purchasesQuery.refresh();
    } catch (err) {
      setListError(errorMessage(err));
    } finally {
      setApprovingId(null);
    }
  };

  const visibleBooks =
    filter === 'all' ? books : books.filter((b) => b.status === filter);
  const publishedCount = books.filter((b) => b.status === 'published').length;
  const forthcomingCount = books.filter((b) => b.status === 'forthcoming').length;
  const pendingPurchases = bookPurchases.filter((p) => p.status === 'pending').length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Books</h2>
          <p className="text-gray-600 text-sm">
            {books.length} title{books.length === 1 ? '' : 's'} &middot;{' '}
            {publishedCount} published &middot; {forthcomingCount} forthcoming
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors text-sm font-medium self-start"
        >
          <Plus className="w-4 h-4" />
          Add Book
        </button>
      </div>

      {/* Filter chips + purchases toggle */}
      <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
        <div className="flex items-center gap-2">
          {(['all', 'published', 'forthcoming'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${
                filter === f
                  ? 'bg-[#1e3a5f] text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <button
          onClick={() => purchasesQuery.refresh()}
          className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 bg-[#f9a825] text-[#1e3a5f]"
        >
          <Mail className="w-3.5 h-3.5" />
          Purchases ({bookPurchases.length}{pendingPurchases > 0 ? `, ${pendingPurchases} pending` : ''})
        </button>
      </div>

      {/* Purchase tracking table */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
        <h3 className="text-sm font-bold text-[#1e3a5f] mb-3 flex items-center gap-2">
          <Mail className="w-4 h-4 text-[#f9a825]" />
          Book Purchases — Approve to Send Download Link
        </h3>
        {purchasesQuery.loading ? (
          <p className="text-xs text-gray-500 text-center py-6 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading purchases...
          </p>
        ) : purchasesQuery.error ? (
          <p className="text-xs text-red-600 text-center py-6 flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4" /> {purchasesQuery.error}
          </p>
        ) : bookPurchases.length === 0 ? (
          <p className="text-xs text-gray-500 text-center py-6">No purchases yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-xs">
              <thead className="bg-[#1e3a5f] text-white">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Book</th>
                  <th className="px-3 py-2 text-left font-semibold">Buyer</th>
                  <th className="px-3 py-2 text-left font-semibold">Email</th>
                  <th className="px-3 py-2 text-left font-semibold">Phone</th>
                  <th className="px-3 py-2 text-center font-semibold">Amount</th>
                  <th className="px-3 py-2 text-center font-semibold">Method</th>
                  <th className="px-3 py-2 text-center font-semibold">Date</th>
                  <th className="px-3 py-2 text-center font-semibold">Status</th>
                  <th className="px-3 py-2 text-center font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookPurchases.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 text-gray-700 max-w-[140px] truncate">{p.bookTitle}</td>
                    <td className="px-3 py-2 font-medium text-gray-800">{p.buyerName}</td>
                    <td className="px-3 py-2 text-gray-600">{p.email}</td>
                    <td className="px-3 py-2 text-gray-600">{p.phone || '—'}</td>
                    <td className="px-3 py-2 text-center text-gray-700">KES {p.amount.toLocaleString()}</td>
                    <td className="px-3 py-2 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        p.paymentMethod === 'cash'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {p.paymentMethod === 'cash' ? 'Cash' : 'M-Pesa'}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center text-gray-500">{format(new Date(p.createdAt), 'MMM d')}</td>
                    <td className="px-3 py-2 text-center">
                      {p.status === 'completed' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-100 text-green-700">
                          <CheckCircle className="w-2.5 h-2.5" />
                          {p.downloadSentAt ? 'Link sent' : 'Paid'}
                        </span>
                      ) : p.status === 'failed' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-100 text-red-700">
                          Failed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-100 text-amber-700">
                          <Clock className="w-2.5 h-2.5" />
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {p.status === 'completed' && p.downloadSentAt ? (
                        <span className="text-[10px] text-green-600 font-medium">Sent {format(new Date(p.downloadSentAt), 'MMM d')}</span>
                      ) : p.status === 'failed' ? (
                        <span className="text-[10px] text-gray-400">—</span>
                      ) : (
                        <button
                          onClick={() => void approvePurchase(p)}
                          disabled={approvingId === p.id}
                          className="inline-flex items-center gap-1 px-2 py-1 bg-[#1e3a5f] text-white rounded text-[10px] font-medium hover:bg-[#2d5a87] transition-colors disabled:opacity-50"
                        >
                          {approvingId === p.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Mail className="w-3 h-3" />
                          )}
                          Approve &amp; Send
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {sentMessage && (
          <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-xs text-green-700 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            {sentMessage}
          </div>
        )}
        {listError && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {listError}
          </div>
        )}
      </div>

      {creating && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <BookMarked className="w-5 h-5 text-[#1e3a5f]" />
              {editingId ? 'Edit Book' : 'New Book'}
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="The Apostolic Pattern"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Author *</label>
                <input
                  type="text"
                  required
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="Pastor Daniel Mararo Kimani"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Genre *</label>
                <input
                  type="text"
                  required
                  value={form.genre}
                  onChange={(e) => setForm({ ...form, genre: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="Theology / Devotional"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status *</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as BookStatus })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none bg-white"
                >
                  <option value="forthcoming">Forthcoming (awaiting publication)</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cover Image (upload or paste a URL)
              </label>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors">
                  {uploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  {uploading ? 'Uploading...' : 'Upload image'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleCoverUpload(file);
                      e.target.value = '';
                    }}
                  />
                </label>
                <input
                  type="url"
                  value={form.coverUrl}
                  onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="https://..."
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Short Description *
              </label>
              <textarea
                required
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none resize-y"
                placeholder="A one-sentence summary shown on the book card."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt *</label>
              <textarea
                required
                rows={3}
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none resize-y"
                placeholder="A representative passage from the book, shown in the detail modal."
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Publish Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.publishDate}
                  onChange={(e) => setForm({ ...form, publishDate: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                />
              </div>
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
                  Price (KES, used for M-Pesa)
                </label>
                <input
                  type="text"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="1000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ISBN</label>
                <input
                  type="text"
                  value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="978-..."
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Buy / Pre-order URL
              </label>
              <input
                type="url"
                value={form.buyUrl}
                onChange={(e) => setForm({ ...form, buyUrl: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                placeholder="https://..."
              />
              <p className="text-xs text-gray-500 mt-1">
                M-Pesa buyers receive this link (or an uploaded file URL) by email after
                payment is confirmed or a cash purchase is approved.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-[#1e3a5f] focus:ring-[#1e3a5f]"
              />
              Published (visible on the public Books page)
            </label>
            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {formError}
              </div>
            )}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {editingId ? 'Save Changes' : 'Add Book'}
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
          <p className="text-gray-500 mt-3">Loading books...</p>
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
      ) : visibleBooks.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <BookMarked className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No books yet. Click &quot;Add Book&quot; to create one.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleBooks.map((book) => (
            <div key={book.id} className="bg-white rounded-xl shadow-sm p-4 flex gap-4">
              <div className="w-16 sm:w-20 aspect-[3/4] flex-shrink-0 rounded overflow-hidden bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87]">
                {book.coverUrl && (
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 flex-wrap">
                  <p className="font-semibold text-gray-800 flex-1 min-w-0">{book.title}</p>
                  {!book.published && (
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                      Draft
                    </span>
                  )}
                  {book.status === 'published' ? (
                    <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                      <CheckCircle className="w-3 h-3" />
                      Published
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs bg-[#f9a825]/20 text-[#1e3a5f] px-2 py-0.5 rounded-full font-medium">
                      <Clock className="w-3 h-3" />
                      Forthcoming
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-0.5">
                  by {book.author} &middot;{' '}
                  <span className="text-[#d4a574] font-medium">{book.genre}</span>
                </p>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(book.publishDate), 'MMMM d, yyyy')}
                  <span className="mx-1">&middot;</span>
                  <BookOpen className="w-3 h-3" /> {book.pages} pages
                  {book.price && (
                    <>
                      <span className="mx-1">&middot;</span>
                      <strong className="text-[#1e3a5f]">KES {book.price}</strong>
                    </>
                  )}
                </p>
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{book.description}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => openEdit(book)}
                  className="p-2 text-gray-500 hover:text-[#1e3a5f] hover:bg-blue-50 rounded-lg transition-colors"
                  aria-label="Edit"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setConfirmDeleteId(book.id)}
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
              <h3 className="text-lg font-bold text-gray-800">Delete book?</h3>
            </div>
            <p className="text-gray-600 text-sm mb-5">
              This permanently removes the book from the database and the public Books view.
              This action cannot be undone.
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
