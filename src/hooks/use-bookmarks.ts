'use client';

import { useCallback, useEffect, useState } from 'react';

const BOOKMARKS_KEY = 'hackernews-bookmarks';

interface UseBookmarksReturn {
  bookmarkedIds: Set<number>;
  bookmarkStory: (storyId: number) => void;
  unbookmarkStory: (storyId: number) => void;
  toggleBookmark: (storyId: number) => void;
  isBookmarked: (storyId: number) => boolean;
  clearAll: () => void;
  debugInfo: () => { totalBookmarks: number; bookmarkedIds: number[]; localStorage: string | null };
}

export function useBookmarks(): UseBookmarksReturn {
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<number>>(new Set());

  // Load bookmarks from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(BOOKMARKS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setBookmarkedIds(new Set(parsed));
        }
      }
    } catch (error) {
      console.error('Error loading bookmarks from localStorage:', error);
    }
  }, []);

  // Save to localStorage whenever bookmarkedIds changes
  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(Array.from(bookmarkedIds)));
    } catch (error) {
      console.error('Error saving bookmarks to localStorage:', error);
    }
  }, [bookmarkedIds]);

  const bookmarkStory = useCallback((storyId: number) => {
    setBookmarkedIds(prev => new Set([...prev, storyId]));
  }, []);

  const unbookmarkStory = useCallback((storyId: number) => {
    setBookmarkedIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(storyId);
      return newSet;
    });
  }, []);

  const toggleBookmark = useCallback((storyId: number) => {
    setBookmarkedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(storyId)) {
        newSet.delete(storyId);
      } else {
        newSet.add(storyId);
      }
      return newSet;
    });
  }, []);

  const isBookmarked = useCallback((storyId: number) => {
    return bookmarkedIds.has(storyId);
  }, [bookmarkedIds]);

  const clearAll = useCallback(() => {
    setBookmarkedIds(new Set());
  }, []);

  // Debug function (can be removed in production)
  const debugInfo = useCallback(() => {
    return {
      totalBookmarks: bookmarkedIds.size,
      bookmarkedIds: Array.from(bookmarkedIds),
      localStorage: typeof window !== 'undefined' ? localStorage.getItem(BOOKMARKS_KEY) : null,
    };
  }, [bookmarkedIds]);

  return {
    bookmarkedIds,
    bookmarkStory,
    unbookmarkStory,
    toggleBookmark,
    isBookmarked,
    clearAll,
    debugInfo,
  };
}

export default useBookmarks;
