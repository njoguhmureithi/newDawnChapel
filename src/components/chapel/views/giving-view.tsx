'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch } from '@/lib/api-client';
import {
  Heart,
  Phone,
  Loader2,
  CheckCircle,
  AlertCircle,
  HandHeart,
  BookOpen,
  Users,
  Church,
  ShieldCheck,
  Globe2,
  Home,
  Smile,
} from 'lucide-react';

const givingTypes = [
  {
    value: 'Tithe',
    label: 'Tithe',
    icon: BookOpen,
    description: 'A tenth of your increase unto the Lord',
    verse: 'Malachi 3:10',
  },
  {
    value: 'Offering',
    label: 'Offering',
    icon: Heart,
    description: 'A freewill gift to the house of God',
    verse: 'Exodus 35:5',
  },
  {
    value: 'Partnership',
    label: 'Partnership',
    icon: HandHeart,
    description: 'Partner with us in ministry work',
    verse: 'Philippians 1:5',
  },
  {
    value: 'Missions',
    label: 'Missions',
    icon: Globe2,
    description: 'Support mission outreach programs',
    verse: 'Matthew 28:19',
  },
  {
    value: 'Building Fund',
    label: 'Building Fund',
    icon: Church,
    description: 'Contribute to church development',
    verse: 'Haggai 1:8',
  },
];

const impactStats = [
  {
    icon: Globe2,
    value: '2',
    label: 'Mission fields',
    description: 'Counties reached with the gospel',
  },
  {
    icon: Users,
    value: '50+',
    label: 'Lives transformed',
    description: 'Souls discipled and baptised',
  },
  {
    icon: Home,
    value: '1',
    label: 'Congregation',
    description: 'Growing in Muchatha, Kiambu',
  },
  {
    icon: Smile,
    value: '15+',
    label: 'Families supported',
    description: 'Through compassion and relief',
  },
];

export default function GivingView() {
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    amount: '',
    givingType: 'Offering',
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  /**
   * Real M-Pesa STK push through /api/giving. The endpoint stores a PENDING
   * contribution and pushes to the buyer's phone; the Daraja callback (or a
   * status query) marks it completed/failed in the database.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus('idle');
    setMessage('');

    try {
      const res = await apiFetch<{ givingId: string; customerMessage?: string }>('/api/giving', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.name || undefined,
          phone: formData.phoneNumber,
          amount: Number(formData.amount),
          givingType: formData.givingType,
        }),
      });
      setLoading(false);
      setStatus('success');
      setMessage(
        res.customerMessage ??
          'STK Push sent! Please check your phone and enter your M-Pesa PIN to complete the transaction.',
      );
    } catch (err) {
      setLoading(false);
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Could not send the STK push.');
    }
  };

  const resetForm = () => {
    setFormData({ name: '', phoneNumber: '', amount: '', givingType: 'Offering' });
    setStatus('idle');
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Hero with background image */}
      <section className="relative pt-36 pb-24 overflow-hidden">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/about-mission.jpg')" }}
        />
        {/* Multi-layer overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a5f]/95 via-[#1e3a5f]/85 to-[#2d5a87]/90" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, #f9a825 0%, transparent 45%), radial-gradient(circle at 80% 70%, #f9a825 0%, transparent 45%)',
          }}
        />
        {/* Floating decorative orbs */}
        <motion.div
          aria-hidden
          className="absolute top-1/4 left-10 w-32 h-32 rounded-full bg-[#f9a825]/20 blur-3xl"
          animate={{ y: [0, -20, 0], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          aria-hidden
          className="absolute bottom-1/4 right-10 w-48 h-48 rounded-full bg-[#f9a825]/15 blur-3xl"
          animate={{ y: [0, 25, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />

        <div className="max-w-[900px] mx-auto px-4 sm:px-6 text-center relative z-10">
          {/* Animated heart with pulse ring */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="relative inline-flex items-center justify-center mb-6"
          >
            <motion.div
              aria-hidden
              className="absolute inset-0 rounded-full bg-[#f9a825]/30"
              animate={{ scale: [1, 1.6, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
            />
            <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#f9a825] to-[#ff8f00] flex items-center justify-center shadow-2xl ring-4 ring-white/10">
              <motion.div
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Heart className="w-9 h-9 text-white" fill="currentColor" />
              </motion.div>
            </div>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="text-4xl md:text-6xl font-bold text-white mb-5 tracking-tight"
          >
            Giving &amp; Partnership
          </motion.h1>

          {/* Verse block */}
          <motion.blockquote
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="max-w-2xl mx-auto"
          >
            <p className="text-white/95 text-lg md:text-xl leading-relaxed italic">
              &ldquo;Each of you should give what you have decided in your heart to give, not
              reluctantly or under compulsion, for God loves a cheerful giver.&rdquo;
            </p>
            <footer className="mt-3 text-[#f9a825] font-semibold tracking-wide">
              &mdash; 2 Corinthians 9:7
            </footer>
          </motion.blockquote>
        </div>
      </section>

      {/* Impact stats */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 -mt-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-[#f9a825]/10"
        >
          <div className="text-center mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4a574] mb-1">
              Your Giving Makes an Impact
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1e3a5f]">
              Together we are advancing the Kingdom
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {impactStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="text-center p-4 rounded-xl bg-gradient-to-b from-[#faf8f5] to-white border border-gray-100"
                >
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87] flex items-center justify-center">
                    <Icon className="w-6 h-6 text-[#f9a825]" />
                  </div>
                  <motion.p
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 + 0.2 }}
                    className="text-3xl font-bold text-[#1e3a5f]"
                  >
                    {stat.value}
                  </motion.p>
                  <p className="text-sm font-semibold text-gray-800 mt-1">{stat.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{stat.description}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* Main content — giving types + form */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left — Giving Types */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="mb-6"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4a574] mb-1">
                Choose Your Contribution
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1e3a5f]">
                Ways You Can Give
              </h2>
              <div className="mt-3 flex items-center gap-2">
                <span className="h-px w-10 bg-[#f9a825]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#f9a825]" />
                <span className="h-px w-6 bg-gradient-to-r from-[#f9a825] to-transparent" />
              </div>
            </motion.div>

            <div className="space-y-3">
              {givingTypes.map((type, index) => {
                const Icon = type.icon;
                const isSelected = formData.givingType === type.value;
                return (
                  <motion.button
                    key={type.value}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.5, delay: index * 0.08 }}
                    whileHover={{ scale: 1.01, x: 4 }}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, givingType: type.value }))
                    }
                    className={`w-full text-left p-5 rounded-xl border-2 transition-all duration-300 relative overflow-hidden ${
                      isSelected
                        ? 'border-[#f9a825] bg-white shadow-md'
                        : 'border-gray-200 bg-white hover:border-[#1e3a5f]/30 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <motion.div
                        animate={{
                          scale: isSelected ? 1.05 : 1,
                          rotate: isSelected ? 0 : 0,
                        }}
                        whileHover={{ scale: 1.1 }}
                        className={`p-3 rounded-xl transition-colors ${
                          isSelected
                            ? 'bg-gradient-to-br from-[#f9a825] to-[#ff8f00] text-white shadow-md'
                            : 'bg-[#1e3a5f]/10 text-[#1e3a5f]'
                        }`}
                      >
                        <Icon className="w-6 h-6" />
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3
                            className={`font-bold text-lg ${
                              isSelected ? 'text-[#1e3a5f]' : 'text-gray-800'
                            }`}
                          >
                            {type.label}
                          </h3>
                          <span className="text-[10px] uppercase tracking-wider text-[#d4a574] font-semibold px-1.5 py-0.5 bg-[#f4e4c1]/40 rounded">
                            {type.verse}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mt-1">{type.description}</p>
                      </div>
                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ duration: 0.25, type: 'spring', stiffness: 300 }}
                            className="flex-shrink-0 mt-1"
                          >
                            <CheckCircle className="w-6 h-6 text-[#f9a825]" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Trust / security note */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="mt-8 p-6 rounded-xl bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87] text-white relative overflow-hidden"
            >
              <motion.div
                aria-hidden
                className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[#f9a825]/20 blur-2xl"
                animate={{ opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: 4, repeat: Infinity }}
              />
              <div className="flex items-start gap-3 relative">
                <ShieldCheck className="w-6 h-6 text-[#f9a825] flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    Secure M-Pesa Payment
                  </h3>
                  <p className="text-white/80 text-sm leading-relaxed">
                    Your giving is processed securely through Safaricom M-Pesa. Once you
                    submit, an STK push will be sent to your phone. Simply enter your M-Pesa
                    PIN to complete the transaction. You will receive a confirmation SMS from
                    M-Pesa.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right — Payment Form */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 lg:sticky lg:top-24 border border-gray-100 relative overflow-hidden"
            >
              {/* Decorative corner glow */}
              <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-[#f9a825]/10 blur-3xl pointer-events-none" />

              <div className="relative">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-2xl font-bold text-[#1e3a5f]">Make a Contribution</h2>
                  <div className="flex items-center gap-1 text-xs text-green-600 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Secure
                  </div>
                </div>
                <p className="text-gray-500 mb-6 text-sm">
                  Fill in the details below to give via M-Pesa
                </p>

                <AnimatePresence mode="wait">
                  {status === 'success' ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      className="text-center py-8"
                    >
                      {/* Animated success checkmark */}
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ duration: 0.6, type: 'spring', stiffness: 200 }}
                        className="relative w-24 h-24 mx-auto mb-5"
                      >
                        <motion.div
                          aria-hidden
                          className="absolute inset-0 rounded-full bg-green-500/20"
                          animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                        <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-xl">
                          <motion.div
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                          >
                            <CheckCircle className="w-12 h-12 text-white" />
                          </motion.div>
                        </div>
                      </motion.div>

                      <motion.h3
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="text-xl font-bold text-gray-800 mb-2"
                      >
                        STK Push Sent!
                      </motion.h3>
                      <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="text-gray-600 mb-6 max-w-xs mx-auto"
                      >
                        {message}
                      </motion.p>
                      <motion.button
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={resetForm}
                        className="px-6 py-3 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#2d5a87] transition-colors font-medium"
                      >
                        Make Another Contribution
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      onSubmit={handleSubmit}
                      className="space-y-5"
                    >
                      {/* Giving Type Display */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Giving Type
                        </label>
                        <motion.div
                          key={formData.givingType}
                          initial={{ opacity: 0.6, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25 }}
                          className="px-4 py-3 bg-gradient-to-r from-[#f9a825]/15 to-[#f9a825]/5 border border-[#f9a825]/30 rounded-lg flex items-center justify-between"
                        >
                          <span className="font-semibold text-[#1e3a5f]">
                            {formData.givingType}
                          </span>
                          <Heart className="w-4 h-4 text-[#f9a825]" />
                        </motion.div>
                      </div>

                      {/* Name */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Your Name <span className="text-gray-400">(optional)</span>
                        </label>
                        <motion.input
                          whileFocus={{ scale: 1.005 }}
                          type="text"
                          value={formData.name}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, name: e.target.value }))
                          }
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none transition-all"
                          placeholder="John Doe"
                        />
                      </div>

                      {/* Phone Number */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          M-Pesa Phone Number *
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <motion.input
                            whileFocus={{ scale: 1.005 }}
                            type="tel"
                            required
                            value={formData.phoneNumber}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                phoneNumber: e.target.value,
                              }))
                            }
                            className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none transition-all"
                            placeholder="0712345678"
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Enter Safaricom number (e.g., 0712345678 or 254712345678)
                        </p>
                      </div>

                      {/* Amount */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Amount (KES) *
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">
                            KES
                          </span>
                          <motion.input
                            whileFocus={{ scale: 1.005 }}
                            type="number"
                            required
                            min="1"
                            value={formData.amount}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, amount: e.target.value }))
                            }
                            className="w-full pl-14 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent outline-none transition-all text-lg font-semibold"
                            placeholder="1,000"
                          />
                        </div>
                      </div>

                      {/* Quick Amount Buttons */}
                      <div>
                        <p className="text-xs text-gray-500 mb-2 font-medium">
                          Quick select:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {[100, 200, 500, 1000, 2000, 5000].map((val) => {
                            const isActive = formData.amount === val.toString();
                            return (
                              <motion.button
                                key={val}
                                type="button"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    amount: val.toString(),
                                  }))
                                }
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                  isActive
                                    ? 'bg-gradient-to-r from-[#1e3a5f] to-[#2d5a87] text-white shadow-md'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                              >
                                {val.toLocaleString()}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Error Message */}
                      <AnimatePresence>
                        {status === 'error' && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="flex items-start gap-3 p-4 bg-red-50 text-red-700 rounded-lg overflow-hidden"
                          >
                            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                            <p className="text-sm">{message}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Submit */}
                      <motion.button
                        type="submit"
                        disabled={loading}
                        whileHover={loading ? undefined : { scale: 1.01 }}
                        whileTap={loading ? undefined : { scale: 0.99 }}
                        className="w-full py-4 bg-gradient-to-r from-[#1e3a5f] to-[#2d5a87] text-white rounded-lg font-bold text-lg flex items-center justify-center gap-3 relative overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                      >
                        {/* Shimmer effect */}
                        {!loading && (
                          <motion.span
                            aria-hidden
                            className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
                            animate={{ translateX: ['0%', '200%'] }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              repeatDelay: 1,
                              ease: 'easeInOut',
                            }}
                          />
                        )}
                        <span className="relative flex items-center gap-3">
                          {loading ? (
                            <>
                              <Loader2 className="w-6 h-6 animate-spin" /> Sending STK Push...
                            </>
                          ) : (
                            <>
                              <Phone className="w-6 h-6" /> Send M-Pesa STK Push
                            </>
                          )}
                        </span>
                      </motion.button>

                      <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" /> Secure
                        </span>
                        <span className="w-1 h-1 rounded-full bg-gray-300" />
                        <span>Powered by Safaricom M-Pesa</span>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
