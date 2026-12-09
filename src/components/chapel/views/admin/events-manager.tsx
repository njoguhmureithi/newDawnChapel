'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import {
  Calendar,
  Plus,
  Pencil,
  Trash2,
  X,
  Clock,
  MapPin,
  Users,
  Save,
  Loader2,
  AlertCircle,
  Download,
  Upload,
} from 'lucide-react';
import { useApiList, apiFetch } from '@/lib/api-client';
import { errorMessage, uploadFile } from '@/components/chapel/lib/admin-api';
import type { EventItem, Rsvp } from '@/lib/types';

interface EventForm {
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  capacity: number;
  flierUrl: string;
  published: boolean;
}

const emptyForm: EventForm = {
  title: '',
  description: '',
  date: new Date().toISOString().slice(0, 10),
  time: '',
  location: '',
  capacity: 100,
  flierUrl: '',
  published: true,
};

interface EventsManagerProps {
  /** When > 0, the dashboard remounts this component (via key) so the create form opens on mount. */
  createSignal?: number;
}

export default function EventsManager({ createSignal = 0 }: EventsManagerProps) {
  const { items: events, loading, error, refresh } = useApiList<EventItem>('/api/events', {
    scope: 'all',
    pageSize: 100,
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState<boolean>(() => createSignal > 0);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  // RSVP lists are fetched per event on demand.
  const [rsvpList, setRsvpList] = useState<Record<string, Rsvp[]>>({});
  const [rsvpLoadingId, setRsvpLoadingId] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFormError(null);
    setCreating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEdit = (event: EventItem) => {
    setForm({
      title: event.title,
      description: event.description,
      date: event.date.slice(0, 10),
      time: event.time ?? '',
      location: event.location ?? '',
      capacity: event.capacity,
      flierUrl: event.flierUrl ?? '',
      published: event.published,
    });
    setEditingId(event.id);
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

  const handleFlierUpload = async (file: File) => {
    setUploading(true);
    setFormError(null);
    try {
      const url = await uploadFile('event-poster', file);
      setForm((f) => ({ ...f, flierUrl: url }));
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
      const payload = { ...form, date: new Date(form.date).toISOString() };
      if (editingId) {
        await apiFetch(`/api/events/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/events', { method: 'POST', body: JSON.stringify(payload) });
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
      await apiFetch(`/api/events/${id}`, { method: 'DELETE' });
      await refresh();
      setConfirmDeleteId(null);
    } catch (err) {
      setListError(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const loadRsvps = async (eventId: string) => {
    setRsvpLoadingId(eventId);
    setRsvpError(null);
    try {
      const data = await apiFetch<{ items: Rsvp[] }>(`/api/events/${eventId}/rsvps`);
      setRsvpList((prev) => ({ ...prev, [eventId]: data.items }));
    } catch (err) {
      setRsvpError(errorMessage(err));
    } finally {
      setRsvpLoadingId(null);
    }
  };

  const sorted = [...events].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Events</h2>
          <p className="text-gray-600 text-sm">
            {events.length} event{events.length === 1 ? '' : 's'} in the database
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Event
        </button>
      </div>

      {listError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {listError}
        </div>
      )}

      {creating && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#1e3a5f]" />
              {editingId ? 'Edit Event' : 'New Event'}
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
                placeholder="Sunday Family Worship Service"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <input
                  type="text"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="10:35 AM - 12:30 PM"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="Main Sanctuary, Muchatha"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity (set 0 for unlimited)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.capacity}
                  onChange={(e) =>
                    setForm({ ...form, capacity: Number(e.target.value) || 0 })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none resize-y"
                placeholder="A short summary of the event..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Flier Image (upload or paste a URL)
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
                      if (file) void handleFlierUpload(file);
                      e.target.value = '';
                    }}
                  />
                </label>
                <input
                  type="url"
                  value={form.flierUrl}
                  onChange={(e) => setForm({ ...form, flierUrl: e.target.value })}
                  className="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Optional &mdash; a banner image shown on the event card and RSVP modal. Leave
                empty to use the default navy placeholder.
              </p>
              {/* Live flier preview */}
              {form.flierUrl && (
                <div className="mt-3 relative h-24 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                  <img
                    src={form.flierUrl}
                    alt="Flier preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <span className="absolute bottom-1 right-2 text-[10px] uppercase tracking-wider text-white/80 bg-black/40 px-1.5 py-0.5 rounded">
                    Preview
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-end pb-1">
              <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-[#1e3a5f] focus:ring-[#1e3a5f]"
                />
                Published (visible on the public site)
              </label>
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
                disabled={saving || uploading}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {editingId ? 'Save Changes' : 'Create Event'}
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
          <p className="text-gray-500 mt-3">Loading events...</p>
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
      ) : sorted.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No events yet. Click &quot;Add Event&quot; to create one.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((event) => {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const isPast = new Date(event.date).getTime() < today.getTime();
            const eventRsvps = rsvpList[event.id];
            const rsvpCountKnown = eventRsvps
              ? eventRsvps.reduce((sum, r) => sum + r.guests, 0)
              : null;

            return (
              <div key={event.id} className="bg-white rounded-xl shadow-sm p-4 flex">
                {/* Flier thumbnail (with date overlay) OR plain date badge */}
                <div
                  className={`relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden mr-4 ${
                    event.flierUrl ? '' : isPast ? 'bg-gray-500' : 'bg-[#1e3a5f]'
                  } flex flex-col items-center justify-center text-white`}
                >
                  {event.flierUrl ? (
                    <>
                      <img
                        src={event.flierUrl}
                        alt={`${event.title} flier`}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                      <div className="absolute bottom-1 left-1 right-1 text-center">
                        <span className="block text-base font-bold leading-none">
                          {format(new Date(event.date), 'd')}
                        </span>
                        <span className="block text-[9px] font-semibold uppercase tracking-wide text-[#f9a825]">
                          {format(new Date(event.date), 'MMM')}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="text-xl font-bold leading-none">
                        {format(new Date(event.date), 'd')}
                      </span>
                      <span className="text-xs mt-1">
                        {format(new Date(event.date), 'MMM')}
                      </span>
                    </>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-800">{event.title}</p>
                    {isPast ? (
                      <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                        Completed
                      </span>
                    ) : (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                        Upcoming
                      </span>
                    )}
                    {!event.published && (
                      <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                        Draft
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-gray-600 mt-1">
                    {event.time && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {event.time}
                      </span>
                    )}
                    {event.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {event.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {rsvpCountKnown !== null
                        ? `${rsvpCountKnown} RSVPed`
                        : `${eventRsvps ? `${eventRsvps.length} RSVPs` : 'RSVPs — load below'}`}
                      {event.capacity > 0 && ` / ${event.capacity}`}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">{event.description}</p>
                  <div className="mt-3">
                    <button
                      onClick={() =>
                        eventRsvps
                          ? setRsvpList((prev) => {
                              const next = { ...prev };
                              delete next[event.id];
                              return next;
                            })
                          : void loadRsvps(event.id)
                      }
                      className="text-xs text-[#1e3a5f] cursor-pointer hover:underline font-semibold inline-flex items-center gap-1.5"
                    >
                      {rsvpLoadingId === event.id ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" /> Loading RSVPs...
                        </>
                      ) : eventRsvps ? (
                        <>Hide {eventRsvps.length} RSVP{eventRsvps.length === 1 ? '' : 's'}</>
                      ) : (
                        <>View RSVPs</>
                      )}
                    </button>
                    {eventRsvps && (
                      <div className="mt-2 overflow-x-auto rounded-lg border border-gray-200">
                        <table className="w-full text-xs">
                          <thead className="bg-[#1e3a5f] text-white">
                            <tr>
                              <th className="px-3 py-2 text-left font-semibold">Name</th>
                              <th className="px-3 py-2 text-left font-semibold">Email</th>
                              <th className="px-3 py-2 text-left font-semibold">Phone</th>
                              <th className="px-3 py-2 text-center font-semibold">Guests</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {eventRsvps.map((r) => (
                              <tr key={r.id} className="hover:bg-gray-50">
                                <td className="px-3 py-2 font-medium text-gray-800">{r.name}</td>
                                <td className="px-3 py-2 text-gray-600">{r.email}</td>
                                <td className="px-3 py-2 text-gray-600">{r.phone || '—'}</td>
                                <td className="px-3 py-2 text-center text-gray-700">{r.guests}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {rsvpError && (
                      <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {rsvpError}
                      </p>
                    )}
                    {eventRsvps && eventRsvps.length > 0 && (
                      <a
                        href={`/api/rsvps/export?eventId=${event.id}`}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#1e3a5f] font-medium"
                      >
                        <Download className="w-3 h-3" /> Export RSVPs (CSV)
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <button
                    onClick={() => openEdit(event)}
                    className="p-2 text-gray-500 hover:text-[#1e3a5f] hover:bg-blue-50 rounded-lg transition-colors"
                    aria-label="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setConfirmDeleteId(event.id)}
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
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
              <h3 className="text-lg font-bold text-gray-800">Delete event?</h3>
            </div>
            <p className="text-gray-600 text-sm mb-5">
              This permanently removes the event and all of its RSVPs from the database. This
              action cannot be undone.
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
