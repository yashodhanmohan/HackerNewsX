'use client';

import { HackerNewsComment, HackerNewsStory, StoryType } from '@/types/hackernews';
import { useCallback, useEffect, useState } from 'react';

interface UseHackerNewsReturn {
  stories: HackerNewsStory[];
  selectedStory: HackerNewsStory | null;
  comments: HackerNewsComment[];
  loading: boolean;
  commentsLoading: boolean;
  error: string | null;
  activeTab: StoryType;
  setActiveTab: (tab: StoryType) => void;
  selectStory: (story: HackerNewsStory) => void;
  clearSelection: () => void;
  refetchStories: () => void;
  refetchComments: () => void;
}

export function useHackerNews(): UseHackerNewsReturn {
  const [stories, setStories] = useState<HackerNewsStory[]>([]);
  const [selectedStory, setSelectedStory] = useState<HackerNewsStory | null>(null);
  const [comments, setComments] = useState<HackerNewsComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<StoryType>('top');

  const fetchStories = useCallback(async (type: StoryType) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/stories?type=${type}`, {
        headers: {
          'Cache-Control': 'no-cache',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to fetch ${type} stories`);
      }

      const data = await response.json();
      setStories(data);
    } catch (err) {
      console.error('Error fetching stories:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchComments = useCallback(async (storyId: number) => {
    setCommentsLoading(true);
    try {
      const response = await fetch(`/api/comments?id=${storyId}`, {
        headers: {
          'Cache-Control': 'no-cache',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch comments');
      }

      const data = await response.json();
      setComments(data);
    } catch (err) {
      console.error('Error fetching comments:', err);
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  }, []);

  const selectStory = useCallback((story: HackerNewsStory) => {
    setSelectedStory(story);
    fetchComments(story.id);
  }, [fetchComments]);

  const clearSelection = useCallback(() => {
    setSelectedStory(null);
    setComments([]);
  }, []);

  const handleTabChange = useCallback((type: StoryType) => {
    if (type === activeTab) return;
    setSelectedStory(null);
    setComments([]);
    setActiveTab(type);
  }, [activeTab]);

  const refetchStories = useCallback(() => {
    fetchStories(activeTab);
  }, [fetchStories, activeTab]);

  const refetchComments = useCallback(() => {
    if (selectedStory) {
      fetchComments(selectedStory.id);
    }
  }, [fetchComments, selectedStory]);

  // Initial load and tab changes
  useEffect(() => {
    fetchStories(activeTab);
  }, [activeTab, fetchStories]);

  return {
    stories,
    selectedStory,
    comments,
    loading,
    commentsLoading,
    error,
    activeTab,
    setActiveTab: handleTabChange,
    selectStory,
    clearSelection,
    refetchStories,
    refetchComments,
  };
}

export default useHackerNews;
