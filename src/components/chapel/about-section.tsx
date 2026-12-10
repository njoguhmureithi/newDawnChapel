'use client';

import { motion } from 'framer-motion';
import { BarChart3, Sun, CalendarDays } from 'lucide-react';
import Image from 'next/image';

const aboutItems = [
  {
    icon: BarChart3,
    title: 'Our Mission',
    description:
      'To reach and influence the community by building a Christ-centered, Bible-based church.',
    image: '/images/about-mission.jpg',
  },
  {
    icon: Sun,
    title: 'Our Vision',
    description:
      "Raising, equipping and building God's family in the Earth for Kingdom Representation",
    image: '/images/about-vision.jpg',
  },
  {
    icon: CalendarDays,
    title: 'Our Motto',
    description:
      'To connect with God, connect with others, and connect others with God.',
    image: '/images/about-motto.jpg',
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="py-20 bg-[#faf8f5]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] mb-4">About Us</h2>
          <p className="text-gray-600 max-w-3xl mx-auto">
            We are an Apostolic family whose aim is to reach the world with gospel of His
            Kingdom, resourcing the Church, His First born, reforming the Nations as His
            representation and reconciling all things to Him.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {aboutItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="bg-white rounded-xl shadow-lg overflow-hidden group hover:shadow-xl transition-shadow duration-300"
              >
                <div className="relative h-48 bg-gray-200 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute bottom-4 left-4 w-14 h-14 bg-[#f9a825] rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-7 h-7 text-[#1e3a5f]" />
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#1e3a5f] mb-3">{item.title}</h3>
                  <p className="text-gray-600">{item.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
