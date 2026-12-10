'use client';

import { motion } from 'framer-motion';
import {
  BookOpen,
  ClipboardList,
  Heart,
  GraduationCap,
  Sun,
  Layers,
  Clock,
  Calendar,
} from 'lucide-react';

const servicesList = [
  { icon: BookOpen, title: 'Sunday School', schedule: 'Sunday | 9:30am - 10:45am', day: 'Sunday' },
  { icon: ClipboardList, title: 'School of Ministry', schedule: 'Sunday | 9:00am - 10:30am', day: 'Sunday' },
  { icon: Heart, title: 'Family Worship Service', schedule: 'Sunday | 10:35am - 12:30pm', day: 'Sunday' },
  { icon: GraduationCap, title: 'School of Grace', schedule: 'Wednesday | 5:00pm - 7:00pm', day: 'Wednesday' },
  { icon: Sun, title: 'Intercessory Prayers', schedule: 'Monday - Friday | 5:00pm - 6:30pm', day: 'Weekdays' },
  { icon: Layers, title: 'Instruments of Valour', schedule: 'Tuesday | 8:00pm - 9:00pm', day: 'Tuesday' },
];

export default function ServicesSection() {
  return (
    <section id="services" className="relative py-24 bg-gradient-to-b from-white via-[#faf8f5] to-white overflow-hidden">
      {/* Decorative background accents */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #1e3a5f 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />
      <motion.div
        aria-hidden
        className="absolute top-1/3 -left-24 w-64 h-64 rounded-full bg-[#f9a825]/10 blur-3xl pointer-events-none"
        animate={{ y: [0, -25, 0], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden
        className="absolute bottom-1/4 -right-24 w-72 h-72 rounded-full bg-[#1e3a5f]/10 blur-3xl pointer-events-none"
        animate={{ y: [0, 30, 0], opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 relative">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-[#1e3a5f] mb-4 tracking-tight">
            Services
          </h2>

          {/* Decorative divider */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#f9a825]" />
            <Calendar className="w-4 h-4 text-[#f9a825]" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#f9a825]" />
          </div>

          <p className="text-gray-600 max-w-xl mx-auto">
            Kindly Familiarize With Our Order Of Services
          </p>
        </motion.div>

        {/* Services grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {servicesList.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.5,
                  delay: Math.min(index * 0.1, 0.5),
                  type: 'spring',
                  stiffness: 100,
                }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group relative bg-white rounded-2xl p-6 text-center border border-gray-100 hover:border-[#f9a825]/40 hover:shadow-xl hover:shadow-[#1e3a5f]/10 transition-colors duration-300 overflow-hidden"
              >
                {/* Animated gold accent bar on top */}
                <motion.div
                  className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 bg-gradient-to-r from-transparent via-[#f9a825] to-transparent"
                  initial={false}
                  animate={{ width: ['0%', '0%'] }}
                  whileHover={{ width: '100%' }}
                  transition={{ duration: 0.4 }}
                />

                {/* Day badge in corner */}
                <span className="absolute top-3 right-3 text-[10px] uppercase tracking-wider text-[#d4a574] font-semibold px-2 py-0.5 bg-[#faf8f5] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {service.day}
                </span>

                {/* Icon container with animated pulse ring */}
                <div className="relative w-16 h-16 mx-auto mb-4">
                  {/* Pulse ring */}
                  <motion.div
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-[#f9a825]/30"
                    animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
                    transition={{
                      duration: 2.4,
                      repeat: Infinity,
                      ease: 'easeOut',
                      delay: index * 0.3,
                    }}
                  />
                  {/* Main icon button */}
                  <motion.div
                    whileHover={{ scale: 1.12, rotate: 5 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87] flex items-center justify-center shadow-lg group-hover:from-[#f9a825] group-hover:to-[#ff8f00] transition-all duration-300"
                  >
                    <Icon className="w-8 h-8 text-[#f9a825] group-hover:text-white transition-colors duration-300" />
                  </motion.div>
                </div>

                <h4 className="text-lg font-bold text-[#1e3a5f] mb-2 group-hover:text-[#2d5a87] transition-colors">
                  {service.title}
                </h4>
                <p className="text-gray-600 text-sm flex items-center justify-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#d4a574]" />
                  {service.schedule}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Footer note */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-12"
        >
          <div className="inline-flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#f9a825]" />
            <p className="text-base font-bold text-[#1e3a5f] tracking-wide">
              Come As You Are!
            </p>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#f9a825]" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
