'use client';

import { motion } from 'framer-motion';
import HeroCarousel from '@/components/chapel/hero-carousel';
import FeaturedServicesHome from '@/components/chapel/featured-services-home';
import AboutSection from '@/components/chapel/about-section';
import StatementOfFaith from '@/components/chapel/statement-of-faith';
import ServicesSection from '@/components/chapel/services-section';
import LeadershipSection from '@/components/chapel/leadership-section';
import ContactSection from '@/components/chapel/contact-section';
import YoutubeEmbed from '@/components/chapel/youtube-embed';
import { BookOpen, Video, Calendar, FileText, BookMarked, Radio } from 'lucide-react';

interface HomeViewProps {
  onNavigate: (view: string) => void;
}

export default function HomeView({ onNavigate }: HomeViewProps) {
  return (
    <div>
      <HeroCarousel onNavigate={onNavigate} />
      <FeaturedServicesHome />
      <AboutSection />
      <StatementOfFaith onNavigate={onNavigate} />
      <ServicesSection />
      <LeadershipSection />

      {/* Quick Links to Content */}
      <section id="resources" className="py-16 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center text-[#1e3a5f] mb-4">
            Explore Our <span className="text-[#f9a825]">Resources</span>
          </h2>
          <p className="text-center text-gray-600 mb-10 max-w-2xl mx-auto">
            Access daily devotions, watch sermons, browse publications, and stay updated
            with upcoming events.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => onNavigate('devotions')}
              className="group p-6 bg-[#faf8f5] rounded-xl text-center hover:bg-[#1e3a5f] transition-all duration-300"
            >
              <BookOpen className="w-10 h-10 mx-auto mb-3 text-[#f9a825] group-hover:text-[#f9a825]" />
              <span className="font-semibold text-[#1e3a5f] group-hover:text-white transition-colors">
                Devotions
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('sermons')}
              className="group p-6 bg-[#faf8f5] rounded-xl text-center hover:bg-[#1e3a5f] transition-all duration-300"
            >
              <Video className="w-10 h-10 mx-auto mb-3 text-[#f9a825] group-hover:text-[#f9a825]" />
              <span className="font-semibold text-[#1e3a5f] group-hover:text-white transition-colors">
                Sermons
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('publications')}
              className="group p-6 bg-[#faf8f5] rounded-xl text-center hover:bg-[#1e3a5f] transition-all duration-300"
            >
              <FileText className="w-10 h-10 mx-auto mb-3 text-[#f9a825] group-hover:text-[#f9a825]" />
              <span className="font-semibold text-[#1e3a5f] group-hover:text-white transition-colors">
                Publications
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('books')}
              className="group p-6 bg-[#faf8f5] rounded-xl text-center hover:bg-[#1e3a5f] transition-all duration-300"
            >
              <BookMarked className="w-10 h-10 mx-auto mb-3 text-[#f9a825] group-hover:text-[#f9a825]" />
              <span className="font-semibold text-[#1e3a5f] group-hover:text-white transition-colors">
                Books
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="group p-6 bg-[#faf8f5] rounded-xl text-center hover:bg-[#1e3a5f] transition-all duration-300"
            >
              <Calendar className="w-10 h-10 mx-auto mb-3 text-[#f9a825] group-hover:text-[#f9a825]" />
              <span className="font-semibold text-[#1e3a5f] group-hover:text-white transition-colors">
                Events
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* YouTube Section */}
      <section className="py-20 bg-gradient-to-b from-[#faf8f5] via-white to-[#faf8f5] relative overflow-hidden">
        {/* Decorative background accents */}
        <div className="absolute top-1/2 -left-32 w-72 h-72 rounded-full bg-[#f9a825]/8 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -right-32 w-80 h-80 rounded-full bg-[#1e3a5f]/8 blur-3xl pointer-events-none" />

        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            {/* Eyebrow with live indicator */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white rounded-full shadow-sm border border-[#f9a825]/20 mb-4">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
              </span>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1e3a5f]">
                Live &amp; On-Demand
              </span>
            </div>

            <h2 className="text-3xl md:text-5xl font-bold text-[#1e3a5f] mb-4 tracking-tight">
              Watch <span className="text-[#f9a825]">Online</span>
            </h2>

            {/* Decorative divider */}
            <div className="flex items-center justify-center gap-3 mb-5">
              <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#f9a825]" />
              <Radio className="w-4 h-4 text-[#f9a825]" />
              <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#f9a825]" />
            </div>

            <p className="text-gray-600 max-w-2xl mx-auto">
              Join us for live worship services or catch up on past sermons from our YouTube
              channel.
            </p>
          </motion.div>

          <YoutubeEmbed />
        </div>
      </section>

      <ContactSection />
    </div>
  );
}
