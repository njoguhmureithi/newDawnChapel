'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Calendar,
  BookMarked,
  Newspaper,
  File,
  Download,
  Share2,
  Facebook,
  Twitter,
  Linkedin,
  MessageCircle,
  Link2,
  Check,
  X,
  User,
  BookText as PagesIcon,
  HardDrive,
  ArrowRight,
  Quote,
  Search,
  Filter,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useApiList } from '@/lib/api-client';
import { useHashSubId } from '@/components/chapel/use-hash-route';
import type { Publication } from '@/lib/types';

const typeIcons: Record<string, typeof FileText> = {
  newsletter: Newspaper,
  article: BookMarked,
  magazine: BookMarked,
  pdf: File,
};

const typeLabels: Record<string, string> = {
  newsletter: 'Newsletter',
  article: 'Article',
  magazine: 'Magazine',
  pdf: 'Document',
};

const formatIcons: Record<string, string> = {
  pdf: 'PDF',
  ppt: 'PPT',
  docx: 'DOCX',
  epub: 'EPUB',
};

/** Read the optional publication id from the hash (e.g. `#publications/p1` → `p1`). */
function getPublicationIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.replace(/^#/, '');
  const parts = hash.split('/');
  return parts.length >= 2 ? parts[1] : null;
}

/** Update the hash to include or remove the publication id, for shareable URLs. */
function setPublicationInHash(id: string | null) {
  if (typeof window === 'undefined') return;
  const baseHash = window.location.hash.replace(/^#/, '').split('/')[0] || 'publications';
  const newHash = id ? `${baseHash}/${id}` : baseHash;
  if (window.location.hash !== `#${newHash}`) {
    window.location.assign(`#${newHash}`);
  }
}

export default function PublicationsView() {
  // Public list: the API only ever returns published publications.
  const { items: publications, loading, error, refresh } = useApiList<Publication>(
    '/api/publications',
    { pageSize: 100 },
  );
  // The open publication is derived from the URL hash (#publications/<id>).
  const hashPublicationId = useHashSubId('publications');
  const activePublication = hashPublicationId
    ? (publications.find((p) => p.id === hashPublicationId) ?? null)
    : null;
  const [copied, setCopied] = useState(false);
  const [filterMonth, setFilterMonth] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Build unique month/year list for filters
  const monthKeys = ['all', ...Array.from(new Set(publications.map((p) => format(new Date(p.publishDate), 'MMM yyyy'))))];

  // Apply filters
  const filteredPublications = publications.filter((p) => {
    const pubMonth = format(new Date(p.publishDate), 'MMM yyyy');
    const matchesMonth = filterMonth === 'all' || pubMonth === filterMonth;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.author.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q);
    return matchesMonth && matchesSearch;
  });

  const openPublication = (pub: Publication) => {
    setCopied(false);
    setPublicationInHash(pub.id);
  };

  const closePublication = () => {
    setCopied(false);
    setPublicationInHash(null);
  };

  // Share URL
  const shareUrl =
    typeof window !== 'undefined' && activePublication
      ? `${window.location.origin}${window.location.pathname}#publications/${activePublication.id}`
      : '';
  const shareText = activePublication
    ? `${activePublication.title} — ${activePublication.author}\n\nA publication from New Dawn Chapel.`
    : '';

  const shareLinks = activePublication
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

  const handleDownload = (pub: Publication) => {
    // If a real file URL exists, open it in a new tab
    if (pub.fileUrl) {
      window.open(pub.fileUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    // Preview: generate a text blob with the publication's details
    const content = `${pub.title}\n${'='.repeat(pub.title.length)}\n\n` +
      `Author: ${pub.author}\n` +
      `Published: ${format(new Date(pub.publishDate), 'MMMM d, yyyy')}\n` +
      `Pages: ${pub.pages}\n` +
      `Format: ${pub.fileFormat.toUpperCase()}\n` +
      `Type: ${typeLabels[pub.type]}\n\n` +
      `Description:\n${pub.description}\n\n` +
      `Excerpt:\n"${pub.excerpt}"\n\n` +
      `${'─'.repeat(50)}\n` +
      `Downloaded from New Dawn Chapel\n` +
      `https://preview-chat-c40505e1-7265-446e-8034-4652ddc31463.space-z.ai/#publications/${pub.id}\n`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pub.title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50)}.${pub.fileFormat === 'pdf' ? 'txt' : pub.fileFormat === 'docx' ? 'txt' : 'txt'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <div className="relative pt-32 pb-16">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/publications.jpg')" }}
        />
        <div className="absolute inset-0 bg-[#1e3a5f]/70" />
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center relative z-10">
          <FileText className="w-16 h-16 text-[#f9a825] mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-white mb-4">Publications</h1>
          <p className="text-white/90 max-w-xl mx-auto">
            Browse our collection of newsletters, articles, magazines, and documents. Stay
            informed and inspired.
          </p>
        </div>
      </div>

      {/* Publications List */}
      <div className="max-w-[1200px] mx-auto px-2 sm:px-4 py-12">
        {/* Filters */}
        <div className="mb-8 space-y-4">
          {/* Search bar */}
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search publications by title, author, or content..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none shadow-sm"
            />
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
                onClick={() => setFilterMonth(month)}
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
            <p className="text-gray-500">Loading publications...</p>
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
        ) : filteredPublications.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">
              {publications.length === 0
                ? 'No publications available yet. Please check back soon.'
                : 'No publications match your search.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredPublications.map((publication, index) => {
              const Icon = typeIcons[publication.type] ?? FileText;
              return (
                <motion.article
                  key={publication.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.3) }}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group flex cursor-pointer"
                  onClick={() => openPublication(publication)}
                >
                  {/* Thumbnail — portrait, compact */}
                  <div className="relative w-24 sm:w-32 flex-shrink-0 overflow-hidden bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87]">
                    {publication.coverUrl ? (
                      <img
                        src={publication.coverUrl}
                        alt={publication.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Icon className="w-10 h-10 text-[#f9a825]/50" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    {/* Format badge */}
                    <span className="absolute top-2 right-2 text-[8px] uppercase font-bold text-white bg-[#1e3a5f]/90 backdrop-blur-sm px-1.5 py-0.5 rounded">
                      {formatIcons[publication.fileFormat] ?? 'PDF'}
                    </span>
                    {/* Type badge */}
                    <span className="absolute bottom-2 left-2 text-[8px] uppercase font-semibold text-[#1e3a5f] bg-[#f9a825]/90 px-1.5 py-0.5 rounded">
                      {typeLabels[publication.type] ?? 'Doc'}
                    </span>
                  </div>
                  {/* Body — wide for long text */}
                  <div className="flex-1 min-w-0 p-3 sm:p-4 flex flex-col">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="flex items-center gap-1 text-gray-400 text-[10px]">
                        <Calendar className="w-2.5 h-2.5" />
                        {format(new Date(publication.publishDate), 'MMM d, yyyy')}
                      </span>
                      <span className="text-[10px] text-gray-400">·</span>
                      <span className="text-[10px] text-gray-400">{publication.fileSize}</span>
                    </div>
                    <h2 className="text-sm sm:text-base font-bold text-[#1e3a5f] mb-1 group-hover:text-[#2d5a87] transition-colors line-clamp-2 leading-snug">
                      {publication.title}
                    </h2>
                    <p className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                      <User className="w-3 h-3 text-[#d4a574]" />
                      <span className="truncate">{publication.author}</span>
                    </p>
                    <p className="text-gray-600 text-xs sm:text-[13px] line-clamp-8 flex-1 leading-relaxed">
                      {publication.description}
                    </p>
                    {/* Pronounced View & Download button */}
                    <button
                      onClick={(e) => { e.stopPropagation(); openPublication(publication); }}
                      className="mt-3 self-start inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#1e3a5f] to-[#2d5a87] text-white rounded-lg text-xs font-bold hover:from-[#f9a825] hover:to-[#ff8f00] hover:text-[#1e3a5f] transition-all duration-300 shadow-sm hover:shadow-md group/btn"
                    >
                      <span>View &amp; Download</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Publication detail modal */}
      <AnimatePresence>
        {activePublication && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={closePublication}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Sticky header with cover banner */}
              <div className="relative flex-shrink-0">
                {/* Cover banner */}
                <div className="relative h-40 sm:h-48 bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87] overflow-hidden">
                  {activePublication.coverUrl ? (
                    <img
                      src={activePublication.coverUrl}
                      alt={activePublication.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <FileText className="w-16 h-16 text-[#f9a825]/40" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1e3a5f]/95 via-[#1e3a5f]/50 to-transparent" />
                  {/* Format badge */}
                  <div className="absolute top-4 left-4 px-3 py-1 bg-[#f9a825] text-[#1e3a5f] rounded-full text-xs font-bold shadow-lg">
                    {formatIcons[activePublication.fileFormat] ?? 'PDF'}
                  </div>
                  {/* Type badge */}
                  <div className="absolute top-4 left-16 px-3 py-1 bg-white/20 backdrop-blur-sm text-white rounded-full text-xs font-medium">
                    {typeLabels[activePublication.type] ?? 'Document'}
                  </div>
                  {/* Close button */}
                  <button
                    onClick={closePublication}
                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm flex items-center justify-center text-white transition-colors z-10"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  {/* Title overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <h2 className="text-lg sm:text-2xl font-bold text-white leading-tight pr-10">
                      {activePublication.title}
                    </h2>
                    <p className="text-white/70 text-xs mt-1 flex items-center gap-1.5">
                      <User className="w-3 h-3 text-[#f9a825]" />
                      by {activePublication.author}
                    </p>
                  </div>
                </div>
              </div>

              {/* Scrollable content area */}
              <div className="overflow-y-auto flex-1 px-6 sm:px-8 py-6">
                {/* Description */}
                <div className="mb-6">
                  <h3 className="text-xs font-bold text-[#d4a574] uppercase tracking-wider mb-2">Description</h3>
                  <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                    {activePublication.description}
                  </p>
                </div>

                {/* Excerpt — reading-friendly block */}
                <div className="mb-6 p-4 sm:p-5 bg-[#faf8f5] border-l-4 border-[#f9a825] rounded-r-lg">
                  <h3 className="text-xs font-bold text-[#1e3a5f] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Quote className="w-3.5 h-3.5 text-[#f9a825]" />
                    Excerpt
                  </h3>
                  <p className="text-gray-700 italic leading-relaxed text-sm sm:text-[15px] whitespace-pre-line">
                    &ldquo;{activePublication.excerpt}&rdquo;
                  </p>
                </div>

                {/* Metadata grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="w-4 h-4 text-[#d4a574] flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-400 uppercase">Published</p>
                      <p className="text-sm font-medium text-gray-700 truncate">
                        {format(new Date(activePublication.publishDate), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <PagesIcon className="w-4 h-4 text-[#d4a574] flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-400 uppercase">Pages</p>
                      <p className="text-sm font-medium text-gray-700">{activePublication.pages}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <FileText className="w-4 h-4 text-[#d4a574] flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-400 uppercase">Format</p>
                      <p className="text-sm font-medium text-gray-700 uppercase">
                        {activePublication.fileFormat}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <HardDrive className="w-4 h-4 text-[#d4a574] flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-400 uppercase">Size</p>
                      <p className="text-sm font-medium text-gray-700">{activePublication.fileSize}</p>
                    </div>
                  </div>
                </div>

                {/* Download button */}
                <button
                  onClick={() => handleDownload(activePublication)}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#1e3a5f] to-[#2d5a87] text-white rounded-lg font-semibold hover:shadow-lg transition-all mb-6"
                >
                  <Download className="w-5 h-5" />
                  Download {activePublication.fileFormat.toUpperCase()} ({activePublication.fileSize})
                </button>

                {/* Share section */}
                <div className="pt-6 border-t border-gray-100">
                  <div className="flex items-center gap-2 mb-3">
                    <Share2 className="w-4 h-4 text-[#1e3a5f]" />
                    <h3 className="text-sm font-bold text-[#1e3a5f] uppercase tracking-wider">
                      Share this publication
                    </h3>
                  </div>
                  <p className="text-xs text-gray-500 mb-4">
                    Send this publication to a friend or post it on your social media.
                  </p>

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

                  {/* Shareable URL */}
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
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
