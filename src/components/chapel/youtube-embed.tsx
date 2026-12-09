'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Youtube, Radio, Play, ExternalLink, Calendar, User, Clock, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { useApiList, useApiSingle } from '@/lib/api-client';
import type { Sermon, YoutubeConfig } from '@/lib/types';

// Fallbacks until the seeded YoutubeConfig row provides real values.
const FALLBACK_CHANNEL_ID = 'UCtzDgRiQ1aMzxAfJL9k3Xgw';
const FALLBACK_CHANNEL_URL = 'https://www.youtube.com/@newdawnchapel';

type Tab = 'live' | 'recent';

export default function YoutubeEmbed() {
  // Channel config from the admin-managed settings row (seed provides defaults).
  const configQuery = useApiSingle<YoutubeConfig>('/api/youtube-config');
  const channelId = configQuery.data?.channelId || FALLBACK_CHANNEL_ID;
  const channelUrl = configQuery.data?.channelUrl || FALLBACK_CHANNEL_URL;
  const liveVideoId = configQuery.data?.liveVideoId || null;

  // Published sermons, newest first, power the Recent Videos tab.
  const sermonsQuery = useApiList<Sermon>('/api/sermons', { pageSize: 8 });
  const sermons = sermonsQuery.items;
  const [tab, setTab] = useState<Tab>('live');
  const [selectedSermonIndex, setSelectedSermonIndex] = useState(0);

  // Derive the (clamped) active index during render — no effect needed.
  const activeSermonIndex = sermons.length
    ? Math.min(selectedSermonIndex, sermons.length - 1)
    : 0;
  const activeSermon = sermons[activeSermonIndex];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100"
    >
      {/* Tabs header */}
      <div className="flex border-b border-gray-200 bg-gradient-to-r from-[#1e3a5f] to-[#2d5a87]">
        <button
          onClick={() => setTab('live')}
          className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 font-semibold text-sm transition-all relative ${
            tab === 'live' ? 'text-white' : 'text-white/60 hover:text-white/90'
          }`}
        >
          <Radio className="w-4 h-4" />
          Live Stream
          {tab === 'live' && (
            <motion.span
              layoutId="tab-underline"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#f9a825]"
            />
          )}
        </button>
        <button
          onClick={() => setTab('recent')}
          className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 font-semibold text-sm transition-all relative ${
            tab === 'recent' ? 'text-white' : 'text-white/60 hover:text-white/90'
          }`}
        >
          <Play className="w-4 h-4" />
          Recent Videos
          {tab === 'recent' && (
            <motion.span
              layoutId="tab-underline"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#f9a825]"
            />
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
        {/* Main player */}
        <div className="lg:col-span-2 p-4 sm:p-6">
          <div className="relative aspect-video bg-black rounded-xl overflow-hidden shadow-md group">
            <AnimatePresence mode="wait">
              {tab === 'live' ? (
                <motion.iframe
                  key="live"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  src={
                    liveVideoId
                      ? `https://www.youtube.com/embed/${liveVideoId}?autoplay=0&rel=0`
                      : `https://www.youtube.com/embed/live_stream?channel=${channelId}`
                  }
                  title="Live Stream"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : activeSermon ? (
                <motion.iframe
                  key={`sermon-${activeSermon.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  src={`https://www.youtube.com/embed/${activeSermon.youtubeId}?autoplay=0&rel=0`}
                  title={activeSermon.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center text-white/70"
                >
                  <Youtube className="w-16 h-16 mb-3 opacity-50" />
                  <p className="text-sm">No sermons available yet.</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Live badge overlay */}
            {tab === 'live' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 bg-red-600 rounded-md shadow-lg"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                </span>
                <span className="text-white text-xs font-bold uppercase tracking-wider">
                  Live
                </span>
              </motion.div>
            )}
          </div>

          {/* Now playing info (recent tab only) */}
          {tab === 'recent' && activeSermon && (
            <motion.div
              key={`info-${activeSermon.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-4 flex items-start justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-[#1e3a5f] text-lg line-clamp-2">
                  {activeSermon.title}
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mt-1.5">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#d4a574]" />
                    {activeSermon.speaker}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#d4a574]" />
                    {format(new Date(activeSermon.date), 'MMM d, yyyy')}
                  </span>
                  {activeSermon.duration && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#d4a574]" />
                      {activeSermon.duration}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Live tab description */}
          {tab === 'live' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 flex items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-bold text-[#1e3a5f] text-lg">
                  New Dawn Chapel Live
                </h3>
                <p className="text-sm text-gray-600 mt-0.5">
                  Streaming live from our main sanctuary
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 uppercase tracking-wider">Next Service</p>
                <p className="text-sm font-semibold text-[#1e3a5f]">Sunday 8:00 AM</p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Sidebar — Recent sermons list */}
        <div className="lg:col-span-1 bg-gradient-to-b from-[#faf8f5] to-white border-t lg:border-t-0 lg:border-l border-gray-100 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-[#1e3a5f] text-sm uppercase tracking-wider">
              {tab === 'live' ? 'Recent Sermons' : 'Up Next'}
            </h4>
            <span className="text-xs text-gray-400">{sermons.length} videos</span>
          </div>

          {sermonsQuery.loading ? (
            <div className="text-center py-8">
              <Radio className="w-8 h-8 text-[#1e3a5f] animate-pulse mx-auto mb-2" />
              <p className="text-xs text-gray-500">Loading sermons...</p>
            </div>
          ) : sermonsQuery.error ? (
            <div className="text-center py-8">
              <p className="text-xs text-red-500 mb-2">{sermonsQuery.error}</p>
              <button
                onClick={() => void sermonsQuery.refresh()}
                className="text-xs font-medium text-[#1e3a5f] hover:underline"
              >
                Try again
              </button>
            </div>
          ) : sermons.length === 0 ? (
            <div className="text-center py-8">
              <Youtube className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-500">No sermons yet.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[400px] lg:max-h-[500px] overflow-y-auto pr-1">
              {sermons.slice(0, 6).map((sermon, index) => {
                const isActive = tab === 'recent' && index === activeSermonIndex;
                return (
                  <motion.button
                    key={sermon.id}
                    initial={{ opacity: 0, x: 10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.25) }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setSelectedSermonIndex(index);
                      setTab('recent');
                    }}
                    className={`w-full flex items-start gap-3 p-2 rounded-lg transition-colors text-left ${
                      isActive
                        ? 'bg-[#1e3a5f]/10 ring-1 ring-[#f9a825]/40'
                        : 'hover:bg-white'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="relative w-24 h-14 flex-shrink-0 rounded overflow-hidden bg-[#1e3a5f]">
                      {sermon.thumbnailUrl ? (
                        <img
                          src={sermon.thumbnailUrl}
                          alt={sermon.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Play className="w-5 h-5 text-[#f9a825]/60" />
                        </div>
                      )}
                      {/* Duration badge */}
                      {sermon.duration && (
                        <span className="absolute bottom-0.5 right-0.5 px-1 py-0.5 bg-black/80 text-white text-[9px] font-medium rounded">
                          {sermon.duration}
                        </span>
                      )}
                      {/* Now playing indicator */}
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="absolute inset-0 bg-[#f9a825]/30 flex items-center justify-center"
                        >
                          <div className="w-7 h-7 rounded-full bg-[#f9a825] flex items-center justify-center">
                            <Play className="w-3.5 h-3.5 text-[#1e3a5f]" fill="currentColor" />
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* Title + meta */}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-xs font-semibold line-clamp-2 leading-snug ${
                          isActive ? 'text-[#1e3a5f]' : 'text-gray-800'
                        }`}
                      >
                        {sermon.title}
                      </p>
                      <p className="text-[10px] text-gray-500 mt-0.5 truncate">
                        {sermon.speaker}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {format(new Date(sermon.date), 'MMM d, yyyy')}
                      </p>
                    </div>

                    <ChevronRight
                      className={`w-3.5 h-3.5 flex-shrink-0 mt-1 transition-colors ${
                        isActive ? 'text-[#f9a825]' : 'text-gray-300'
                      }`}
                    />
                  </motion.button>
                );
              })}
            </div>
          )}

          {/* Visit channel CTA */}
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium text-sm transition-all hover:shadow-lg hover:shadow-red-500/30 group"
          >
            <Youtube className="w-4 h-4" />
            <span>Visit Our Channel</span>
            <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </motion.div>
  );
}
