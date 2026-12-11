'use client';

import { useEffect, useCallback } from 'react';
import {
  useHashRoute,
  hashToView,
  hashToSection,
  navigateTo,
} from '@/components/chapel/use-hash-route';
import { syncFromApi } from '@/components/chapel/lib/content-store';

import Header from '@/components/chapel/header';
import Footer from '@/components/chapel/footer';
import HomeView from '@/components/chapel/views/home-view';
import DevotionsView from '@/components/chapel/views/devotions-view';
import SermonsView from '@/components/chapel/views/sermons-view';
import PublicationsView from '@/components/chapel/views/publications-view';
import BooksView from '@/components/chapel/views/books-view';
import EventsView from '@/components/chapel/views/events-view';
import GivingView from '@/components/chapel/views/giving-view';
import SubscribeView from '@/components/chapel/views/subscribe-view';
import AdminLoginView from '@/components/chapel/views/admin-login-view';
import AdminDashboardView from '@/components/chapel/views/admin-dashboard-view';

export { navigateTo };

export default function ViewRouter() {
  const hash = useHashRoute();
  const view = hashToView(hash);
  const section = hashToSection(hash);

  const onNavigate = useCallback((v: string) => {
    navigateTo(v);
  }, []);

  // On first mount, pull the latest content from the /api/* routes so that
  // data an admin saved on another device (or directly to the database) shows
  // up. syncFromApi never throws and never wipes existing seed/localStorage
  // data — it only overwrites a slice when the API returns a non-empty array.
  useEffect(() => {
    void syncFromApi();
  }, []);

  // Handle scroll behaviour every time the hash / view changes:
  //  - in-page section anchors on the home view → smooth-scroll to the element
  //  - switching to a distinct view → jump to the top so the page header is visible
  useEffect(() => {
    // Defer one frame so the new view is in the DOM before we try to scroll.
    const id = window.requestAnimationFrame(() => {
      if (view === 'home' && section) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 80; // fixed header offset
          window.scrollTo({ top, behavior: 'smooth' });
          return;
        }
      }
      if (view === 'home' && !section) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      // Non-home view — push to top, account for fixed header (80px).
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [view, section]);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5]">
      <Header onNavigate={onNavigate} />
      <main className="flex-1">
        {view === 'home' && <HomeView onNavigate={onNavigate} />}
        {view === 'devotions' && <DevotionsView onNavigate={onNavigate} />}
        {view === 'sermons' && <SermonsView />}
        {view === 'publications' && <PublicationsView />}
        {view === 'books' && <BooksView />}
        {view === 'events' && <EventsView onNavigate={onNavigate} />}
        {view === 'giving' && <GivingView />}
        {view === 'subscribe' && <SubscribeView />}
        {view === 'admin' && <AdminLoginView onNavigate={onNavigate} />}
        {view === 'admin-dashboard' && <AdminDashboardView onNavigate={onNavigate} />}
      </main>
      <Footer onNavigate={onNavigate} />
    </div>
  );
}
