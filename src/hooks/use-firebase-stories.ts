'use client';

import { database } from '@/lib/firebase';
import { HackerNewsStory } from '@/types/hackernews';
import { get, off, onValue, ref } from 'firebase/database';
import { useCallback, useEffect, useRef, useState } from 'react';

interface UseFirebaseStoriesOptions {
  limit?: number;
  enabled?: boolean;
}

interface UseFirebaseStoriesReturn {
  stories: HackerNewsStory[];
  loading: boolean;
  error: string | null;
  connected: boolean;
  refetch: () => Promise<void>;
}

export function useFirebaseStories(
  storyType: string,
  options: UseFirebaseStoriesOptions = {}
): UseFirebaseStoriesReturn {
  const { limit = 30, enabled = true } = options;

  const [stories, setStories] = useState<HackerNewsStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

  // Track active subscriptions
  const subscriptionsRef = useRef<Map<number, () => void>>(new Map());
  const storyIdsRef = useRef<number[]>([]);

  const cleanupSubscriptions = useCallback(() => {
    subscriptionsRef.current.forEach((unsubscribe, storyId) => {
      try {
        const storyRef = ref(database, `v0/item/${storyId}`);
        off(storyRef, 'value', unsubscribe);
      } catch (err) {
        console.error(`Error unsubscribing from story ${storyId}:`, err);
      }
    });
    subscriptionsRef.current.clear();
  }, []);

  const subscribeToStory = useCallback((storyId: number) => {
    if (subscriptionsRef.current.has(storyId)) return;

    try {
      const storyRef = ref(database, `v0/item/${storyId}`);

      const unsubscribe = onValue(
        storyRef,
        (snapshot) => {
          const storyData = snapshot.val();

          if (storyData && storyData.type === 'story' && !storyData.deleted && !storyData.dead) {
            setStories(prevStories => {
              const existingIndex = prevStories.findIndex(s => s.id === storyId);
              const newStory = storyData as HackerNewsStory;

              if (existingIndex !== -1) {
                // Update existing story
                const updatedStories = [...prevStories];
                updatedStories[existingIndex] = newStory;
                return updatedStories;
              } else {
                // Add new story if we have space
                if (prevStories.length < limit) {
                  return [...prevStories, newStory].sort((a, b) => b.score - a.score);
                }
                return prevStories;
              }
            });
          }
        },
        (error) => {
          console.error(`Error subscribing to story ${storyId}:`, error);
          setError(`Failed to subscribe to story ${storyId}`);
        }
      );

      subscriptionsRef.current.set(storyId, unsubscribe);
    } catch (err) {
      console.error(`Failed to subscribe to story ${storyId}:`, err);
    }
  }, [limit]);

  const fetchStoryIds = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const dbRef = ref(database, `v0/${storyType}stories`);
      const snapshot = await get(dbRef);

      if (!snapshot.exists()) {
        throw new Error(`No ${storyType} stories found`);
      }

      const storyIds = snapshot.val() as number[];
      storyIdsRef.current = storyIds.slice(0, limit);

      // Subscribe to each story
      storyIdsRef.current.forEach(storyId => {
        subscribeToStory(storyId);
      });

      setConnected(true);
      setLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch story IDs';
      setError(errorMessage);
      setLoading(false);
      setConnected(false);
    }
  }, [storyType, limit, subscribeToStory]);

  const refetch = useCallback(async () => {
    cleanupSubscriptions();
    await fetchStoryIds();
  }, [cleanupSubscriptions, fetchStoryIds]);

  // Set up initial subscription to story IDs
  useEffect(() => {
    if (!enabled) return;

    // Clear stories and cleanup previous subscriptions when story type changes
    cleanupSubscriptions();
    setStories([]);
    setLoading(true);
    setError(null);

    // Subscribe to story IDs list for real-time updates
    const dbStoryIdsRef = ref(database, `v0/${storyType}stories`);

    const unsubscribeIds = onValue(
      dbStoryIdsRef,
      (snapshot) => {
        if (!snapshot.exists()) return;

        const newStoryIds = snapshot.val() as number[];

        // Check if the list has changed
        const currentIds = storyIdsRef.current.slice(0, limit);
        const newIds = newStoryIds.slice(0, limit);

        if (JSON.stringify(currentIds) !== JSON.stringify(newIds)) {
          storyIdsRef.current = newIds;

          // Subscribe to new stories and unsubscribe from old ones
          const oldIds = currentIds.filter(id => !newIds.includes(id));
          const addedIds = newIds.filter(id => !currentIds.includes(id));

          // Unsubscribe from old stories
          oldIds.forEach(id => {
            const unsubscribe = subscriptionsRef.current.get(id);
            if (unsubscribe) {
              try {
                const storyRef = ref(database, `v0/item/${id}`);
                off(storyRef, 'value', unsubscribe);
                subscriptionsRef.current.delete(id);
              } catch (err) {
                console.error(`Error unsubscribing from old story ${id}:`, err);
              }
            }
          });

          // Subscribe to new stories
          addedIds.forEach(id => {
            subscribeToStory(id);
          });
        }
      },
      (error) => {
        console.error('Error subscribing to story IDs:', error);
        setError('Failed to subscribe to story list');
      }
    );

    // Initial fetch
    fetchStoryIds();

    return () => {
      off(dbStoryIdsRef, 'value', unsubscribeIds);
      cleanupSubscriptions();
    };
  }, [enabled, storyType, limit, fetchStoryIds, subscribeToStory, cleanupSubscriptions]);

  return {
    stories,
    loading,
    error,
    connected,
    refetch,
  };
}

export default useFirebaseStories;
