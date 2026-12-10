'use client';

import { motion } from 'framer-motion';
import { BookOpen, ArrowRight, Quote } from 'lucide-react';

interface StatementOfFaithProps {
  onNavigate: (view: string) => void;
}

interface Belief {
  number: number;
  text: string;
  verse: string;
}

const beliefs: Belief[] = [
  {
    number: 1,
    text: "We believe that the Bible is God's infallible inspired word and is the foundational authority in matters of doctrine, lifestyle and pattern for Christian ministry.",
    verse: '2 Timothy 3:16',
  },
  {
    number: 2,
    text: 'We believe in the unity of the Holy Trinity, God the Father, the Son and the Holy Spirit.',
    verse: 'Matthew 28:19',
  },
  {
    number: 3,
    text: "We believe in God's eternal life, creation, revelation, redemption and final judgment.",
    verse: 'Romans 11:36',
  },
  {
    number: 4,
    text: "We believe in God's endowment, inspiration and operation of the Holy Spirit in believers today as in the early church.",
    verse: 'Acts 2:17',
  },
  {
    number: 5,
    text: "We believe all have sinned and fallen short of God's glory but there is redemption and reconciliation by grace through faith in Jesus Christ.",
    verse: 'Romans 3:23-24',
  },
  {
    number: 6,
    text: 'We believe in the resurrection of Jesus Christ, his second coming in person to judge and reward both the living and the dead.',
    verse: '1 Thess. 4:16-17',
  },
  {
    number: 7,
    text: 'We believe that Jesus Christ is the head of the one universal church which He matures through the ministry of the grace gifts of Eph 4:11.',
    verse: 'Colossians 1:18',
  },
  {
    number: 8,
    text: 'We believe that the Holy Spirit is moving in the world today to restore and mature the church in readiness for the consummation of this age.',
    verse: 'Acts 3:21',
  },
];

// Split into pairs for the 2-column compact grid
const pairs = [
  [beliefs[0], beliefs[1]],
  [beliefs[2], beliefs[3]],
  [beliefs[4], beliefs[5]],
  [beliefs[6], beliefs[7]],
];

export default function StatementOfFaith({ onNavigate }: StatementOfFaithProps) {
  return (
    <section className="relative py-16 bg-gradient-to-br from-[#1e3a5f] via-[#1e3a5f] to-[#15294a] overflow-hidden">
      {/* Decorative dot pattern */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Floating decorative orbs */}
      <motion.div
        aria-hidden
        className="absolute top-1/4 -left-24 w-64 h-64 rounded-full bg-[#f9a825]/15 blur-3xl pointer-events-none"
        animate={{ y: [0, -25, 0], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden
        className="absolute bottom-1/4 -right-24 w-72 h-72 rounded-full bg-[#f9a825]/10 blur-3xl pointer-events-none"
        animate={{ y: [0, 30, 0], opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
      />

      <div className="max-w-[1100px] mx-auto px-2 sm:px-4 relative">
        {/* Section header — compact */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-2.5 mb-3">
            <BookOpen className="w-6 h-6 sm:w-7 sm:h-7 text-[#f9a825]" />
            <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight">
              Statement of Faith
            </h2>
          </div>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#f9a825]" />
            <span className="w-1 h-1 rounded-full bg-[#f9a825]" />
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#f9a825]" />
          </div>
          <p className="text-white/60 max-w-xl mx-auto text-xs sm:text-sm">
            Eight foundational truths, woven together as one unbroken thread of faith.
          </p>
        </motion.div>

        {/* Foundation icon — small */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, type: 'spring', stiffness: 200 }}
          className="flex justify-center mb-1 relative z-10"
        >
          <div className="relative">
            <motion.div
              aria-hidden
              className="absolute inset-0 rounded-full bg-[#f9a825]/30"
              animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut' }}
            />
            <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#f9a825] to-[#ff8f00] flex items-center justify-center shadow-lg ring-4 ring-[#1e3a5f]">
              <BookOpen className="w-5 h-5 text-white" fill="currentColor" />
            </div>
          </div>
        </motion.div>

        {/* The Thread of Truth — compact 2-column grid with central spine */}
        <div className="relative">
          {/* Central spine line (desktop) */}
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[#f9a825]/70 via-[#f9a825]/30 to-[#f9a825]/50 origin-top"
          />
          {/* Left spine line (mobile) */}
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="md:hidden absolute left-[19px] top-0 bottom-0 w-[2px] bg-gradient-to-b from-[#f9a825]/70 via-[#f9a825]/30 to-[#f9a825]/50 origin-top"
          />

          {/* Belief pairs — 2 per row on desktop, 1 per row on mobile */}
          <div className="space-y-2.5">
            {pairs.map((pair, pairIndex) => (
              <div key={pairIndex} className="md:flex md:items-stretch md:gap-2">
                {/* Left card */}
                <BeliefCard belief={pair[0]} index={pairIndex * 2} align="left" />
                {/* Center node (desktop) */}
                <div className="hidden md:flex md:w-4 md:flex-shrink-0 md:items-center md:justify-center md:relative md:z-10">
                  {pair.map((_, i) => {
                    const beliefIndex = pairIndex * 2 + i;
                    return (
                      <motion.div
                        key={i}
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: beliefIndex * 0.08 + 0.2, type: 'spring', stiffness: 200 }}
                        className={i === 0 ? 'absolute top-3' : 'absolute bottom-3'}
                      >
                        <motion.div
                          aria-hidden
                          className="absolute inset-0 rounded-full bg-[#f9a825]/40"
                          animate={{ scale: [1, 1.6, 1], opacity: [0.4, 0, 0.4] }}
                          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut', delay: beliefIndex * 0.2 }}
                        />
                        <div className="relative w-2.5 h-2.5 rounded-full bg-[#f9a825] ring-[3px] ring-[#1e3a5f]" />
                      </motion.div>
                    );
                  })}
                </div>
                {/* Right card */}
                <BeliefCard belief={pair[1]} index={pairIndex * 2 + 1} align="right" />
              </div>
            ))}
          </div>
        </div>

        {/* CTA — compact */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="text-center mt-8"
        >
          <motion.button
            onClick={() => onNavigate('subscribe')}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 px-7 py-3 bg-white text-[#1e3a5f] rounded-xl font-bold text-sm hover:bg-[#f9a825] hover:text-white transition-all duration-300 shadow-xl"
          >
            <span>Join Our Family</span>
            <motion.span
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowRight className="w-4 h-4" />
            </motion.span>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}

/** Compact belief card component */
function BeliefCard({
  belief,
  index,
  align,
}: {
  belief: Belief;
  index: number;
  align: 'left' | 'right';
}) {
  return (
    <>
      {/* Desktop card */}
      <motion.div
        initial={{ opacity: 0, x: align === 'left' ? -20 : 20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4, delay: index * 0.04 }}
        whileHover={{ scale: 1.02 }}
        className={`group hidden md:block relative bg-white/5 hover:bg-white/10 backdrop-blur-sm rounded-lg p-3.5 border border-white/10 hover:border-[#f9a825]/40 transition-colors duration-300 md:flex-1 overflow-hidden ${
          align === 'left' ? 'md:text-right' : ''
        }`}
      >
        <div className={`flex items-start gap-2.5 ${align === 'left' ? 'md:flex-row-reverse' : ''}`}>
          <div className="flex-shrink-0 w-8 h-8 rounded-md bg-gradient-to-br from-[#f9a825] to-[#ff8f00] flex items-center justify-center shadow-md">
            <span className="text-xs font-bold text-[#1e3a5f]">{belief.number}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white/85 text-[13px] leading-relaxed">{belief.text}</p>
            <div className={`mt-1.5 inline-flex items-center gap-1 ${align === 'left' ? 'md:flex-row-reverse' : ''}`}>
              <BookOpen className="w-2.5 h-2.5 text-[#f9a825]" />
              <span className="text-[10px] font-semibold text-[#f9a825] uppercase tracking-wider">
                {belief.verse}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Mobile card */}
      <motion.div
        initial={{ opacity: 0, x: -15 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.35, delay: index * 0.04 }}
        className="md:hidden group relative bg-white/5 rounded-lg p-3 border border-white/10 hover:border-[#f9a825]/40 transition-colors ml-10"
      >
        <div className="flex items-start gap-2.5">
          <div className="flex-shrink-0 w-8 h-8 rounded-md bg-gradient-to-br from-[#f9a825] to-[#ff8f00] flex items-center justify-center shadow-md">
            <span className="text-xs font-bold text-[#1e3a5f]">{belief.number}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white/85 text-[13px] leading-relaxed">{belief.text}</p>
            <div className="mt-1 inline-flex items-center gap-1">
              <BookOpen className="w-2.5 h-2.5 text-[#f9a825]" />
              <span className="text-[10px] font-semibold text-[#f9a825] uppercase tracking-wider">
                {belief.verse}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Mobile node dot */}
      <motion.div
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.3, delay: index * 0.06 + 0.15 }}
        className="md:hidden absolute left-[15px] top-3 z-10"
      >
        <motion.div
          aria-hidden
          className="absolute inset-0 rounded-full bg-[#f9a825]/40"
          animate={{ scale: [1, 1.6, 1], opacity: [0.4, 0, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut', delay: index * 0.15 }}
        />
        <div className="relative w-2.5 h-2.5 rounded-full bg-[#f9a825] ring-[3px] ring-[#1e3a5f]" />
      </motion.div>
    </>
  );
}
