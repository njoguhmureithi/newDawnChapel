'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  History,
  X,
  Share2,
  Facebook,
  Twitter,
  Linkedin,
  MessageCircle,
  Link2,
  Check,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useApiList, apiFetch } from '@/lib/api-client';
import { useHashSubId } from '@/components/chapel/use-hash-route';
import type { EventItem } from '@/lib/types';

interface EventsViewProps {
  onNavigate: (view: string) => void;
}

/** Read the optional event id from the hash (e.g. `#events/e1` → `e1`). */
function getEventIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.replace(/^#/, '');
  const parts = hash.split('/');
  return parts.length >= 2 ? parts[1] : null;
}

/** Update the hash to include or remove the event id. */
function setEventInHash(id: string | null) {
  if (typeof window === 'undefined') return;
  const baseHash = window.location.hash.replace(/^#/, '').split('/')[0] || 'events';
  const newHash = id ? `${baseHash}/${id}` : baseHash;
  if (window.location.hash !== `#${newHash}`) {
    window.location.assign(`#${newHash}`);
  }
}

export default function EventsView({ onNavigate: _onNavigate }: EventsViewProps) {
  // Public list: the API only ever returns published events.
  const { items: events, loading, error, refresh } = useApiList<EventItem>('/api/events', {
    pageSize: 100,
  });

  const today = new Date();
  const todayMs = today.setHours(0, 0, 0, 0);
  const upcoming = events
    .filter((e) => new Date(e.date).getTime() >= todayMs)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const past = events
    .filter((e) => new Date(e.date).getTime() < todayMs)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const [tab, setTab] = useState<'upcoming' | 'past'>(
    upcoming.length > 0 ? 'upcoming' : 'past',
  );
  // Multi-step modal state — the open event is derived from #events/<id>.
  const hashEventId = useHashSubId('events');
  const activeEvent = hashEventId
    ? (events.find((e) => e.id === hashEventId) ?? null)
    : null;
  const [modalStep, setModalStep] = useState<'details' | 'rsvp' | 'success'>('details');
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState('');
  const [copied, setCopied] = useState(false);


  const visibleEvents = tab === 'upcoming' ? upcoming : past;
  const isPast = tab === 'past';

  const openEvent = (event: EventItem) => {
    setModalStep('details');
    setEventInHash(event.id);
  };

  const openRsvpDirect = (event: EventItem) => {
    setModalStep('rsvp');
    setRsvpGuests(1);
    setRsvpName('');
    setRsvpEmail('');
    setRsvpPhone('');
    setEventInHash(event.id);
  };

  const closeEvent = () => {
    setModalStep('details');
    setCopied(false);
    setEventInHash(null);
  };

  const startRsvp = () => {
    setModalStep('rsvp');
    setRsvpGuests(1);
    setRsvpName('');
    setRsvpEmail('');
    setRsvpPhone('');
  };

  const submitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;
    setRsvpSubmitting(true);
    setRsvpError('');
    try {
      await apiFetch('/api/rsvps', {
        method: 'POST',
        body: JSON.stringify({
          eventId: activeEvent.id,
          name: rsvpName,
          email: rsvpEmail,
          phone: rsvpPhone || undefined,
          guests: rsvpGuests,
        }),
      });
      setModalStep('success');
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : 'Could not save your RSVP.');
    } finally {
      setRsvpSubmitting(false);
    }
  };

  // Share functionality
  const shareUrl =
    typeof window !== 'undefined' && activeEvent
      ? `${window.location.origin}${window.location.pathname}#events/${activeEvent.id}`
      : '';
  const shareText = activeEvent
    ? `${activeEvent.title} — ${format(new Date(activeEvent.date), 'MMMM d, yyyy')}\n\nAn event at New Dawn Chapel.`
    : '';

  const shareLinks = activeEvent
    ? [
        {
          label: 'WhatsApp',
          icon: MessageCircle,
          color: 'bg-[#25D366] hover:bg-[#1da851]',
          href: `https://wa.me/?text=${encodeURIComponent(shareText + '\n' + shareUrl)}`,
        },
        {
          label: 'Facebook',
          icon: Facebook,
          color: 'bg-[#1877F2] hover:bg-[#0f5fcc]',
          href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
        },
        {
          label: 'Twitter',
          icon: Twitter,
          color: 'bg-black hover:bg-gray-800',
          href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
        },
        {
          label: 'LinkedIn',
          icon: Linkedin,
          color: 'bg-[#0A66C2] hover:bg-[#084d94]',
          href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
        },
      ]
    : [];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // ignore
      }
      document.body.removeChild(textarea);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <div className="relative pt-32 pb-16">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/events_section_img.jpg')" }}
        />
        <div className="absolute inset-0 bg-[#1e3a5f]/70" />
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center relative z-10">
          <Calendar className="w-16 h-16 text-[#f9a825] mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-white mb-4">Events</h1>
          <p className="text-white/90 max-w-xl mx-auto">
            Join us for worship services, community gatherings, and special events. We&apos;d
            love to see you there!
          </p>
        </div>
      </div>

      {/* Events Content */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        {/* Tabs */}
        <div className="flex items-center gap-1 bg-white rounded-xl shadow-sm p-1.5 mb-8 max-w-sm mx-auto">
          <button
            onClick={() => setTab('upcoming')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              tab === 'upcoming'
                ? 'bg-[#1e3a5f] text-white shadow-md'
                : 'text-gray-500 hover:text-[#1e3a5f] hover:bg-gray-50'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Upcoming
            {upcoming.length > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === 'upcoming' ? 'bg-white/20' : 'bg-gray-100'}`}>
                {upcoming.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('past')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              tab === 'past'
                ? 'bg-[#1e3a5f] text-white shadow-md'
                : 'text-gray-500 hover:text-[#1e3a5f] hover:bg-gray-50'
            }`}
          >
            <History className="w-4 h-4" />
            Past
            {past.length > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === 'past' ? 'bg-white/20' : 'bg-gray-100'}`}>
                {past.length}
              </span>
            )}
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <Loader2 className="w-8 h-8 text-[#1e3a5f] animate-spin mx-auto mb-3" />
            <p className="text-gray-500">Loading events...</p>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <AlertCircle className="w-16 h-16 text-red-300 mx-auto mb-4" />
            <p className="text-red-600 text-lg mb-4">{error}</p>
            <button
              onClick={() => void refresh()}
              className="px-4 py-2 bg-[#1e3a5f] text-white rounded-lg text-sm font-medium hover:bg-[#2d5a87] transition-colors"
            >
              Try again
            </button>
          </div>
        ) : visibleEvents.length === 0 ? (
          <div className="text-center py-16">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">
              {isPast ? 'No past events to show.' : 'No upcoming events at the moment.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleEvents.map((event, index) => {
              const rsvpCount = event.rsvpTotalGuests ?? 0;
              const spotsLeft = event.capacity ? event.capacity - rsvpCount : null;
              const eventIsPast = new Date(event.date).getTime() < todayMs;

              return (
                <motion.article
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.3) }}
                  onClick={() => openEvent(event)}
                  className={`bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col cursor-pointer ${
                    eventIsPast ? 'opacity-80 hover:opacity-100' : ''
                  }`}
                >
                  {/* Flier banner */}
                  <div className="relative h-44 sm:h-48 bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87] overflow-hidden">
                    {event.flierUrl ? (
                      <img
                        src={event.flierUrl}
                        alt={`${event.title} flier`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Calendar className="w-12 h-12 text-[#f9a825]/40" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    {/* Date badge */}
                    <div className={`absolute top-3 left-3 w-14 h-14 rounded-lg flex flex-col items-center justify-center shadow-lg ${eventIsPast ? 'bg-gray-600' : 'bg-[#1e3a5f]'}`}>
                      <span className="text-xl font-bold text-white leading-none">{format(new Date(event.date), 'd')}</span>
                      <span className={`text-[10px] font-semibold uppercase tracking-wide mt-0.5 ${eventIsPast ? 'text-gray-300' : 'text-[#f9a825]'}`}>
                        {format(new Date(event.date), 'MMM')}
                      </span>
                    </div>
                    {/* Status badge */}
                    {eventIsPast && (
                      <span className="absolute top-3 right-3 text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-medium shadow-md">Completed</span>
                    )}
                    {!eventIsPast && event.capacity > 0 && spotsLeft !== null && (
                      <span className={`absolute top-3 right-3 text-xs px-2 py-1 rounded-full font-medium shadow-md ${spotsLeft > 0 ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                        {spotsLeft > 0 ? `${spotsLeft} spots left` : 'Fully booked'}
                      </span>
                    )}
                  </div>
                  {/* Body */}
                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-[10px] uppercase tracking-wider text-[#d4a574] font-semibold mb-1">
                      {format(new Date(event.date), 'EEEE, MMMM d, yyyy')}
                    </p>
                    <h2 className={`text-lg font-bold mb-2 line-clamp-2 group-hover:text-[#2d5a87] transition-colors ${eventIsPast ? 'text-gray-700' : 'text-[#1e3a5f]'}`}>
                      {event.title}
                    </h2>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-gray-600 text-sm mb-3">
                      {event.time && <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-[#d4a574]" />{event.time}</span>}
                      {event.location && <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#d4a574]" /><span className="truncate">{event.location}</span></span>}
                      {!eventIsPast && event.capacity > 0 && <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-[#d4a574]" />{rsvpCount} attending</span>}
                    </div>
                    {event.description && <p className="text-gray-600 text-sm line-clamp-3 flex-1">{event.description}</p>}
                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1e3a5f] group-hover:text-[#f9a825] transition-colors flex items-center gap-1">
                        View details
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                      {!eventIsPast && (
                        <button
                          onClick={(e) => { e.stopPropagation(); openRsvpDirect(event); }}
                          className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#f9a825] text-[#1e3a5f] rounded-lg font-semibold text-xs hover:bg-[#ffc107] transition-colors"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          RSVP
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Event detail modal */}
      <AnimatePresence>
        {activeEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
            onClick={closeEvent}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button (always visible) */}
              <button
                onClick={closeEvent}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm flex items-center justify-center text-white transition-colors z-20"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              {/* === STEP: DETAILS === */}
              {modalStep === 'details' && (
                <>
                  {/* Full flier image */}
                  <div className="relative bg-[#1e3a5f] overflow-hidden rounded-t-2xl">
                    {activeEvent.flierUrl ? (
                      <img
                        src={activeEvent.flierUrl}
                        alt={`${activeEvent.title} flier`}
                        className="w-full max-h-[55vh] object-contain"
                      />
                    ) : (
                      <div className="h-48 flex items-center justify-center">
                        <Calendar className="w-16 h-16 text-[#f9a825]/40" />
                      </div>
                    )}
                  </div>

                  {/* Details body */}
                  <div className="p-6 sm:p-8">
                    {/* Date badge */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center shadow-md ${new Date(activeEvent.date).getTime() < todayMs ? 'bg-gray-500' : 'bg-[#1e3a5f]'}`}>
                        <span className="text-lg font-bold text-white leading-none">{format(new Date(activeEvent.date), 'd')}</span>
                        <span className={`text-[9px] font-semibold uppercase tracking-wide ${new Date(activeEvent.date).getTime() < todayMs ? 'text-gray-300' : 'text-[#f9a825]'}`}>
                          {format(new Date(activeEvent.date), 'MMM')}
                        </span>
                      </div>
                      <p className="text-xs uppercase tracking-wider text-[#d4a574] font-semibold">
                        {format(new Date(activeEvent.date), 'EEEE, MMMM d, yyyy')}
                      </p>
                    </div>

                    {/* Title */}
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#1e3a5f] mb-4 leading-tight">
                      {activeEvent.title}
                    </h2>

                    {/* Metadata */}
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                      {activeEvent.time && (
                        <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#d4a574]" />{activeEvent.time}</span>
                      )}
                      {activeEvent.location && (
                        <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#d4a574]" />{activeEvent.location}</span>
                      )}
                      {activeEvent.capacity > 0 && (
                        <span className="flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-[#d4a574]" />
                          {(() => {
                            const count = activeEvent.rsvpTotalGuests ?? 0;
                            const left = activeEvent.capacity - count;
                            return new Date(activeEvent.date).getTime() < todayMs
                              ? `${count} attended`
                              : left > 0 ? `${left} spots left` : 'Fully booked';
                          })()}
                        </span>
                      )}
                    </div>

                    {/* Full description */}
                    <p className="text-gray-700 leading-relaxed mb-6">
                      {activeEvent.description}
                    </p>

                    {/* RSVP button (upcoming only) */}
                    {new Date(activeEvent.date).getTime() >= todayMs && (
                      <button
                        onClick={startRsvp}
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-[#f9a825] to-[#ff8f00] text-[#1e3a5f] rounded-xl font-bold hover:shadow-lg transition-all mb-6"
                      >
                        <Calendar className="w-5 h-5" />
                        RSVP for this event
                      </button>
                    )}

                    {/* Share section */}
                    <div className="pt-6 border-t border-gray-100">
                      <div className="flex items-center gap-2 mb-3">
                        <Share2 className="w-4 h-4 text-[#1e3a5f]" />
                        <h3 className="text-sm font-bold text-[#1e3a5f] uppercase tracking-wider">Share this event</h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {shareLinks.map((platform) => {
                          const Icon = platform.icon;
                          return (
                            <a
                              key={platform.label}
                              href={platform.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-2 px-4 py-2.5 ${platform.color} text-white rounded-lg text-sm font-medium transition-colors shadow-sm hover:shadow-md`}
                            >
                              <Icon className="w-4 h-4" />
                              <span className="hidden sm:inline">{platform.label}</span>
                            </a>
                          );
                        })}
                        <button
                          onClick={handleCopyLink}
                          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm ${copied ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                        >
                          {copied ? <><Check className="w-4 h-4" /><span className="hidden sm:inline">Copied!</span></> : <><Link2 className="w-4 h-4" /><span className="hidden sm:inline">Copy link</span></>}
                        </button>
                      </div>
                      <div className="mt-4 p-3 bg-[#faf8f5] rounded-lg border border-gray-200 flex items-center gap-2">
                        <Link2 className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <input readOnly value={shareUrl} onClick={(e) => (e.target as HTMLInputElement).select()} className="flex-1 bg-transparent text-xs text-gray-600 outline-none truncate font-mono" aria-label="Shareable URL" />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* === STEP: RSVP FORM === */}
              {modalStep === 'rsvp' && (
                <div className="p-6 sm:p-8">
                  <button
                    onClick={() => setModalStep('details')}
                    className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#1e3a5f] transition-colors mb-4"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to details
                  </button>

                  {/* Mini flier + title */}
                  {activeEvent.flierUrl && (
                    <div className="relative h-32 rounded-xl overflow-hidden bg-[#1e3a5f] mb-4">
                      <img src={activeEvent.flierUrl} alt={activeEvent.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e3a5f]/90 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <h2 className="text-lg font-bold text-white">{activeEvent.title}</h2>
                        <p className="text-white/70 text-xs">{format(new Date(activeEvent.date), 'MMMM d, yyyy')} · {activeEvent.time}</p>
                      </div>
                    </div>
                  )}
                  {!activeEvent.flierUrl && (
                    <h2 className="text-xl font-bold text-[#1e3a5f] mb-1">RSVP for {activeEvent.title}</h2>
                  )}

                  {rsvpError && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      {rsvpError}
                    </div>
                  )}
                  <form onSubmit={submitRsvp} className="space-y-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Your Name *</label>
                      <input type="text" required value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none" placeholder="John Doe" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                      <input type="email" required value={rsvpEmail} onChange={(e) => setRsvpEmail(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none" placeholder="john@example.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                      <input type="tel" required value={rsvpPhone} onChange={(e) => setRsvpPhone(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none" placeholder="0712345678" />
                      <p className="text-xs text-gray-500 mt-1">Used only to send you event reminders and updates.</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Number of Guests (including you) *</label>
                      <input type="number" required min="1" max="10" value={rsvpGuests} onChange={(e) => setRsvpGuests(Number(e.target.value))} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none" />
                    </div>
                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="w-full py-3 bg-[#1e3a5f] text-white rounded-lg font-semibold hover:bg-[#2d5a87] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {rsvpSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      {rsvpSubmitting ? 'Confirming...' : 'Confirm RSVP'}
                    </button>
                  </form>
                </div>
              )}

              {/* === STEP: SUCCESS === */}
              {modalStep === 'success' && (
                <div className="p-8 text-center">
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ duration: 0.6, type: 'spring', stiffness: 200 }}
                    className="relative w-20 h-20 mx-auto mb-4"
                  >
                    <motion.div aria-hidden className="absolute inset-0 rounded-full bg-green-500/20" animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }} transition={{ duration: 2, repeat: Infinity }} />
                    <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-xl">
                      <CheckCircle className="w-10 h-10 text-white" />
                    </div>
                  </motion.div>
                  <h3 className="text-xl font-bold text-[#1e3a5f] mb-2">RSVP Confirmed!</h3>
                  <p className="text-gray-600 mb-6">
                    Thank you{rsvpName ? `, ${rsvpName}` : ''}. We look forward to seeing you at <strong>{activeEvent.title}</strong>.
                  </p>
                  <button onClick={closeEvent} className="px-6 py-2.5 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors text-sm font-medium">Close</button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
