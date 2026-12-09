'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight, ChevronDown } from 'lucide-react';

interface HeroCarouselProps {
  onNavigate: (view: string) => void;
}

interface Slide {
  image: string;
  title: string;
  description: string;
  buttonText: string;
  buttonView: string;
}

const slides: Slide[] = [
  {
    image: '/images/hero-1.jpg',
    title: 'A Family of GOD on the Face of Earth',
    description:
      'Alone we are a voice, but together we are a mighty force in the house of the LORD.',
    buttonText: 'Read Devotions',
    buttonView: 'devotions',
  },
  {
    image: '/images/hero-2.jpg',
    title: 'In Divine Partnership With GOD',
    description:
      'Alone we are a voice, but together we are a mighty force in the house of the LORD.',
    buttonText: 'Upcoming Events',
    buttonView: 'events',
  },
  {
    image: '/images/hero-3.jpg',
    title: 'Towards Exact Representation of GOD in Our Lives',
    description:
      'Alone we are a voice, but together we are a mighty force in the house of the LORD.',
    buttonText: 'Watch Sermons',
    buttonView: 'sermons',
  },
];

const SLIDE_DURATION = 6000;

export default function HeroCarousel({ onNavigate }: HeroCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, []);

  const goToSlide = (index: number) => setCurrentSlide(index);
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () =>
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  const slide = slides[currentSlide];

  return (
    <section className="relative h-screen min-h-[600px] overflow-hidden">
      {/* Background image layer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${slide.image})`,
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Multi-layer overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1e3a5f]/70 via-[#1e3a5f]/60 to-[#1e3a5f]/90" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#1e3a5f]/50 to-transparent" />
      {/* Radial gold accents */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, #f9a825 0%, transparent 40%), radial-gradient(circle at 80% 70%, #f9a825 0%, transparent 40%)',
        }}
      />
      {/* Subtle dot pattern */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Floating decorative orbs */}
      <motion.div
        aria-hidden
        className="absolute top-1/4 -left-20 w-64 h-64 rounded-full bg-[#f9a825]/15 blur-3xl pointer-events-none"
        animate={{ y: [0, -30, 0], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden
        className="absolute bottom-1/4 -right-20 w-80 h-80 rounded-full bg-[#f9a825]/10 blur-3xl pointer-events-none"
        animate={{ y: [0, 35, 0], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
      />

      {/* Top gradient fade for header readability */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/30 to-transparent pointer-events-none z-10" />

      {/* Content */}
      <div className="relative z-20 h-full flex items-center justify-center">
        <div className="text-center px-4 max-w-4xl mx-auto pt-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* Title */}
              <motion.h1
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.15, duration: 0.7, type: 'spring', stiffness: 80 }}
                className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white mb-5 leading-[1.05] tracking-tight drop-shadow-2xl"
              >
                {slide.title}
              </motion.h1>

              {/* Decorative divider */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="flex items-center justify-center gap-3 mb-5"
              >
                <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#f9a825]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#f9a825]" />
                <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#f9a825]" />
              </motion.div>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="text-lg md:text-xl text-white/85 mb-8 max-w-2xl mx-auto leading-relaxed"
              >
                {slide.description}
              </motion.p>

              {/* CTA buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.75, duration: 0.5 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-3"
              >
                <motion.button
                  onClick={() => onNavigate(slide.buttonView)}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#f9a825] to-[#ff8f00] text-[#1e3a5f] rounded-xl font-bold text-base hover:shadow-2xl hover:shadow-[#f9a825]/40 transition-all duration-300 relative overflow-hidden"
                >
                  {/* Shimmer effect */}
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    animate={{ translateX: ['0%', '250%'] }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      repeatDelay: 1.5,
                      ease: 'easeInOut',
                    }}
                  />
                  <span className="relative">{slide.buttonText}</span>
                  <motion.span
                    className="relative"
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <ArrowRight className="w-5 h-5" />
                  </motion.span>
                </motion.button>

                <motion.button
                  onClick={() => onNavigate('giving')}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 px-6 py-4 bg-white/10 backdrop-blur-sm border border-white/30 text-white rounded-xl font-medium hover:bg-white/20 transition-all duration-300"
                >
                  Give Online
                </motion.button>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation Arrows */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 z-30">
        <motion.button
          onClick={prevSlide}
          whileHover={{ scale: 1.1, x: -2 }}
          whileTap={{ scale: 0.95 }}
          className="w-11 h-11 bg-white/10 backdrop-blur-md hover:bg-white/20 border border-white/20 rounded-full flex items-center justify-center transition-colors"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </motion.button>
      </div>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-30">
        <motion.button
          onClick={nextSlide}
          whileHover={{ scale: 1.1, x: 2 }}
          whileTap={{ scale: 0.95 }}
          className="w-11 h-11 bg-white/10 backdrop-blur-md hover:bg-white/20 border border-white/20 rounded-full flex items-center justify-center transition-colors"
          aria-label="Next slide"
        >
          <ChevronRight className="w-5 h-5 text-white" />
        </motion.button>
      </div>

      {/* Slide counter + progress indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-4">
        {/* Progress bars */}
        <div className="flex items-center gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className="relative h-1 w-12 bg-white/20 rounded-full overflow-hidden transition-all duration-300"
              aria-label={`Go to slide ${index + 1}`}
            >
              {index === currentSlide ? (
                <motion.div
                  key={currentSlide}
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: SLIDE_DURATION / 1000, ease: 'linear' }}
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#f9a825] to-[#ff8f00] rounded-full"
                />
              ) : index < currentSlide ? (
                <div className="absolute inset-0 bg-white/40 rounded-full" />
              ) : null}
            </button>
          ))}
        </div>

        {/* Slide counter */}
        <div className="text-xs text-white/50 font-mono tracking-wider">
          <span className="text-white font-bold">
            {String(currentSlide + 1).padStart(2, '0')}
          </span>
          {' / '}
          {String(slides.length).padStart(2, '0')}
        </div>
      </div>

      {/* Scroll-down indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        className="absolute bottom-8 right-6 z-30 hidden lg:flex flex-col items-center gap-1 text-white/40"
      >
        <span className="text-[10px] uppercase tracking-[0.2em] writing-mode-vertical">Scroll</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </motion.div>
    </section>
  );
}
