'use client';

import Image from 'next/image';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Twitter, Facebook, Instagram, Youtube, X, FileText, Shield, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api-client';

interface FooterProps {
  onNavigate: (view: string) => void;
}

interface FooterLink {
  label: string;
  kind: 'view' | 'section';
  target: string;
}

const usefulLinks: FooterLink[] = [
  { label: 'Home', kind: 'view', target: 'home' },
  { label: 'About Us', kind: 'section', target: 'about' },
  { label: 'Services', kind: 'section', target: 'services' },
  { label: 'Sermons', kind: 'view', target: 'sermons' },
  { label: 'Devotions', kind: 'view', target: 'devotions' },
];

export default function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [alreadySubscribed, setAlreadySubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState(false);
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);
  const year = new Date().getFullYear();

  // Persists through the rate-limited public subscribe endpoint; re-subscribing
  // re-activates an existing address (upsert) so no email can be "lost".
  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setAlreadySubscribed(false);
    setSubscribeError(false);
    try {
      await apiFetch('/api/subscribers', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSuccess(true);
      setEmail('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (/already|duplicate|unique/i.test(message)) {
        setAlreadySubscribed(true);
      } else {
        setSubscribeError(true);
      }
      setTimeout(() => {
        setAlreadySubscribed(false);
        setSubscribeError(false);
      }, 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkClick = (link: FooterLink) => {
    if (link.kind === 'view') {
      onNavigate(link.target);
    } else {
      if (typeof window !== 'undefined') {
        const currentHash = window.location.hash.replace(/^#/, '');
        const isOnHome =
          currentHash === '' ||
          currentHash === 'home' ||
          ['about', 'services', 'contact', 'team', 'resources'].includes(currentHash);
        if (!isOnHome) {
          onNavigate('home');
          setTimeout(() => {
            window.location.assign(`#${link.target}`);
          }, 60);
        } else {
          window.location.assign(`#${link.target}`);
        }
      }
    }
  };

  return (
    <footer className="bg-[#1e3a5f]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* About */}
          <div>
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 mb-6"
              aria-label="New Dawn Chapel — Home"
            >
              <Image
                src="/images/logo.png"
                alt="New Dawn Chapel"
                width={50}
                height={50}
                className="rounded-full"
              />
              <span className="text-xl font-bold text-white">NDC</span>
            </button>
            <p className="text-white/70 text-sm leading-relaxed">
              We are an Apostolic family whose aim is to reach the world with gospel of His
              Kingdom, resourcing the Church, His First born, reforming the Nations as His
              representation and reconciling all things to Him.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-6">Useful Links</h4>
            <ul className="space-y-3">
              {usefulLinks.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => handleLinkClick(link)}
                    className="text-white/70 hover:text-[#f9a825] transition-colors text-sm flex items-center gap-2"
                  >
                    <ArrowRight className="w-3 h-3" /> {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-white font-bold mb-6">Contact Us</h4>
            <div className="text-white/70 text-sm space-y-3">
              <p>22040-00100 Nairobi</p>
              <p>Muchatha, Kiambu County</p>
              <p>Kenya</p>
              <p>
                <strong className="text-white">Phone:</strong> +254 (7) 25 749 892
              </p>
              <p>
                <strong className="text-white">Email:</strong> info@newdawnchapel.com
              </p>
            </div>
            <div className="flex gap-3 mt-6">
              <a
                href="#"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#f9a825] transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4 text-white" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#f9a825] transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4 text-white" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#f9a825] transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4 text-white" />
              </a>
              <a
                href="https://www.youtube.com/@newdawnchapel"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#f9a825] transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4 text-white" />
              </a>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-bold mb-6">Our Newsletter</h4>
            <p className="text-white/70 text-sm mb-4">
              Subscribe to receive updates on new content and events.
            </p>
            <form onSubmit={handleSubscribe} className="flex">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-l-lg text-white placeholder:text-white/50 focus:outline-none focus:border-[#f9a825]"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-3 bg-[#f9a825] text-[#1e3a5f] font-semibold rounded-r-lg hover:bg-[#ffc107] transition-colors disabled:opacity-50 flex items-center"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Subscribe'}
              </button>
            </form>
            {success && (
              <p className="text-green-400 text-sm mt-2">Subscribed successfully!</p>
            )}
            {alreadySubscribed && (
              <p className="text-[#f9a825] text-sm mt-2">
                You&apos;re already subscribed with that email.
              </p>
            )}
            {subscribeError && (
              <p className="text-red-400 text-sm mt-2">
                Could not subscribe right now. Please try again later.
              </p>
            )}
            <button
              onClick={() => onNavigate('subscribe')}
              className="mt-3 text-xs text-white/60 hover:text-[#f9a825] transition-colors underline"
            >
              Or subscribe on the dedicated page &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-center sm:text-left text-white/60 text-sm">
              &copy; Copyright <strong className="text-white">NDC Tech Team {year}</strong>.
              All Rights Reserved
            </p>
            <div className="flex items-center gap-4 text-sm">
              <button
                onClick={() => setLegalModal('terms')}
                className="text-white/60 hover:text-[#f9a825] transition-colors inline-flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                Terms &amp; Conditions
              </button>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <button
                onClick={() => setLegalModal('privacy')}
                className="text-white/60 hover:text-[#f9a825] transition-colors inline-flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5" />
                Data Privacy
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Terms & Conditions / Data Privacy modal */}
      <AnimatePresence>
        {legalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={() => setLegalModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="sticky top-0 bg-gradient-to-r from-[#1e3a5f] to-[#2d5a87] px-6 py-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                  {legalModal === 'terms' ? (
                    <FileText className="w-5 h-5 text-[#f9a825]" />
                  ) : (
                    <Shield className="w-5 h-5 text-[#f9a825]" />
                  )}
                  <h2 className="text-lg font-bold text-white">
                    {legalModal === 'terms' ? 'Terms & Conditions' : 'Data Privacy Policy'}
                  </h2>
                </div>
                <button
                  onClick={() => setLegalModal(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 sm:p-8 text-gray-700 text-sm leading-relaxed">
                {legalModal === 'terms' ? (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Last updated: {year}
                    </p>
                    <h3 className="text-base font-bold text-[#1e3a5f]">1. Acceptance of Terms</h3>
                    <p>
                      By accessing and using the New Dawn Chapel website, you accept and agree
                      to be bound by these Terms and Conditions. If you do not agree with any
                      part of these terms, please do not use our website or services.
                    </p>

                    <h3 className="text-base font-bold text-[#1e3a5f]">2. Use of the Website</h3>
                    <p>
                      You agree to use this website for lawful purposes only. You shall not use
                      the site in any way that violates applicable laws, infringes the rights of
                      others, or could damage, disable, or impair the website. Unauthorized
                      access, hacking, or distribution of harmful content is strictly
                      prohibited.
                    </p>

                    <h3 className="text-base font-bold text-[#1e3a5f]">3. Event RSVPs</h3>
                    <p>
                      When you RSVP to an event, you consent to being contacted with event
                      reminders and updates via the email and phone number you provide. You
                      agree to provide accurate information. Cancelled events will be
                      communicated to all registered attendees.
                    </p>

                    <h3 className="text-base font-bold text-[#1e3a5f]">4. Donations &amp; Giving</h3>
                    <p>
                      All donations made through this website are processed securely via
                      Safaricom M-Pesa. Donations are non-refundable except in cases of
                      verifiable fraudulent transactions. New Dawn Chapel reserves the right
                      to allocate donations at its discretion in line with the stated giving
                      categories (Tithe, Offering, Partnership, Missions, Building Fund).
                    </p>

                    <h3 className="text-base font-bold text-[#1e3a5f]">5. Intellectual Property</h3>
                    <p>
                      All content on this website &mdash; including devotions, sermons,
                      publications, books, images, and logos &mdash; is the property of New Dawn
                      Chapel and is protected by copyright laws. You may share content via the
                      provided social sharing tools for personal, non-commercial use. Any
                      other reproduction requires prior written consent.
                    </p>

                    <h3 className="text-base font-bold text-[#1e3a5f]">6. Changes to Terms</h3>
                    <p>
                      New Dawn Chapel reserves the right to update these Terms and Conditions
                      at any time. Continued use of the website after changes are posted
                      constitutes acceptance of the revised terms.
                    </p>

                    <h3 className="text-base font-bold text-[#1e3a5f]">7. Contact</h3>
                    <p>
                      Questions about these Terms? Contact us at{' '}
                      <a
                        href="mailto:newdawnchapel@gmail.com"
                        className="text-[#1e3a5f] font-medium hover:text-[#f9a825] transition-colors"
                      >
                        newdawnchapel@gmail.com
                      </a>{' '}
                      or +254 (7) 25 749 892.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Last updated: {year}
                    </p>
                    <h3 className="text-base font-bold text-[#1e3a5f]">1. Information We Collect</h3>
                    <p>
                      We collect information you voluntarily provide when you interact with our
                      website:
                    </p>
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                      <li>
                        <strong>Newsletter subscribers:</strong> name (optional) and email
                        address.
                      </li>
                      <li>
                        <strong>Event RSVPs:</strong> name, email, phone number, and number of
                        guests.
                      </li>
                      <li>
                        <strong>Donations:</strong> name (optional), M-Pesa phone number, and
                        donation amount &mdash; processed securely by Safaricom.
                      </li>
                    </ul>
                    <p>
                      We do <strong>not</strong> collect sensitive data such as national ID
                      numbers, passwords, or financial account details through this website.
                    </p>

                    <h3 className="text-base font-bold text-[#1e3a5f]">2. How We Use Your Information</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                      <li>To send you devotion reminders, sermon updates, and event invitations.</li>
                      <li>To confirm event RSVPs and send event reminders.</li>
                      <li>To process and acknowledge donations.</li>
                      <li>To improve our content and services.</li>
                    </ul>

                    <h3 className="text-base font-bold text-[#1e3a5f]">3. Data Sharing</h3>
                    <p>
                      We do not sell, rent, or trade your personal information to third
                      parties. Your data is shared only with service providers who help us
                      operate the website (e.g., Safaricom for M-Pesa processing, YouTube for
                      video hosting) and only to the extent necessary to provide the service.
                    </p>

                    <h3 className="text-base font-bold text-[#1e3a5f]">4. Data Retention</h3>
                    <p>
                      Subscriber and RSVP information is retained for as long as you remain
                      subscribed or as needed to fulfil the purpose for which it was collected.
                      You may request deletion of your data at any time by contacting us.
                    </p>

                    <h3 className="text-base font-bold text-[#1e3a5f]">5. Your Rights</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                      <li>Access the personal data we hold about you.</li>
                      <li>Request correction of inaccurate information.</li>
                      <li>Request deletion of your data.</li>
                      <li>Unsubscribe from communications at any time.</li>
                    </ul>

                    <h3 className="text-base font-bold text-[#1e3a5f]">6. Security</h3>
                    <p>
                      We take reasonable measures to protect your personal information from
                      unauthorised access, alteration, or disclosure. M-Pesa transactions are
                      encrypted and processed by Safaricom&apos;s secure infrastructure.
                    </p>

                    <h3 className="text-base font-bold text-[#1e3a5f]">7. Contact</h3>
                    <p>
                      Privacy concerns? Contact us at{' '}
                      <a
                        href="mailto:newdawnchapel@gmail.com"
                        className="text-[#1e3a5f] font-medium hover:text-[#f9a825] transition-colors"
                      >
                        newdawnchapel@gmail.com
                      </a>{' '}
                      or +254 (7) 25 749 892.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}
