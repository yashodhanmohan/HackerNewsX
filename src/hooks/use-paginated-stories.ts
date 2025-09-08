'use client';

import { HackerNewsStory } from '@/types/hackernews';
import { useCallback, useEffect, useRef, useState } from 'react';

interface PaginationInfo {
  offset: number;
  limit: number;
  hasMore: boolean;
  totalAvailable: number;
}

interface UsePaginatedStoriesOptions {
  initialLimit?: number;
  batchSize?: number;
  enabled?: boolean;
}

interface UsePaginatedStoriesReturn {
  stories: HackerNewsStory[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  pagination: PaginationInfo;
  loadMore: () => Promise<void>;
  refetch: () => Promise<void>;
  reset: () => void;
}

export function usePaginatedStories(
  storyType: string,
  options: UsePaginatedStoriesOptions = {}
): UsePaginatedStoriesReturn {
  const { initialLimit = 30, batchSize = 30, enabled = true } = options;

  const [stories, setStories] = useState<HackerNewsStory[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo>({
    offset: 0,
    limit: initialLimit,
    hasMore: true,
    totalAvailable: 0,
  });

  // Prevent duplicate requests
  const activeRequestsRef = useRef<Set<string>>(new Set());

  const fetchStories = useCallback(async (offset: number, limit: number, append = false): Promise<void> => {
    const requestKey = `${storyType}-${offset}-${limit}`;

    // Prevent duplicate requests
    if (activeRequestsRef.current.has(requestKey)) {
      console.log('Duplicate request prevented:', requestKey);
      return;
    }

    activeRequestsRef.current.add(requestKey);

    try {
      if (!append) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      const params = new URLSearchParams({
        type: storyType,
        offset: offset.toString(),
        limit: limit.toString(),
      });

      console.log('Making API request:', `/api/stories?${params}`);
      const response = await fetch(`/api/stories?${params}`, {
        headers: {
          'Cache-Control': 'no-cache',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const newStories: HackerNewsStory[] = await response.json();
      const totalAvailable = parseInt(response.headers.get('X-Total-Available') || '0');
      const hasMore = response.headers.get('X-Has-More') === 'true';

      setPagination({
        offset: offset + limit, // Use the requested limit, not actual returned stories
        limit,
        hasMore,
        totalAvailable,
      });

      setStories(prevStories => {
        if (!append) {
          return newStories;
        }
        // Avoid duplicates
        const existingIds = new Set(prevStories.map(s => s.id));
        const uniqueNewStories = newStories.filter(s => !existingIds.has(s.id));
        return [...prevStories, ...uniqueNewStories];
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch stories';
      setError(errorMessage);
      console.error('Error fetching stories:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      activeRequestsRef.current.delete(requestKey);
    }
  }, [storyType]);

  const loadMore = useCallback(async () => {
    if (!pagination.hasMore || loadingMore) {
      return;
    }

    console.log(`🔄 Loading more stories: offset ${pagination.offset} → ${pagination.offset + batchSize}`);
    await fetchStories(pagination.offset, batchSize, true);
  }, [pagination.hasMore, pagination.offset, batchSize, loadingMore, fetchStories]);

  const refetch = useCallback(async () => {
    await fetchStories(0, initialLimit, false);
  }, [initialLimit, fetchStories]);

  const reset = useCallback(() => {
    setStories([]);
    setError(null);
    setPagination({
      offset: 0,
      limit: initialLimit,
      hasMore: true,
      totalAvailable: 0,
    });
  }, [initialLimit]);

  // Initial load
  useEffect(() => {
    if (enabled && stories.length === 0) {
      fetchStories(0, initialLimit, false);
    }
  }, [enabled, stories.length, initialLimit, fetchStories]);

  // Reset when story type changes
  useEffect(() => {
    reset();
  }, [storyType, reset]);

  return {
    stories,
    loading,
    loadingMore,
    error,
    pagination,
    loadMore,
    refetch,
    reset,
  };
}

export default usePaginatedStories;
