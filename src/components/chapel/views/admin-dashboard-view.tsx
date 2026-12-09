'use client';

import { useEffect, useState } from 'react';
import {
  Sun,
  BookOpen,
  Video,
  FileText,
  Calendar,
  Users,
  Youtube,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  ExternalLink,
  UserCog,
  TrendingUp,
  Plus,
  BookMarked,
} from 'lucide-react';
import { getSession, logout, type AdminSession } from '@/components/chapel/lib/admin-auth';
import { navigateTo } from '@/components/chapel/use-hash-route';
import { useContentStore } from '@/components/chapel/lib/content-store';

import DevotionsManager from '@/components/chapel/views/admin/devotions-manager';
import SermonsManager from '@/components/chapel/views/admin/sermons-manager';
import PublicationsManager from '@/components/chapel/views/admin/publications-manager';
import BooksManager from '@/components/chapel/views/admin/books-manager';
import EventsManager from '@/components/chapel/views/admin/events-manager';
import SubscribersManager from '@/components/chapel/views/admin/subscribers-manager';
import ComingSoon from '@/components/chapel/views/admin/coming-soon';

type AdminSection =
  | 'overview'
  | 'devotions'
  | 'sermons'
  | 'publications'
  | 'books'
  | 'events'
  | 'subscribers'
  | 'youtube'
  | 'admins';

interface NavItem {
  key: AdminSection;
  label: string;
  icon: typeof BookOpen;
}

const navItems: NavItem[] = [
  { key: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'devotions', label: 'Devotions', icon: BookOpen },
  { key: 'sermons', label: 'Sermons', icon: Video },
  { key: 'publications', label: 'Publications', icon: FileText },
  { key: 'books', label: 'Books', icon: BookMarked },
  { key: 'events', label: 'Events', icon: Calendar },
  { key: 'subscribers', label: 'Subscribers', icon: Users },
  { key: 'youtube', label: 'YouTube', icon: Youtube },
  { key: 'admins', label: 'Manage Admins', icon: UserCog },
];

interface AdminDashboardViewProps {
  onNavigate: (view: string) => void;
}

export default function AdminDashboardView({ onNavigate }: AdminDashboardViewProps) {
  const [session] = useState<AdminSession | null>(() => {
    if (typeof window === 'undefined') return null;
    return getSession();
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [section, setSection] = useState<AdminSection>('overview');
  // Incremented each time a quick-action button asks the manager to open its
  // create form. Managers watch this signal via useEffect.
  const [createSignal, setCreateSignal] = useState(0);

  // Live counts for the overview stats cards.
  const devotionsCount = useContentStore((s) => s.devotions.length);
  const sermonsCount = useContentStore((s) => s.sermons.length);
  const publicationsCount = useContentStore((s) => s.publications.length);
  const booksCount = useContentStore((s) => s.books.length);
  const eventsCount = useContentStore((s) => s.events.length);
  const subscribersCount = useContentStore((s) => s.subscribers.length);

  useEffect(() => {
    if (!session) {
      navigateTo('admin');
    }
  }, [session]);

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="w-8 h-8 border-4 border-[#1e3a5f] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const stats: { label: string; count: number; icon: typeof BookOpen; section: AdminSection; color: string }[] = [
    { label: 'Devotions', count: devotionsCount, icon: BookOpen, section: 'devotions', color: 'bg-blue-500' },
    { label: 'Sermons', count: sermonsCount, icon: Video, section: 'sermons', color: 'bg-purple-500' },
    { label: 'Publications', count: publicationsCount, icon: FileText, section: 'publications', color: 'bg-green-500' },
    { label: 'Books', count: booksCount, icon: BookMarked, section: 'books', color: 'bg-amber-600' },
    { label: 'Events', count: eventsCount, icon: Calendar, section: 'events', color: 'bg-orange-500' },
    { label: 'Subscribers', count: subscribersCount, icon: Users, section: 'subscribers', color: 'bg-pink-500' },
  ];

  const quickActions: { label: string; icon: typeof BookOpen; section: AdminSection }[] = [
    { label: 'Add Devotion', icon: BookOpen, section: 'devotions' },
    { label: 'Add Sermon', icon: Video, section: 'sermons' },
    { label: 'Add Publication', icon: FileText, section: 'publications' },
    { label: 'Add Book', icon: BookMarked, section: 'books' },
    { label: 'Add Event', icon: Calendar, section: 'events' },
  ];

  const handleLogout = () => {
    logout();
    navigateTo('admin');
  };

  const handleViewWebsite = () => {
    onNavigate('home');
  };

  const handleSidebarNav = (key: AdminSection) => {
    setSection(key);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Quick-action: switch section AND tell the manager to open its create form.
  const handleQuickAction = (key: AdminSection) => {
    setSection(key);
    setCreateSignal((n) => n + 1);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-100" style={{ paddingTop: '5rem' }}>
      {/* Mobile Header */}
      <div className="lg:hidden bg-[#1e3a5f] text-white p-4 flex items-center justify-between sticky top-20 z-30">
        <div className="flex items-center gap-2">
          <Sun className="w-6 h-6 text-[#f9a825]" />
          <span className="font-bold">Admin</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky top-20 lg:top-20 left-0 z-40 w-64 bg-[#1e3a5f] text-white h-[calc(100vh-5rem)] transform lg:transform-none transition-transform duration-200 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-6 border-b border-white/10 hidden lg:block">
            <div className="flex items-center gap-3">
              <Sun className="w-8 h-8 text-[#f9a825]" />
              <div>
                <h1 className="font-bold">New Dawn Chapel</h1>
                <p className="text-xs text-white/60">Admin Dashboard</p>
              </div>
            </div>
          </div>

          <nav className="p-4 space-y-1 max-h-[calc(100vh-20rem)] overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => handleSidebarNav(item.key)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10 bg-[#1e3a5f]">
            <div className="text-sm text-white/60 mb-3 truncate">{session.email}</div>
            <button
              onClick={handleViewWebsite}
              className="flex items-center gap-2 w-full px-4 py-2 mb-2 text-[#f9a825] hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <ExternalLink className="w-5 h-5" />
              <span>View Website</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full px-4 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-screen p-4 sm:p-6 lg:p-8">
          {section === 'overview' && (
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
                <p className="text-gray-600 mt-1">
                  Welcome to New Dawn Chapel admin dashboard, {session.name}
                </p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 mb-8">
                {stats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <button
                      key={stat.label}
                      onClick={() => handleSidebarNav(stat.section)}
                      className="text-left bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-4 sm:p-6"
                    >
                      <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 ${stat.color} rounded-lg flex items-center justify-center mb-3 sm:mb-4`}
                      >
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                      </div>
                      <p className="text-2xl sm:text-3xl font-bold text-gray-800">
                        {stat.count}
                      </p>
                      <p className="text-gray-600 text-xs sm:text-sm">{stat.label}</p>
                    </button>
                  );
                })}
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#1e3a5f]" />
                  Quick Actions
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  {quickActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={action.label}
                        onClick={() => handleQuickAction(action.section)}
                        className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#1e3a5f] hover:bg-gray-50 transition-colors text-center group"
                      >
                        <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-[#1e3a5f]/10 flex items-center justify-center group-hover:bg-[#1e3a5f] transition-colors">
                          {action.label.startsWith('Add') ? (
                            <Plus className="w-5 h-5 text-[#1e3a5f] group-hover:text-white" />
                          ) : (
                            <Icon className="w-5 h-5 text-[#1e3a5f] group-hover:text-white" />
                          )}
                        </div>
                        <span className="text-sm font-medium text-gray-700">{action.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reset notice */}
              <div className="bg-[#f4e4c1]/40 border border-[#f9a825]/30 rounded-xl p-4 text-sm text-[#1e3a5f]">
                <p className="font-medium mb-1">Preview note</p>
                <p>
                  All admin changes are saved in your browser&apos;s localStorage and reflected
                  instantly on the public site. Clearing site data or clicking the reset
                  button below restores the original sample content.
                </p>
                <button
                  onClick={() => {
                    if (
                      window.confirm(
                        'Reset all content back to the original seed data? This will undo every change you have made.',
                      )
                    ) {
                      useContentStore.getState().resetToSeed();
                    }
                  }}
                  className="mt-3 px-4 py-2 bg-white text-[#1e3a5f] rounded-lg hover:bg-[#f9a825] hover:text-white transition-colors text-sm font-medium border border-[#1e3a5f]/20"
                >
                  Reset content to seed
                </button>
              </div>
            </>
          )}

          {section === 'devotions' && (
            <DevotionsManager key={`dev-${createSignal}`} createSignal={createSignal} />
          )}
          {section === 'sermons' && (
            <SermonsManager key={`ser-${createSignal}`} createSignal={createSignal} />
          )}
          {section === 'publications' && (
            <PublicationsManager key={`pub-${createSignal}`} createSignal={createSignal} />
          )}
          {section === 'books' && (
            <BooksManager key={`book-${createSignal}`} createSignal={createSignal} />
          )}
          {section === 'events' && (
            <EventsManager key={`evt-${createSignal}`} createSignal={createSignal} />
          )}
          {section === 'subscribers' && <SubscribersManager />}
          {section === 'youtube' && (
            <ComingSoon
              title="YouTube Integration"
              icon="youtube"
              description="Configure your YouTube channel id and live-stream video id here so the public Watch Online section shows your latest broadcasts. The production admin dashboard writes these to the YoutubeConfig table."
            />
          )}
          {section === 'admins' && (
            <ComingSoon
              title="Manage Admins"
              icon="admins"
              description="Invite new administrators, reset passwords, and revoke access. The production admin dashboard uses NextAuth + bcrypt against the User table."
            />
          )}
        </main>
      </div>
    </div>
  );
}
