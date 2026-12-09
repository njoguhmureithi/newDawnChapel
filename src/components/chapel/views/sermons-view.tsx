'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video,
  Calendar,
  User,
  Clock,
  ChevronLeft,
  ChevronRight,
  X,
  Share2,
  Facebook,
  Twitter,
  Linkedin,
  MessageCircle,
  Link2,
  Check,
  ArrowRight,
  Play,
  Search,
  Filter,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useApiList } from '@/lib/api-client';
import { useHashSubId } from '@/components/chapel/use-hash-route';
import type { Sermon } from '@/lib/types';

const ITEMS_PER_PAGE = 8;

/** Read the optional sermon id from the hash (e.g. `#sermons/s1` → `s1`). */
function getSermonIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.replace(/^#/, '');
  const parts = hash.split('/');
  return parts.length >= 2 ? parts[1] : null;
}

/** Update the hash to include or remove the sermon id, for shareable URLs. */
function setSermonInHash(id: string | null) {
  if (typeof window === 'undefined') return;
  const baseHash = window.location.hash.replace(/^#/, '').split('/')[0] || 'sermons';
  const newHash = id ? `${baseHash}/${id}` : baseHash;
  if (window.location.hash !== `#${newHash}`) {
    window.location.assign(`#${newHash}`);
  }
}

export default function SermonsView() {
  // Public list: the API only ever returns published sermons.
  const { items: sermons, loading, error, refresh } = useApiList<Sermon>('/api/sermons', {
    pageSize: 100,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [filterSpeaker, setFilterSpeaker] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const speakers = ['all', ...Array.from(new Set(sermons.map((s) => s.speaker)))];
  const filteredSermons = sermons.filter((s) => {
    const matchesSpeaker = filterSpeaker === 'all' || s.speaker === filterSpeaker;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q) || s.speaker.toLowerCase().includes(q);
    return matchesSpeaker && matchesSearch;
  });
  // The open sermon is derived from the URL hash (#sermons/<id>).
  const hashSermonId = useHashSubId('sermons');
  const activeSermon = hashSermonId
    ? (sermons.find((s) => s.id === hashSermonId) ?? null)
    : null;
  const [copied, setCopied] = useState(false);

  const totalPages = Math.max(1, Math.ceil(filteredSermons.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedSermons = filteredSermons.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 320, behavior: 'smooth' });
  };

  const openSermon = (sermon: Sermon) => {
    setCopied(false);
    setSermonInHash(sermon.id);
  };

  const closeSermon = () => {
    setCopied(false);
    setSermonInHash(null);
  };

  // Build the shareable URL for the active sermon.
  const shareUrl =
    typeof window !== 'undefined' && activeSermon
      ? `${window.location.origin}${window.location.pathname}#sermons/${activeSermon.id}`
      : '';
  const shareText = activeSermon
    ? `${activeSermon.title} — ${activeSermon.speaker}\n\nA sermon from New Dawn Chapel.`
    : '';

  const shareLinks = activeSermon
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
          style={{ backgroundImage: "url('/images/sermon_section_img.jpg')" }}
        />
        <div className="absolute inset-0 bg-[#1e3a5f]/70" />
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center relative z-10">
          <Video className="w-16 h-16 text-[#f9a825] mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-white mb-4">Sermons</h1>
          <p className="text-white/90 max-w-xl mx-auto">
            Watch and listen to inspiring messages from our pastors. Be encouraged,
            challenged, and transformed by God&apos;s word.
          </p>
        </div>
      </div>

      {/* Sermons List */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        {/* Filters */}
        <div className="mb-8 space-y-4">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              placeholder="Search sermons by title, speaker, or content..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none shadow-sm"
            />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-gray-400 font-medium flex items-center gap-1 mr-1">
              <Filter className="w-3 h-3" />
              Speaker:
            </span>
            {speakers.map((sp) => (
              <button
                key={sp}
                onClick={() => { setFilterSpeaker(sp); setCurrentPage(1); }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  filterSpeaker === sp
                    ? 'bg-[#1e3a5f] text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {sp === 'all' ? 'All' : sp.replace('Pastor ', '')}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <Loader2 className="w-8 h-8 text-[#1e3a5f] animate-spin mx-auto mb-3" />
            <p className="text-gray-500">Loading sermons...</p>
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
        ) : filteredSermons.length === 0 ? (
          <div className="text-center py-16">
            <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">
              {sermons.length === 0 ? 'No sermons available yet. Please check back soon.' : 'No sermons match your search.'}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {paginatedSermons.map((sermon, index) => (
                <motion.article
                  key={sermon.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.3) }}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col cursor-pointer"
                  onClick={() => openSermon(sermon)}
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-[#1e3a5f] overflow-hidden">
                    {sermon.thumbnailUrl ? (
                      <img
                        src={sermon.thumbnailUrl}
                        alt={sermon.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Video className="w-10 h-10 text-[#f9a825]/50" />
                      </div>
                    )}
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
                    {/* Play button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 group-hover:bg-white transition-all duration-300 shadow-lg">
                        <Play className="w-5 h-5 text-[#1e3a5f]" fill="currentColor" />
                      </div>
                    </div>
                    {/* Duration badge */}
                    {sermon.duration && (
                      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 text-white text-[10px] font-medium rounded backdrop-blur-sm">
                        {sermon.duration}
                      </span>
                    )}
                  </div>
                  {/* Body */}
                  <div className="p-3 sm:p-4 flex flex-col flex-1">
                    <span className="flex items-center gap-1 text-gray-400 text-[10px] mb-1">
                      <Calendar className="w-2.5 h-2.5" />
                      {format(new Date(sermon.date), 'MMM d, yyyy')}
                    </span>
                    <h2 className="text-sm sm:text-base font-bold text-[#1e3a5f] mb-1 group-hover:text-[#2d5a87] transition-colors line-clamp-2 leading-snug">
                      {sermon.title}
                    </h2>
                    <p className="text-gray-500 text-xs mb-2 flex items-center gap-1">
                      <User className="w-3 h-3 text-[#d4a574]" />
                      <span className="truncate">{sermon.speaker}</span>
                    </p>
                    <p className="text-gray-500 text-xs line-clamp-2 flex-1">
                      {sermon.description}
                    </p>
                    {/* Pronounced Watch & Share button */}
                    <button
                      onClick={(e) => { e.stopPropagation(); openSermon(sermon); }}
                      className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-[#1e3a5f] to-[#2d5a87] text-white rounded-lg text-xs font-bold hover:from-[#f9a825] hover:to-[#ff8f00] hover:text-[#1e3a5f] transition-all duration-300 shadow-sm hover:shadow-md group/btn"
                    >
                      <Play className="w-3.5 h-3.5" fill="currentColor" />
                      <span>Watch &amp; Share</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>

            {totalPages > 1 && (
              <>
                <div className="flex items-center justify-center gap-2 mt-12">
                  <button
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage === 1}
                    className="p-2 rounded-lg bg-white shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft className="w-5 h-5 text-[#1e3a5f]" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`w-10 h-10 rounded-lg font-medium transition-all ${
                        safePage === page
                          ? 'bg-[#1e3a5f] text-white shadow-lg'
                          : 'bg-white text-[#1e3a5f] shadow-md hover:shadow-lg'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage === totalPages}
                    className="p-2 rounded-lg bg-white shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronRight className="w-5 h-5 text-[#1e3a5f]" />
                  </button>
                </div>
                <p className="text-center text-gray-500 mt-4 text-sm">
                  Showing {startIndex + 1}-
                  {Math.min(startIndex + ITEMS_PER_PAGE, sermons.length)} of{' '}
                  {filteredSermons.length} sermon{filteredSermons.length === 1 ? '' : 's'}
                </p>
              </>
            )}
          </>
        )}
      </div>

      {/* Sermon detail modal */}
      <AnimatePresence>
        {activeSermon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
            onClick={closeSermon}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* YouTube player */}
              <div className="relative aspect-video bg-black overflow-hidden rounded-t-2xl">
                <iframe
                  src={`https://www.youtube.com/embed/${activeSermon.youtubeId}?autoplay=0&rel=0`}
                  title={activeSermon.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                <button
                  onClick={closeSermon}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-colors z-10"
                  aria-label="Close sermon"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 sm:p-8">
                {/* Metadata */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                  <span className="flex items-center gap-1.5">
                    <User className="w-4 h-4 text-[#d4a574]" />
                    <span className="font-medium text-gray-800">{activeSermon.speaker}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#d4a574]" />
                    {format(new Date(activeSermon.date), 'EEEE, MMMM d, yyyy')}
                  </span>
                  {activeSermon.duration && (
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#d4a574]" />
                      {activeSermon.duration}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1e3a5f] mb-4 leading-tight">
                  {activeSermon.title}
                </h2>

                {/* Description */}
                <p className="text-gray-700 leading-relaxed text-base">
                  {activeSermon.description}
                </p>

                {/* Share section */}
                <div className="mt-8 pt-6 border-t border-gray-100">
                  <div className="flex items-center gap-2 mb-3">
                    <Share2 className="w-4 h-4 text-[#1e3a5f]" />
                    <h3 className="text-sm font-bold text-[#1e3a5f] uppercase tracking-wider">
                      Share this sermon
                    </h3>
                  </div>
                  <p className="text-xs text-gray-500 mb-4">
                    Send this sermon to a friend or post it on your social media.
                  </p>

                  {/* Social share buttons */}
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

                    {/* Copy link button */}
                    <button
                      onClick={handleCopyLink}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm ${
                        copied
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span className="hidden sm:inline">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="w-4 h-4" />
                          <span className="hidden sm:inline">Copy link</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Show the shareable URL */}
                  <div className="mt-4 p-3 bg-[#faf8f5] rounded-lg border border-gray-200 flex items-center gap-2">
                    <Link2 className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <input
                      readOnly
                      value={shareUrl}
                      onClick={(e) => (e.target as HTMLInputElement).select()}
                      className="flex-1 bg-transparent text-xs text-gray-600 outline-none truncate font-mono"
                      aria-label="Shareable URL"
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Video className="w-4 h-4 text-[#d4a574]" />
                    <span>New Dawn Chapel &middot; Sermon</span>
                  </div>
                  <button
                    onClick={closeSermon}
                    className="px-5 py-2 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors text-sm font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
