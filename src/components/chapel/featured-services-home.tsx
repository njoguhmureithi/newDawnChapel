'use client';

import { motion } from 'framer-motion';
import { Briefcase, ClipboardCheck, Sunrise } from 'lucide-react';

const services = [
  {
    icon: Briefcase,
    title: 'SCHOOL OF GRACE',
    schedule: 'Every Wednesday | 5:00pm - 7:00pm',
    highlight: false,
  },
  {
    icon: ClipboardCheck,
    title: 'INSTRUMENTS OF VALOUR',
    schedule: 'Every Tuesday | 8:00pm - 9:00pm',
    highlight: true,
  },
  {
    icon: Sunrise,
    title: 'EARLY MORNING PRAYERS',
    schedule: 'Daily | 5:00am - 5:45am',
    highlight: false,
  },
];

export default function FeaturedServicesHome() {
  return (
    <section className="py-0 -mt-16 relative z-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`p-8 text-center ${
                  service.highlight
                    ? 'bg-[#1e3a5f] text-white'
                    : 'bg-white text-[#1e3a5f] shadow-lg'
                }`}
              >
                <Icon
                  className={`w-12 h-12 mx-auto mb-4 ${
                    service.highlight ? 'text-[#f9a825]' : 'text-[#f9a825]'
                  }`}
                />
                <h4 className="text-lg font-bold mb-2">{service.title}</h4>
                <p className={service.highlight ? 'text-white/80' : 'text-gray-600'}>
                  {service.schedule}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
