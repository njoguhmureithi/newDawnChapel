'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, FileText, BookMarked } from 'lucide-react';

interface HeaderProps {
  onNavigate: (view: string) => void;
}

interface SubLink {
  label: string;
  target: string;
  icon: typeof FileText;
}

interface NavLinkDef {
  label: string;
  kind: 'view' | 'section';
  target: string;
  children?: SubLink[];
}

const navLinks: NavLinkDef[] = [
  { label: 'Home', kind: 'view', target: 'home' },
  { label: 'About Us', kind: 'section', target: 'about' },
  { label: 'Services', kind: 'section', target: 'services' },
  { label: 'Devotions', kind: 'view', target: 'devotions' },
  { label: 'Sermons', kind: 'view', target: 'sermons' },
  {
    label: 'Resources',
    kind: 'view',
    target: 'publications',
    children: [
      { label: 'Publications', target: 'publications', icon: FileText },
      { label: 'Books', target: 'books', icon: BookMarked },
    ],
  },
  { label: 'Events', kind: 'view', target: 'events' },
  { label: 'Giving', kind: 'view', target: 'giving' },
  { label: 'Contact', kind: 'section', target: 'contact' },
];

export default function Header({ onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const dropdownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const clearDropdownTimer = () => {
    if (dropdownTimer.current) {
      clearTimeout(dropdownTimer.current);
      dropdownTimer.current = null;
    }
  };

  const openDropdownFor = (label: string) => {
    clearDropdownTimer();
    setOpenDropdown(label);
  };

  const scheduleCloseDropdown = () => {
    clearDropdownTimer();
    dropdownTimer.current = setTimeout(() => setOpenDropdown(null), 120);
  };

  const handleLinkClick = (link: NavLinkDef) => {
    setMobileMenuOpen(false);
    setMobileExpanded(null);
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

  const handleSubLinkClick = (sub: SubLink) => {
    setMobileMenuOpen(false);
    setMobileExpanded(null);
    setOpenDropdown(null);
    onNavigate(sub.target);
  };

  const handleAdminClick = () => {
    setMobileMenuOpen(false);
    onNavigate('admin-dashboard');
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#1e3a5f] shadow-[0_8px_30px_rgba(0,0,0,0.25)]'
          : 'bg-gradient-to-b from-[#1e3a5f] to-[#1e3a5f]/95 backdrop-blur-md'
      }`}
    >
      {/* Gold accent line */}
      <div
        className={`absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#f9a825] to-transparent transition-opacity duration-500 ${
          scrolled ? 'opacity-100' : 'opacity-30'
        }`}
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo lockup */}
          <button
            onClick={() => handleLinkClick(navLinks[0])}
            className="flex items-center gap-3 group"
            aria-label="New Dawn Chapel — Home"
          >
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-[#f9a825]/30 blur-md group-hover:bg-[#f9a825]/50 transition-all" />
              <Image
                src="/images/logo.png"
                alt="New Dawn Chapel"
                width={56}
                height={56}
                className="relative rounded-full ring-2 ring-[#f9a825]/40 group-hover:ring-[#f9a825] transition-all"
              />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-base font-bold text-white tracking-wide">
                New Dawn Chapel
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#f9a825]/80 font-medium">
                Welcome Home
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-0.5"
            onMouseLeave={scheduleCloseDropdown}
          >
            {navLinks.map((link) => {
              const hasChildren = !!link.children;
              const isOpen = openDropdown === link.label;
              return (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => (hasChildren ? openDropdownFor(link.label) : undefined)}
                >
                  <button
                    onClick={() => handleLinkClick(link)}
                    className="relative px-3.5 py-2 text-sm font-medium text-white/85 hover:text-white rounded-md transition-colors group flex items-center gap-1"
                  >
                    {link.label}
                    {hasChildren && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#f9a825]' : 'text-white/50'
                        }`}
                      />
                    )}
                    {/* Animated underline */}
                    <span className="absolute -bottom-0.5 left-3.5 right-3.5 h-[2px] bg-[#f9a825] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
                  </button>

                  {/* Dropdown */}
                  <AnimatePresence>
                    {hasChildren && isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                        className="absolute top-full left-1/2 -translate-x-1/2 mt-1 min-w-[200px] bg-white rounded-xl shadow-2xl ring-1 ring-black/5 overflow-hidden"
                        onMouseEnter={clearDropdownTimer}
                        onMouseLeave={scheduleCloseDropdown}
                      >
                        {/* Dropdown arrow */}
                        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45 ring-1 ring-black/5" />
                        <div className="relative py-1.5">
                          {link.children!.map((sub) => {
                            const Icon = sub.icon;
                            return (
                              <button
                                key={sub.target}
                                onClick={() => handleSubLinkClick(sub)}
                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#1e3a5f] hover:text-white transition-colors text-left"
                              >
                                <div className="w-7 h-7 rounded-md bg-[#1e3a5f]/10 flex items-center justify-center group-hover:bg-[#f9a825]/20 transition-colors">
                                  <Icon className="w-3.5 h-3.5 text-[#1e3a5f]" />
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium">{sub.label}</p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-white hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden bg-[#1e3a5f] border-t border-white/10 overflow-hidden"
          >
            <nav className="max-w-[1280px] mx-auto px-4 py-3 flex flex-col gap-1 max-h-[calc(100vh-5rem)] overflow-y-auto">
              {navLinks.map((link) => {
                const hasChildren = !!link.children;
                const isExpanded = mobileExpanded === link.label;
                return (
                  <div key={link.label}>
                    <div className="flex items-stretch">
                      <button
                        onClick={() => handleLinkClick(link)}
                        className="flex-1 text-left px-4 py-3 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200 font-medium"
                      >
                        {link.label}
                      </button>
                      {hasChildren && (
                        <button
                          onClick={() =>
                            setMobileExpanded(isExpanded ? null : link.label)
                          }
                          className="px-4 py-3 text-white/60 hover:text-[#f9a825] hover:bg-white/10 rounded-lg transition-colors"
                          aria-label={`Expand ${link.label} submenu`}
                          aria-expanded={isExpanded}
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      )}
                    </div>
                    <AnimatePresence>
                      {hasChildren && isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden pl-4"
                        >
                          {link.children!.map((sub) => {
                            const Icon = sub.icon;
                            return (
                              <button
                                key={sub.target}
                                onClick={() => handleSubLinkClick(sub)}
                                className="w-full flex items-center gap-3 px-4 py-2.5 text-white/70 hover:text-[#f9a825] hover:bg-white/5 rounded-lg transition-all duration-200 text-sm"
                              >
                                <Icon className="w-4 h-4" />
                                {sub.label}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
              <div className="border-t border-white/10 mt-2 pt-2">
                <button
                  onClick={handleAdminClick}
                  className="w-full flex items-center gap-3 px-4 py-3 text-white/70 hover:text-[#f9a825] hover:bg-white/10 rounded-lg transition-all duration-200"
                >
                  <span className="font-medium">Admin</span>
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <Link href="/" className="sr-only">
        Home
      </Link>
    </header>
  );
}
