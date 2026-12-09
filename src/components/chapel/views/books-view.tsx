'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Calendar,
  User,
  BookText as PagesIcon,
  Tag,
  Hash,
  ShoppingCart,
  Clock,
  X,
  BookMarked,
  Phone,
  Mail,
  Loader2,
  CheckCircle,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { useApiList, apiFetch } from '@/lib/api-client';
import type { Book } from '@/lib/types';

type PurchaseStep = 'idle' | 'form' | 'processing' | 'success' | 'pending' | 'failed';

type Tab = 'all' | 'published' | 'forthcoming';

export default function BooksView() {
  // Public list: the API only ever returns published books (both statuses show publicly).
  const { items: books, loading, error, refresh } = useApiList<Book>('/api/books', {
    pageSize: 100,
  });
  const [tab, setTab] = useState<Tab>('all');
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [purchaseStep, setPurchaseStep] = useState<PurchaseStep>('idle');
  const [purchaseData, setPurchaseData] = useState({ name: '', email: '', phone: '' });
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'cash'>('mpesa');
  const [purchaseError, setPurchaseError] = useState('');
  const [purchaseId, setPurchaseId] = useState<string | null>(null);

  const closeBook = () => {
    setActiveBook(null);
    setPurchaseStep('idle');
    setPurchaseData({ name: '', email: '', phone: '' });
    setPaymentMethod('mpesa');
    setPurchaseError('');
    setPurchaseId(null);
  };

  const startPurchase = () => {
    setPurchaseStep('form');
  };

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBook) return;
    setPurchaseError('');
    setPurchaseId(null);
    setPurchaseStep('processing');

    try {
      const res = await apiFetch<{
        ok: boolean;
        purchaseId: string;
        status: string;
        customerMessage?: string;
        message?: string;
      }>('/api/book-purchases', {
        method: 'POST',
        body: JSON.stringify({
          bookId: activeBook.id,
          buyerName: purchaseData.name || 'Anonymous',
          email: purchaseData.email,
          phone: purchaseData.phone || undefined,
          paymentMethod,
        }),
      });

      setPurchaseId(res.purchaseId);

      if (paymentMethod === 'cash') {
        setPurchaseStep('success');
        return;
      }

      // M-Pesa: poll the purchase status while the buyer confirms on their phone.
      const maxAttempts = 30; // ~2.5 minutes
      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        await new Promise((r) => setTimeout(r, 5000));
        const statusRes = await apiFetch<{ status: string }>(
          `/api/book-purchases/${res.purchaseId}`,
        );
        if (statusRes.status === 'completed') {
          setPurchaseStep('success');
          return;
        }
        if (statusRes.status === 'failed') {
          setPurchaseStep('failed');
          return;
        }
      }
      // Still pending after the polling window — the callback may land later.
      setPurchaseStep('pending');
    } catch (err) {
      setPurchaseError(err instanceof Error ? err.message : 'Something went wrong');
      setPurchaseStep('form');
    }
  };

  const visibleBooks =
    tab === 'all' ? books : books.filter((b) => b.status === tab);

  const publishedCount = books.filter((b) => b.status === 'published').length;
  const forthcomingCount = books.filter((b) => b.status === 'forthcoming').length;

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header with background image */}
      <div className="relative pt-32 pb-20 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/publications.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a5f]/90 via-[#1e3a5f]/80 to-[#2d5a87]/85" />
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, #f9a825 0%, transparent 40%), radial-gradient(circle at 80% 70%, #f9a825 0%, transparent 40%)',
          }}
        />
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <BookMarked className="w-16 h-16 text-[#f9a825] mx-auto mb-4" />
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Books</h1>
            <p className="text-white/90 max-w-2xl mx-auto">
              Resources from our pastors and leaders. Browse our published titles and
              forthcoming works awaiting release.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div className="flex items-center gap-1 bg-white rounded-xl shadow-lg p-1.5 max-w-md mx-auto">
          {[
            { key: 'all' as Tab, label: 'All', count: books.length },
            { key: 'published' as Tab, label: 'Published', count: publishedCount },
            { key: 'forthcoming' as Tab, label: 'Forthcoming', count: forthcomingCount },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                tab === t.key
                  ? 'bg-[#1e3a5f] text-white shadow-md'
                  : 'text-gray-500 hover:text-[#1e3a5f] hover:bg-gray-50'
              }`}
            >
              {t.key === 'forthcoming' && <Clock className="w-4 h-4" />}
              {t.key === 'published' && <BookOpen className="w-4 h-4" />}
              {t.label}
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  tab === t.key ? 'bg-white/20' : 'bg-gray-100'
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Books grid — vertical cards with a shorter cover */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        {loading ? (
          <div className="text-center py-16">
            <Loader2 className="w-8 h-8 text-[#1e3a5f] animate-spin mx-auto mb-3" />
            <p className="text-gray-500">Loading books...</p>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <ShieldCheck className="w-16 h-16 text-red-300 mx-auto mb-4" />
            <p className="text-red-600 text-lg mb-4">{error}</p>
            <button
              onClick={() => void refresh()}
              className="px-4 py-2 bg-[#1e3a5f] text-white rounded-lg text-sm font-medium hover:bg-[#2d5a87] transition-colors"
            >
              Try again
            </button>
          </div>
        ) : visibleBooks.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No books in this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {visibleBooks.map((book, index) => (
              <motion.article
                key={book.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: Math.min(index * 0.08, 0.4) }}
                className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col"
              >
                {/* Cover — shorter aspect ratio to reduce card height */}
                <button
                  onClick={() => setActiveBook(book)}
                  className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87] block"
                  aria-label={`View details for ${book.title}`}
                >
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <BookOpen className="w-12 h-12 text-[#f9a825]/40" />
                    </div>
                  )}
                  {/* Status badge */}
                  <div
                    className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold shadow-md ${
                      book.status === 'published'
                        ? 'bg-green-500 text-white'
                        : 'bg-[#f9a825] text-[#1e3a5f]'
                    }`}
                  >
                    {book.status === 'published' ? 'Published' : 'Forthcoming'}
                  </div>
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-3">
                    <span className="text-white text-xs font-medium px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full">
                      View details
                    </span>
                  </div>
                </button>

                {/* Body */}
                <div className="p-5 flex flex-col flex-1">
                  <p className="text-xs text-[#d4a574] font-medium uppercase tracking-wide mb-1">
                    {book.genre}
                  </p>
                  <h2 className="text-lg font-bold text-[#1e3a5f] mb-1 line-clamp-2">
                    {book.title}
                  </h2>
                  <p className="text-sm text-gray-600 mb-3 flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {book.author}
                  </p>
                  <p className="text-sm text-gray-600 line-clamp-3 flex-1">
                    {book.description}
                  </p>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                    <div className="text-sm">
                      {book.status === 'published' ? (
                        <span className="font-semibold text-[#1e3a5f]">{book.price}</span>
                      ) : (
                        <span className="text-[#f9a825] font-medium flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {format(new Date(book.publishDate), 'MMM yyyy')}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => setActiveBook(book)}
                      className="text-xs font-semibold text-[#1e3a5f] hover:text-[#f9a825] transition-colors"
                    >
                      Details &rarr;
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Book detail modal */}
      <AnimatePresence>
        {activeBook && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={closeBook}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="grid grid-cols-1 md:grid-cols-5 gap-0">
                {/* Cover */}
                <div className="md:col-span-2 relative aspect-[3/4] md:aspect-auto md:min-h-[500px] bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87]">
                  {activeBook.coverUrl ? (
                    <img
                      src={activeBook.coverUrl}
                      alt={activeBook.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <BookOpen className="w-24 h-24 text-[#f9a825]/40" />
                    </div>
                  )}
                  <div
                    className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold shadow-md ${
                      activeBook.status === 'published'
                        ? 'bg-green-500 text-white'
                        : 'bg-[#f9a825] text-[#1e3a5f]'
                    }`}
                  >
                    {activeBook.status === 'published' ? 'Published' : 'Forthcoming'}
                  </div>
                </div>

                {/* Details */}
                <div className="md:col-span-3 p-6 md:p-8 relative">
                  <button
                    onClick={closeBook}
                    className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <p className="text-xs text-[#d4a574] font-semibold uppercase tracking-widest mb-2">
                    {activeBook.genre}
                  </p>
                  <h2 className="text-2xl md:text-3xl font-bold text-[#1e3a5f] mb-3 pr-8">
                    {activeBook.title}
                  </h2>
                  <p className="text-gray-700 mb-6 flex items-center gap-2">
                    <User className="w-4 h-4 text-[#d4a574]" />
                    by <strong className="font-semibold">{activeBook.author}</strong>
                  </p>

                  <p className="text-gray-700 leading-relaxed mb-6">
                    {activeBook.description}
                  </p>

                  {/* Excerpt */}
                  <div className="mb-6 p-4 bg-[#faf8f5] border-l-4 border-[#f9a825] rounded-r-lg">
                    <p className="text-xs font-semibold text-[#1e3a5f] uppercase tracking-wider mb-2">
                      Excerpt
                    </p>
                    <p className="text-sm text-gray-700 italic leading-relaxed">
                      &ldquo;{activeBook.excerpt}&rdquo;
                    </p>
                  </div>

                  {/* Metadata grid */}
                  <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4 text-[#d4a574]" />
                      <div>
                        <p className="text-xs text-gray-400 uppercase">Published</p>
                        <p className="font-medium text-gray-700">
                          {format(new Date(activeBook.publishDate), 'MMMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <PagesIcon className="w-4 h-4 text-[#d4a574]" />
                      <div>
                        <p className="text-xs text-gray-400 uppercase">Pages</p>
                        <p className="font-medium text-gray-700">{activeBook.pages}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Hash className="w-4 h-4 text-[#d4a574]" />
                      <div>
                        <p className="text-xs text-gray-400 uppercase">ISBN</p>
                        <p className="font-medium text-gray-700">{activeBook.isbn}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Tag className="w-4 h-4 text-[#d4a574]" />
                      <div>
                        <p className="text-xs text-gray-400 uppercase">Price</p>
                        <p className="font-medium text-gray-700">{activeBook.price}</p>
                      </div>
                    </div>
                  </div>

                  {/* CTA — payment flow */}
                  {activeBook.status === 'published' ? (
                    <>
                      {/* Idle: show Get this book button */}
                      {purchaseStep === 'idle' && (
                        <button
                          onClick={startPurchase}
                          className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-[#f9a825] to-[#ff8f00] text-[#1e3a5f] rounded-xl font-bold text-base hover:shadow-xl hover:shadow-[#f9a825]/40 transition-all"
                        >
                          <ShoppingCart className="w-5 h-5" />
                          Get this book &mdash; {activeBook.price}
                        </button>
                      )}

                      {/* Form: payment details */}
                      {purchaseStep === 'form' && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-[#faf8f5] rounded-xl p-4 border border-gray-200"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-bold text-[#1e3a5f]">
                              Purchase Book
                            </h4>
                            <span className="text-sm font-bold text-[#1e3a5f]">
                              {activeBook.price}
                            </span>
                          </div>
                          {purchaseError && (
                            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs flex items-center gap-2">
                              <AlertCircle className="w-4 h-4 flex-shrink-0" />
                              {purchaseError}
                            </div>
                          )}
                          <form onSubmit={handlePurchase} className="space-y-3">
                            {/* Payment method selector */}
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                                Payment Method
                              </label>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => setPaymentMethod('mpesa')}
                                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                                    paymentMethod === 'mpesa'
                                      ? 'bg-[#1e3a5f] text-white'
                                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                  }`}
                                >
                                  M-Pesa
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPaymentMethod('cash')}
                                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                                    paymentMethod === 'cash'
                                      ? 'bg-[#1e3a5f] text-white'
                                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                  }`}
                                >
                                  Cash
                                </button>
                              </div>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Your Name (optional)
                              </label>
                              <input
                                type="text"
                                value={purchaseData.name}
                                onChange={(e) =>
                                  setPurchaseData({ ...purchaseData, name: e.target.value })
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none text-sm"
                                placeholder="John Doe"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Email (download link sent here) *
                              </label>
                              <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                  type="email"
                                  required
                                  value={purchaseData.email}
                                  onChange={(e) =>
                                    setPurchaseData({ ...purchaseData, email: e.target.value })
                                  }
                                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none text-sm"
                                  placeholder="your@email.com"
                                />
                              </div>
                            </div>
                            {paymentMethod === 'mpesa' && (
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  M-Pesa Phone Number *
                                </label>
                                <div className="relative">
                                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                  <input
                                    type="tel"
                                    required
                                    value={purchaseData.phone}
                                    onChange={(e) =>
                                      setPurchaseData({ ...purchaseData, phone: e.target.value })
                                    }
                                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none text-sm"
                                    placeholder="0712345678"
                                  />
                                </div>
                              </div>
                            )}
                            {paymentMethod === 'cash' && (
                              <div className="p-3 bg-[#f9a825]/10 border border-[#f9a825]/30 rounded-lg text-xs text-[#1e3a5f]">
                                Please pay <strong>{activeBook.price}</strong> in cash at the church office. Your download link will be sent to your email upon admin approval.
                              </div>
                            )}
                            <button
                              type="submit"
                              className={`w-full py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors ${
                                paymentMethod === 'mpesa'
                                  ? 'bg-[#2e7d32] text-white hover:bg-[#1b5e20]'
                                  : 'bg-[#2e7d32] text-white hover:bg-[#1b5e20]'
                              }`}
                            >
                              {paymentMethod === 'mpesa' ? (
                                <>
                                  <Phone className="w-4 h-4" />
                                  Send M-Pesa STK Push &mdash; {activeBook.price}
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="w-4 h-4" />
                                  Submit Cash Request &mdash; {activeBook.price}
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setPurchaseStep('idle')}
                              className="w-full py-2 text-gray-600 hover:text-gray-800 text-xs font-medium transition-colors"
                            >
                              &larr; Back to details
                            </button>
                          </form>
                        </motion.div>
                      )}

                      {/* Processing: STK push in progress */}
                      {purchaseStep === 'processing' && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="bg-[#faf8f5] rounded-xl p-6 border border-gray-200 text-center"
                        >
                          <Loader2 className="w-8 h-8 text-[#2e7d32] animate-spin mx-auto mb-3" />
                          <p className="text-sm font-medium text-gray-700">
                            Sending STK Push to {purchaseData.phone}...
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Please check your phone and enter your M-Pesa PIN to complete the
                            payment of {activeBook.price}.
                          </p>
                        </motion.div>
                      )}

                      {/* Success: download link sent */}
                      {purchaseStep === 'success' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`rounded-xl p-5 border text-center ${
                            paymentMethod === 'cash'
                              ? 'bg-amber-50 border-amber-200'
                              : 'bg-green-50 border-green-200'
                          }`}
                        >
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 200 }}
                            className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 ${
                              paymentMethod === 'cash' ? 'bg-amber-500' : 'bg-green-500'
                            }`}
                          >
                            {paymentMethod === 'cash' ? (
                              <Clock className="w-8 h-8 text-white" />
                            ) : (
                              <CheckCircle className="w-8 h-8 text-white" />
                            )}
                          </motion.div>
                          {paymentMethod === 'cash' ? (
                            <>
                              <h4 className="text-base font-bold text-gray-800 mb-1">
                                Cash Request Submitted
                              </h4>
                              <p className="text-sm text-gray-600 mb-1">
                                Please pay <strong>{activeBook.price}</strong> in cash at the church office.
                              </p>
                              <p className="text-sm text-gray-600 mb-4">
                                Once your payment is verified, the download link for{' '}
                                <strong>{activeBook.title}</strong> will be sent to{' '}
                                <strong className="text-[#1e3a5f]">{purchaseData.email}</strong>.
                              </p>
                            </>
                          ) : (
                            <>
                              <h4 className="text-base font-bold text-gray-800 mb-1">
                                Payment Confirmed!
                              </h4>
                              <p className="text-sm text-gray-600 mb-1">
                                M-Pesa confirmed your payment for{' '}
                                <strong>{activeBook.title}</strong>. A download link has been
                                sent to <strong className="text-[#1e3a5f]">{purchaseData.email}</strong>.
                              </p>
                              <p className="text-xs text-gray-400 mb-4">
                                Check your inbox (and spam folder) within a few minutes.
                              </p>
                            </>
                          )}
                          <button
                            onClick={closeBook}
                            className="w-full mt-2 py-2 text-gray-600 hover:text-gray-800 text-xs font-medium transition-colors"
                          >
                            Close
                          </button>
                        </motion.div>
                      )}

                      {/* Pending: M-Pesa callback has not landed within the polling window */}
                      {purchaseStep === 'pending' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="rounded-xl p-5 border text-center bg-amber-50 border-amber-200"
                        >
                          <Clock className="w-14 h-14 text-amber-500 mx-auto mb-3" />
                          <h4 className="text-base font-bold text-gray-800 mb-1">
                            Payment Still Processing
                          </h4>
                          <p className="text-sm text-gray-600 mb-4">
                            We have not received the M-Pesa confirmation yet. If you completed
                            the payment, the download link will be emailed to{' '}
                            <strong className="text-[#1e3a5f]">{purchaseData.email}</strong>{' '}
                            as soon as it lands. If you cancelled, no money was deducted.
                          </p>
                          <button
                            onClick={closeBook}
                            className="w-full py-2 text-gray-600 hover:text-gray-800 text-xs font-medium transition-colors"
                          >
                            Close
                          </button>
                        </motion.div>
                      )}

                      {/* Failed: M-Pesa reported a failed/cancelled transaction */}
                      {purchaseStep === 'failed' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="rounded-xl p-5 border text-center bg-red-50 border-red-200"
                        >
                          <AlertCircle className="w-14 h-14 text-red-500 mx-auto mb-3" />
                          <h4 className="text-base font-bold text-gray-800 mb-1">
                            Payment Not Completed
                          </h4>
                          <p className="text-sm text-gray-600 mb-4">
                            The M-Pesa transaction failed or was cancelled. You can try again —
                            make sure you have enough balance and enter your PIN promptly.
                          </p>
                          <button
                            onClick={() => setPurchaseStep('form')}
                            className="w-full py-2.5 bg-[#1e3a5f] text-white rounded-lg font-semibold text-sm hover:bg-[#2d5a87] transition-colors"
                          >
                            Try again
                          </button>
                        </motion.div>
                      )}

                      {/* Security note (only on idle) */}
                      {purchaseStep === 'idle' && (
                        <p className="flex items-center justify-center gap-1.5 text-xs text-gray-400 mt-2">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Secure M-Pesa payment &middot; Download link sent to your email
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-6 py-3 bg-[#f9a825]/10 text-[#1e3a5f] rounded-lg font-semibold border border-[#f9a825]/30">
                      <Clock className="w-5 h-5 text-[#f9a825]" />
                      Available {format(new Date(activeBook.publishDate), 'MMMM yyyy')}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
