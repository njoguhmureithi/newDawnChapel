'use client';

import { useEffect, useState } from 'react';

/**
 * Tracks `window.location.hash` and re-renders on change.
 * Returns the hash without the leading `#` (or empty string when there is none).
 */
export function useHashRoute(): string {
  const [hash, setHash] = useState<string>('');

  useEffect(() => {
    const read = () => setHash(window.location.hash.replace(/^#/, ''));
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  return hash;
}

export type ViewName =
  | 'home'
  | 'devotions'
  | 'sermons'
  | 'publications'
  | 'books'
  | 'events'
  | 'giving'
  | 'subscribe'
  | 'admin'
  | 'admin-dashboard';

const VIEW_HASHES: Record<string, ViewName> = {
  home: 'home',
  devotions: 'devotions',
  sermons: 'sermons',
  publications: 'publications',
  books: 'books',
  events: 'events',
  giving: 'giving',
  subscribe: 'subscribe',
  admin: 'admin',
  'admin-dashboard': 'admin-dashboard',
};

const SECTION_IDS = new Set(['about', 'services', 'contact', 'team', 'resources']);

/** Returns the view to render for the given hash. */
export function hashToView(hash: string): ViewName {
  const key = hash.split('?')[0].split('/')[0];
  if (VIEW_HASHES[key]) return VIEW_HASHES[key];
  // Section anchors (#about, #services, ...) and the empty hash both render the home view.
  return 'home';
}

/** Returns the in-page section id to scroll to (only when the hash is a section anchor). */
export function hashToSection(hash: string): string | null {
  const key = hash.split('?')[0].split('/')[0];
  if (SECTION_IDS.has(key)) return key;
  return null;
}

/**
 * Programmatically switch to a view by updating the URL hash.
 * Lives here (next to the hash hook) so any component can call it without
 * pulling in the ViewRouter (which would create a circular import).
 */
export function navigateTo(view: string): void {
  if (typeof window === 'undefined') return;
  const target = `#${view}`;
  if (window.location.hash === target) {
    // Same hash — re-dispatch so listeners still run.
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = target;
  }
}

/**
 * Tracks the optional sub-path id of a view hash (e.g. `#events/<id>`).
 * Used to derive deep-linked detail modals from the URL instead of
 * mirroring it in state. The initial read is deferred via queueMicrotask
 * to avoid a synchronous setState inside the effect.
 */
export function useHashSubId(prefix: string): string | null {
  const [subId, setSubId] = useState<string | null>(null);

  useEffect(() => {
    const read = () => {
      const hash = window.location.hash.replace(/^#/, '');
      const parts = hash.split('?')[0].split('/');
      setSubId(parts[0] === prefix && parts[1] ? parts[1] : null);
    };
    const initial = queueMicrotask(read);
    window.addEventListener('hashchange', read);
    return () => {
      window.removeEventListener('hashchange', read);
      void initial;
    };
  }, [prefix]);

  return subId;
}
