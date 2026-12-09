'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Paginated } from '@/lib/types';

/**
 * Thin client-side data layer that replaces the old localStorage-backed
 * Zustand content store. Views fetch from the REST API with explicit
 * loading / empty / error states and can refresh after mutations.
 */

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });
  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    // non-JSON response body
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    if (
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error: unknown }).error === 'string'
    ) {
      message = (payload as { error: string }).error;
    }
    throw new ApiError(message, res.status);
  }
  return payload as T;
}

export function useApiList<T>(
  path: string | null,
  params?: Record<string, string | number | undefined>,
) {
  const query = path ? buildQuery(params) : '';
  const [items, setItems] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(Boolean(path));
  const [error, setError] = useState<string | null>(null);
  const activeRef = useRef(true);

  const refresh = useCallback(async () => {
    if (!path) {
      setItems([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Paginated<T>>(`${path}${query}`);
      if (activeRef.current) {
        setItems(data.items);
        setTotal(data.total);
      }
    } catch (err) {
      if (activeRef.current) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
      }
    } finally {
      if (activeRef.current) setLoading(false);
    }
  }, [path, query]);

  useEffect(() => {
    activeRef.current = true;
    // Defer so the first setState happens outside the effect body
    // (react-hooks/set-state-in-effect).
    const deferred = Promise.resolve().then(() => {
      if (activeRef.current) void refresh();
    });
    return () => {
      activeRef.current = false;
      void deferred;
    };
  }, [refresh]);

  return { items, total, loading, error, refresh, setItems };
}

export function useApiSingle<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(Boolean(path));
  const [error, setError] = useState<string | null>(null);
  const activeRef = useRef(true);

  const refresh = useCallback(async () => {
    if (!path) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload = await apiFetch<T>(path);
      if (activeRef.current) setData(payload);
    } catch (err) {
      if (activeRef.current) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
      }
    } finally {
      if (activeRef.current) setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    activeRef.current = true;
    const deferred = Promise.resolve().then(() => {
      if (activeRef.current) void refresh();
    });
    return () => {
      activeRef.current = false;
      void deferred;
    };
  }, [refresh]);

  return { data, setData, loading, error, refresh };
}

function buildQuery(params?: Record<string, string | number | undefined>): string {
  if (!params) return '';
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}
