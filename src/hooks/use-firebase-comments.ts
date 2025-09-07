'use client';

import { database } from '@/lib/firebase';
import { HackerNewsComment } from '@/types/hackernews';
import { get, off, onValue, ref } from 'firebase/database';
import { useCallback, useEffect, useRef, useState } from 'react';

interface UseFirebaseCommentsOptions {
  limit?: number;
  enabled?: boolean;
}

interface UseFirebaseCommentsReturn {
  comments: HackerNewsComment[];
  loading: boolean;
  error: string | null;
  connected: boolean;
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

  // Track active subscriptions
  const subscriptionsRef = useRef<Map<number, any>>(new Map());
  const commentIdsRef = useRef<number[]>([]);

  const cleanupSubscriptions = useCallback(() => {
    subscriptionsRef.current.forEach((unsubscribe, commentId) => {
      try {
        const commentRef = ref(database, `v0/item/${commentId}`);
        off(commentRef, 'value', unsubscribe);
      } catch (err) {
        console.error(`Error unsubscribing from comment ${commentId}:`, err);
      }
    });
    subscriptionsRef.current.clear();
  }, []);

  const subscribeToComment = useCallback((commentId: number) => {
    if (subscriptionsRef.current.has(commentId)) return;

    try {
      const commentRef = ref(database, `v0/item/${commentId}`);

      const unsubscribe = onValue(
        commentRef,
        (snapshot) => {
          const commentData = snapshot.val();

          if (commentData && commentData.type === 'comment' && !commentData.deleted && !commentData.dead) {
            setComments(prevComments => {
              const existingIndex = prevComments.findIndex(c => c.id === commentId);
              const newComment = commentData as HackerNewsComment;

              if (existingIndex !== -1) {
                // Update existing comment
                const updatedComments = [...prevComments];
                updatedComments[existingIndex] = newComment;
                return updatedComments;
              } else {
                // Add new comment
                return [...prevComments, newComment].sort((a, b) => a.time - b.time);
              }
            });
          }
        },
        (error) => {
          console.error(`Error subscribing to comment ${commentId}:`, error);
          setError(`Failed to subscribe to comment ${commentId}`);
        }
      );

      subscriptionsRef.current.set(commentId, unsubscribe);
    } catch (err) {
      console.error(`Failed to subscribe to comment ${commentId}:`, err);
    }
  }, []);

  const fetchComments = useCallback(async () => {
    if (!storyId) return;

    try {
      setLoading(true);
      setError(null);

      // First, get the story to get comment IDs
      const storyRef = ref(database, `v0/item/${storyId}`);
      const storySnapshot = await get(storyRef);

      if (!storySnapshot.exists()) {
        throw new Error('Story not found');
      }

      const storyData = storySnapshot.val();

      if (!storyData.kids || storyData.kids.length === 0) {
        setComments([]);
        setLoading(false);
        setConnected(true);
        return;
      }

      const commentIds = storyData.kids.slice(0, limit);
      commentIdsRef.current = commentIds;

      // Subscribe to each comment
      commentIds.forEach(commentId => {
        subscribeToComment(commentId);
      });

      setConnected(true);
      setLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch comments';
      setError(errorMessage);
      setLoading(false);
      setConnected(false);
    }
  }, [storyId, limit, subscribeToComment]);

  const refetch = useCallback(async () => {
    cleanupSubscriptions();
    await fetchComments();
  }, [cleanupSubscriptions, fetchComments]);

  // Set up subscription to story for real-time comment updates
  useEffect(() => {
    if (!enabled || !storyId) return;

    const storyRef = ref(database, `v0/item/${storyId}`);

    const unsubscribeStory = onValue(
      storyRef,
      (snapshot) => {
        if (!snapshot.exists()) return;

        const storyData = snapshot.val();

        if (storyData.kids) {
          const newCommentIds = storyData.kids.slice(0, limit);

          // Check if comment list has changed
          const currentIds = commentIdsRef.current;
          const addedIds = newCommentIds.filter(id => !currentIds.includes(id));

          if (addedIds.length > 0) {
            commentIdsRef.current = newCommentIds;

            // Subscribe to new comments
            addedIds.forEach(commentId => {
              subscribeToComment(commentId);
            });
          }
        }
      },
      (error) => {
        console.error('Error subscribing to story for comments:', error);
        setError('Failed to subscribe to story updates');
      }
    );

    // Initial fetch
    fetchComments();

    return () => {
      off(storyRef, 'value', unsubscribeStory);
      cleanupSubscriptions();
    };
  }, [enabled, storyId, limit, fetchComments, subscribeToComment, cleanupSubscriptions]);

  return {
    comments,
    loading,
    error,
    connected,
    refetch,
  };
}

export default useFirebaseComments;
