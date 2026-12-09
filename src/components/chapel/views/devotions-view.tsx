'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  X,
  Quote,
  ArrowRight,
  Share2,
  Facebook,
  Twitter,
  Linkedin,
  MessageCircle,
  Link2,
  Check,
  Search,
  Filter,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useApiList } from '@/lib/api-client';
import { useHashSubId } from '@/components/chapel/use-hash-route';
import type { Devotion } from '@/lib/types';

const ITEMS_PER_PAGE = 9;

interface DevotionsViewProps {
  onNavigate: (view: string) => void;
}

/** Read the optional devotion id from the hash (e.g. `#devotions/d1` → `d1`). */
function getDevotionIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.replace(/^#/, '');
  const parts = hash.split('/');
  return parts.length >= 2 ? parts[1] : null;
}

/** Update the hash to include or remove the devotion id, for shareable URLs. */
function setDevotionInHash(id: string | null) {
  if (typeof window === 'undefined') return;
  const baseHash = window.location.hash.replace(/^#/, '').split('/')[0] || 'devotions';
  const newHash = id ? `${baseHash}/${id}` : baseHash;
  if (window.location.hash !== `#${newHash}`) {
    window.location.assign(`#${newHash}`);
  }
}

/** Extract the Bible book name from a scripture reference like "2 Corinthians 5:7" → "2 Corinthians" */
function getScriptureBook(scripture: string): string {
  const match = scripture.match(/^(.+?)\s+\d/);
  return match ? match[1] : scripture;
}

export default function DevotionsView({ onNavigate: _onNavigate }: DevotionsViewProps) {
  // Public list: the API only ever returns published devotions.
  const { items: devotions, loading, error, refresh } = useApiList<Devotion>('/api/devotions', {
    pageSize: 100,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [filterBook, setFilterBook] = useState<string>('all');
  const [filterMonth, setFilterMonth] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Build unique scripture book list for filters
  const scriptureBooks = ['all', ...Array.from(new Set(devotions.map((d) => getScriptureBook(d.scripture))))];

  // Build unique month/year list for date filters
  const monthKeys = ['all', ...Array.from(new Set(devotions.map((d) => format(new Date(d.date), 'MMM yyyy'))))];

  // Apply filters
  const filteredDevotions = devotions.filter((d) => {
    const matchesBook = filterBook === 'all' || getScriptureBook(d.scripture) === filterBook;
    const matchesMonth = filterMonth === 'all' || format(new Date(d.date), 'MMM yyyy') === filterMonth;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.scripture.toLowerCase().includes(q) ||
      d.content.toLowerCase().includes(q);
    return matchesBook && matchesMonth && matchesSearch;
  });
  // The open devotion is derived from the URL hash (#devotions/<id>) so deep
  // links open automatically once the list has loaded — no effect needed.
  const hashDevotionId = useHashSubId('devotions');
  const activeDevotion = hashDevotionId
    ? (devotions.find((d) => d.id === hashDevotionId) ?? null)
    : null;
  const [copied, setCopied] = useState(false);

  const totalPages = Math.max(1, Math.ceil(filteredDevotions.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedDevotions = filteredDevotions.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 320, behavior: 'smooth' });
  };

  const openDevotion = (devotion: Devotion) => {
    setCopied(false);
    setDevotionInHash(devotion.id);
  };

  const closeDevotion = () => {
    setCopied(false);
    setDevotionInHash(null);
  };

  // Build the shareable URL for the active devotion.
  const shareUrl =
    typeof window !== 'undefined' && activeDevotion
      ? `${window.location.origin}${window.location.pathname}#devotions/${activeDevotion.id}`
      : '';
  const shareText = activeDevotion
    ? `${activeDevotion.title} — ${activeDevotion.scripture}\n\nA daily devotion from New Dawn Chapel.`
    : '';

  const shareLinks = activeDevotion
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
      // Fallback for older browsers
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
          style={{ backgroundImage: "url('/images/devotion_section_img.jpg')" }}
        />
        <div className="absolute inset-0 bg-[#1e3a5f]/70" />
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center relative z-10">
          <BookOpen className="w-16 h-16 text-[#f9a825] mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-white mb-4">Daily Devotions</h1>
          <p className="text-white/90 max-w-xl mx-auto">
            Nourish your spirit with our daily devotional readings. Find inspiration,
            guidance, and peace through God&apos;s word.
          </p>
        </div>
      </div>

      {/* Devotions List */}
      <div className="max-w-[1200px] mx-auto px-2 sm:px-4 py-12">
        {/* Filters */}
        <div className="mb-8 space-y-4">
          {/* Search bar */}
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              placeholder="Search devotions by title, scripture, or content..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none shadow-sm"
            />
          </div>
          {/* Scripture book filter chips */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-gray-400 font-medium flex items-center gap-1 mr-1">
              <BookOpen className="w-3 h-3" />
              Scripture:
            </span>
            {scriptureBooks.map((book) => (
              <button
                key={book}
                onClick={() => { setFilterBook(book); setCurrentPage(1); }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  filterBook === book
                    ? 'bg-[#1e3a5f] text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {book === 'all' ? 'All' : book}
              </button>
            ))}
          </div>
          {/* Date filter chips */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-gray-400 font-medium flex items-center gap-1 mr-1">
              <Filter className="w-3 h-3" />
              Date:
            </span>
            {monthKeys.map((month) => (
              <button
                key={month}
                onClick={() => { setFilterMonth(month); setCurrentPage(1); }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  filterMonth === month
                    ? 'bg-[#1e3a5f] text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {month === 'all' ? 'All' : month}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <Loader2 className="w-8 h-8 text-[#1e3a5f] animate-spin mx-auto mb-3" />
            <p className="text-gray-500">Loading devotions...</p>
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
        ) : filteredDevotions.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">
              {devotions.length === 0
                ? 'No devotions available yet. Please check back soon.'
                : 'No devotions match your search.'}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {paginatedDevotions.map((devotion, index) => (
                <motion.article
                  key={devotion.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.3) }}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group flex cursor-pointer"
                  onClick={() => openDevotion(devotion)}
                >
                  {/* Left accent — date badge */}
                  <div className="w-16 sm:w-20 flex-shrink-0 bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87] flex flex-col items-center justify-center text-white p-2">
                    <span className="text-xl sm:text-2xl font-bold leading-none">
                      {format(new Date(devotion.date), 'd')}
                    </span>
                    <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide mt-1 text-[#f9a825]">
                      {format(new Date(devotion.date), 'MMM')}
                    </span>
                    <span className="text-[8px] text-white/50 mt-0.5">
                      {format(new Date(devotion.date), 'yyyy')}
                    </span>
                  </div>
                  {/* Body — wide for long excerpt text */}
                  <div className="flex-1 min-w-0 p-3 sm:p-4 flex flex-col">
                    <h2 className="text-sm sm:text-base font-bold text-[#1e3a5f] mb-1 group-hover:text-[#2d5a87] transition-colors line-clamp-2 leading-snug">
                      {devotion.title}
                    </h2>
                    <p className="text-[#f9a825] font-medium text-xs mb-2 flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      {devotion.scripture}
                    </p>
                    <p className="text-gray-600 text-xs sm:text-[13px] line-clamp-8 flex-1 leading-relaxed">
                      {devotion.content}
                    </p>
                    {/* Read & share button */}
                    <button
                      onClick={(e) => { e.stopPropagation(); openDevotion(devotion); }}
                      className="mt-3 self-start inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#1e3a5f] to-[#2d5a87] text-white rounded-lg text-xs font-bold hover:from-[#f9a825] hover:to-[#ff8f00] hover:text-[#1e3a5f] transition-all duration-300 shadow-sm hover:shadow-md group/btn"
                    >
                      <span>Read &amp; Share</span>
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
                  {Math.min(startIndex + ITEMS_PER_PAGE, filteredDevotions.length)} of{' '}
                  {filteredDevotions.length} devotion{filteredDevotions.length === 1 ? '' : 's'}
                </p>
              </>
            )}
          </>
        )}
      </div>

      {/* Devotion detail modal */}
      <AnimatePresence>
        {activeDevotion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={closeDevotion}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header banner */}
              <div className="relative bg-gradient-to-br from-[#1e3a5f] via-[#2d5a87] to-[#1e3a5f] p-6 sm:p-8 overflow-hidden">
                <Quote className="absolute top-4 right-4 w-16 h-16 text-[#f9a825]/15 pointer-events-none" />
                <div
                  className="absolute inset-0 opacity-10 pointer-events-none"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
                    backgroundSize: '24px 24px',
                  }}
                />
                <button
                  onClick={closeDevotion}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center text-white transition-colors z-10"
                  aria-label="Close devotion"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="relative">
                  <div className="flex items-center gap-2 text-[#f9a825] text-xs font-semibold uppercase tracking-wider mb-3">
                    <Calendar className="w-3.5 h-3.5" />
                    {format(new Date(activeDevotion.date), 'EEEE, MMMM d, yyyy')}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 leading-tight pr-8">
                    {activeDevotion.title}
                  </h2>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#f9a825]/20 rounded-full">
                    <BookOpen className="w-3.5 h-3.5 text-[#f9a825]" />
                    <span className="text-sm font-semibold text-[#f9a825]">
                      {activeDevotion.scripture}
                    </span>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 sm:p-8">
                <p className="text-gray-700 leading-relaxed text-base sm:text-lg whitespace-pre-line">
                  {activeDevotion.content}
                </p>

                {/* Share section */}
                <div className="mt-8 pt-6 border-t border-gray-100">
                  <div className="flex items-center gap-2 mb-3">
                    <Share2 className="w-4 h-4 text-[#1e3a5f]" />
                    <h3 className="text-sm font-bold text-[#1e3a5f] uppercase tracking-wider">
                      Share this devotion
                    </h3>
                  </div>
                  <p className="text-xs text-gray-500 mb-4">
                    Send this devotion to a friend or post it on your social media.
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
                    <BookOpen className="w-4 h-4 text-[#d4a574]" />
                    <span>New Dawn Chapel &middot; Daily Devotion</span>
                  </div>
                  <button
                    onClick={closeDevotion}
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
