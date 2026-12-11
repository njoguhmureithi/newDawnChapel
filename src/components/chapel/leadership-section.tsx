'use client';

import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

interface Pastor {
  id: string;
  name: string;
  department: string;
  description: string;
  initials: string;
  monogram: string;
  imageUrl?: string;
}

const pastors: Pastor[] = [
  {
    id: '1',
    name: 'Daniel Mararo Kimani',
    department: 'Senior Pastor',
    description:
      'Pastor Daniel Mararo Kimani is the founding and senior pastor of New Dawn Chapel. With a deep passion for the Word of God and a heart for shepherding, he leads the congregation with wisdom, integrity and unwavering faith. His prophetic teaching ministry has impacted many lives, drawing people closer to Christ and empowering them to walk in their God-given purpose.',
    initials: 'DM',
    monogram: 'D',
    imageUrl: '/images/pastor-daniel-mararo.jpg',
  },
  {
    id: '2',
    name: 'Mary Waithera Mararo',
    department: 'Senior Pastor',
    description:
      'Pastor Mary Waithera Mararo co-leads New Dawn Chapel alongside her husband with grace, compassion and a powerful anointing. She is deeply devoted to prayer, mentorship and nurturing the spiritual growth of the church family. Her ministry of encouragement and intercession has been a cornerstone in building a warm, loving and Spirit-filled community at New Dawn Chapel.',
    initials: 'MW',
    monogram: 'M',
    imageUrl: '/images/pastor-mary-waithera.jpg',
  },
];

export default function LeadershipSection() {
  return (
    <section id="team" className="relative py-24 bg-gradient-to-b from-[#faf8f5] via-white to-[#faf8f5] overflow-hidden">
      {/* Decorative background pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #1e3a5f 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Floating gold orbs */}
      <div className="absolute top-1/4 -left-32 w-64 h-64 rounded-full bg-[#f9a825]/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-80 h-80 rounded-full bg-[#1e3a5f]/10 blur-3xl pointer-events-none" />

      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 relative">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-[#1e3a5f] mb-4 tracking-tight">
            Our Senior Pastors
          </h2>
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#f9a825]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#f9a825]" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#f9a825]" />
          </div>
          <p className="text-gray-600 mt-5 max-w-xl mx-auto">
            Meet the shepherds of New Dawn Chapel &mdash; called, equipped, and devoted to
            the flock God has entrusted to them.
          </p>
        </motion.div>

        {/* Pastors — alternating magazine layout */}
        <div className="space-y-20">
          {pastors.map((pastor, index) => {
            const reversed = index % 2 === 1;
            return (
              <motion.article
                key={pastor.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: index * 0.1 }}
                className={`grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center ${
                  reversed ? 'md:[direction:rtl]' : ''
                }`}
              >
                {/* Portrait */}
                <div className="md:col-span-5 [direction:ltr]">
                  <div className="relative mx-auto md:mx-0 max-w-sm">
                    {/* Decorative offset frame */}
                    <div
                      className={`absolute -inset-3 rounded-2xl ${
                        reversed
                          ? 'bg-gradient-to-br from-[#f9a825]/30 to-[#f9a825]/5'
                          : 'bg-gradient-to-br from-[#1e3a5f]/20 to-[#f9a825]/10'
                      } rotate-2`}
                    />
                    <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-[#1e3a5f] via-[#2d5a87] to-[#f9a825] opacity-90" />

                    {/* Portrait frame */}
                    <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gradient-to-br from-[#1e3a5f] to-[#2d5a87]">
                      {pastor.imageUrl ? (
                        <img
                          src={pastor.imageUrl}
                          alt={`Portrait of ${pastor.name}`}
                          className="absolute inset-0 w-full h-full object-cover object-top"
                          loading="lazy"
                        />
                      ) : (
                        /* Monogram fallback — shown until a photo is uploaded. */
                        <div className="absolute inset-0 flex items-center justify-center">
                          <motion.span
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: index * 0.1 + 0.2 }}
                            className="text-[14rem] leading-none font-bold text-[#f9a825]/15 select-none"
                          >
                            {pastor.monogram}
                          </motion.span>
                        </div>
                      )}
                      {/* Subtle overlay grid */}
                      <div
                        className="absolute inset-0 opacity-10"
                        style={{
                          backgroundImage:
                            'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)',
                          backgroundSize: '40px 40px',
                        }}
                      />
                      {/* Vignette */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      {/* Name plate */}
                      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
                        <p className="text-white text-xs uppercase tracking-[0.2em] font-semibold">
                          {pastor.department}
                        </p>
                      </div>
                    </div>

                    {/* Floating quote badge */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 + 0.4 }}
                      className={`absolute -top-4 ${
                        reversed ? '-left-4' : '-right-4'
                      } w-12 h-12 rounded-full bg-[#f9a825] flex items-center justify-center shadow-xl ring-4 ring-white`}
                    >
                      <Quote className="w-5 h-5 text-[#1e3a5f]" />
                    </motion.div>
                  </div>
                </div>

                {/* Bio */}
                <div className="md:col-span-7 [direction:ltr]">
                  <motion.div
                    initial={{ opacity: 0, x: reversed ? 20 : -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.6, delay: index * 0.1 + 0.15 }}
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#f9a825] mb-3">
                      Senior Pastor
                    </p>
                    <h3 className="text-2xl md:text-4xl font-bold text-[#1e3a5f] mb-5 leading-tight">
                      {pastor.name}
                    </h3>
                    <div className="flex items-center gap-2 mb-6">
                      <span className="h-px w-8 bg-[#f9a825]" />
                      <span className="text-sm text-gray-500 italic">
                        Shepherd &middot; Teacher &middot; Intercessor
                      </span>
                    </div>
                    <p className="text-gray-700 leading-relaxed text-base md:text-lg">
                      {pastor.description}
                    </p>
                  </motion.div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Closing verse */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mt-20 max-w-2xl mx-auto"
        >
          <div className="inline-block px-6 py-4 bg-white rounded-2xl shadow-sm border border-[#f9a825]/20">
            <p className="text-gray-700 italic mb-2">
              &ldquo;So now, brethren, I commend you to God and to the word of His grace,
              which is able to build you up and give you an inheritance among all those who
              are sanctified.&rdquo;
            </p>
            <p className="text-sm font-semibold text-[#f9a825]">&mdash; Acts 20:32</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
