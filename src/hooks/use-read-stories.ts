'use client';

import { useCallback, useEffect, useState } from 'react';

const READ_STORIES_KEY = 'hackernews-read-stories';

interface UseReadStoriesReturn {
  readStoryIds: Set<number>;
  markAsRead: (storyId: number) => void;
  markAsUnread: (storyId: number) => void;
  isRead: (storyId: number) => boolean;
  clearAll: () => void;
  debugInfo: () => { totalRead: number; readIds: number[]; localStorage: string | null };
}

export function useReadStories(): UseReadStoriesReturn {
  const [readStoryIds, setReadStoryIds] = useState<Set<number>>(new Set());

  // Load read stories from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(READ_STORIES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setReadStoryIds(new Set(parsed));
        }
      }
    } catch (error) {
      console.error('Error loading read stories from localStorage:', error);
    }
  }, []);

  // Save to localStorage whenever readStoryIds changes
  useEffect(() => {
    try {
      localStorage.setItem(READ_STORIES_KEY, JSON.stringify(Array.from(readStoryIds)));
    } catch (error) {
      console.error('Error saving read stories to localStorage:', error);
    }
  }, [readStoryIds]);

  const markAsRead = useCallback((storyId: number) => {
    setReadStoryIds(prev => new Set([...prev, storyId]));
  }, []);

  const markAsUnread = useCallback((storyId: number) => {
    setReadStoryIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(storyId);
      return newSet;
    });
  }, []);

  const isRead = useCallback((storyId: number) => {
    return readStoryIds.has(storyId);
  }, [readStoryIds]);

  const clearAll = useCallback(() => {
    setReadStoryIds(new Set());
  }, []);

  // Debug function (can be removed in production)
  const debugInfo = useCallback(() => {
    return {
      totalRead: readStoryIds.size,
      readIds: Array.from(readStoryIds),
      localStorage: typeof window !== 'undefined' ? localStorage.getItem(READ_STORIES_KEY) : null,
    };
  }, [readStoryIds]);

  return {
    readStoryIds,
    markAsRead,
    markAsUnread,
    isRead,
    clearAll,
    debugInfo,
  };
}

export default useReadStories;
