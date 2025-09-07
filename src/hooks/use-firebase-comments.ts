'use client';

import { HackerNewsComment } from '@/types/hackernews';
import { useCallback, useEffect, useState } from 'react';

interface UseFirebaseCommentsOptions {
  limit?: number;
  enabled?: boolean;
}

interface UseFirebaseCommentsReturn {
  comments: HackerNewsComment[];
  loading: boolean;
  error: string | null;
  connected: boolean;
  isTransitioning: boolean;
  refetch: () => Promise<void>;
}

export function useFirebaseComments(
  storyId: number,
  options: UseFirebaseCommentsOptions = {}
): UseFirebaseCommentsReturn {
  const { limit = 20, enabled = true } = options;

  const [comments, setComments] = useState<HackerNewsComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const fetchComments = useCallback(async () => {
    if (!enabled || !storyId || storyId === 0) {
      setComments([]);
      setLoading(false);
      setConnected(false);
      setIsTransitioning(false);
      return;
    }

    try {
      setIsTransitioning(true);
      setLoading(true);
      setError(null);

      // Clear existing comments when fetching new story
      setComments([]);

      // Use the optimized API route instead of individual Firebase calls
      const response = await fetch(`/api/comments?id=${storyId}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch comments: ${response.status}`);
      }

      const commentsData = await response.json();

      if (Array.isArray(commentsData)) {
        // Sort comments by time (oldest first)
        const sortedComments = commentsData.sort((a: HackerNewsComment, b: HackerNewsComment) => a.time - b.time);
        setComments(sortedComments);
      } else if (commentsData.error) {
        throw new Error(commentsData.error);
      } else {
        setComments([]);
      }

      setConnected(true);
      setLoading(false);
      setIsTransitioning(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch comments';
      setError(errorMessage);
      setComments([]);
      setLoading(false);
      setConnected(false);
      setIsTransitioning(false);
    }
  }, [storyId, enabled]);

  const refetch = useCallback(async () => {
    await fetchComments();
  }, [fetchComments]);

  // Fetch comments when storyId or enabled state changes
  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  return {
    comments,
    loading,
    error,
    connected,
    isTransitioning,
    refetch,
  };
}

export default useFirebaseComments;
