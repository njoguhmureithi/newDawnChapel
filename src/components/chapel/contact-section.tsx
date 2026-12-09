'use client';

import { motion } from 'framer-motion';
import { MapPin, Phone, Mail } from 'lucide-react';

const contactItems = [
  {
    icon: MapPin,
    label: 'Address',
    lines: ['22040-00100 Nairobi', 'Muchatha, Kiambu County', 'Kenya'],
    href: null,
  },
  {
    icon: Phone,
    label: 'Phone',
    lines: ['+254 (7) 25 749 892'],
    href: 'tel:+254725749892',
  },
  {
    icon: Mail,
    label: 'Email',
    lines: ['newdawnchapel@gmail.com'],
    href: 'mailto:newdawnchapel@gmail.com',
  },
];

export default function ContactSection() {
  return (
    <section id="contact" className="relative py-14 bg-gradient-to-b from-white to-[#faf8f5] overflow-hidden">
      {/* Subtle decorative orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-[#f9a825]/5 blur-3xl pointer-events-none" />

      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 relative">
        {/* Compact header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-[#1e3a5f] mb-2 tracking-tight">
            Contact Us
          </h2>
          <div className="flex items-center justify-center gap-2">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#f9a825]" />
            <span className="w-1 h-1 rounded-full bg-[#f9a825]" />
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#f9a825]" />
          </div>
        </motion.div>

        {/* Compact contact items */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {contactItems.map((item, index) => {
            const Icon = item.icon;
            const content = (
              <>
                {/* Small icon */}
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87] flex items-center justify-center shadow-sm group-hover:from-[#f9a825] group-hover:to-[#ff8f00] transition-all duration-300">
                  <Icon className="w-5 h-5 text-[#f9a825] group-hover:text-white transition-colors" />
                </div>
                {/* Text */}
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-wider text-[#d4a574] font-semibold mb-0.5">
                    {item.label}
                  </p>
                  {item.lines.map((line, i) => (
                    <p
                      key={i}
                      className={`text-sm text-gray-700 ${i === 0 ? 'font-medium' : ''} leading-snug`}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </>
            );

            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                whileHover={{ y: -2 }}
              >
                {item.href ? (
                  <a
                    href={item.href}
                    className="group flex items-center gap-3 p-3 sm:p-4 bg-white rounded-xl border border-gray-100 hover:border-[#f9a825]/40 hover:shadow-md transition-all duration-300"
                  >
                    {content}
                  </a>
                ) : (
                  <div className="group flex items-center gap-3 p-3 sm:p-4 bg-white rounded-xl border border-gray-100 hover:border-[#f9a825]/40 hover:shadow-md transition-all duration-300">
                    {content}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Embedded map */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-6 rounded-xl overflow-hidden shadow-md border border-gray-100"
        >
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.975582425826!2d36.75485967496511!3d-1.1776465988110938!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f232f411519c5%3A0x78b4da3fecf97a3d!2sFOUNTAIN%20GATE%20CHURCH%20BANANA!5e0!3m2!1sen!2ske!4v1796795809337!5m2!1sen!2ske"
            width="100%"
            height="300"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            title="New Dawn Chapel location"
          />
        </motion.div>
      </div>
    </section>
  );
}
