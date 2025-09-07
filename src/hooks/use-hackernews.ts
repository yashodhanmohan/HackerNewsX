'use client';

import { HackerNewsComment, HackerNewsStory, StoryType } from '@/types/hackernews';
import { useCallback, useState } from 'react';
import { useFirebaseComments } from './use-firebase-comments';
import { useFirebaseStories } from './use-firebase-stories';
import { useReadStories } from './use-read-stories';

interface UseHackerNewsReturn {
  stories: HackerNewsStory[];
  selectedStory: HackerNewsStory | null;
  comments: HackerNewsComment[];
  loading: boolean;
  commentsLoading: boolean;
  commentsTransitioning: boolean;
  error: string | null;
  activeTab: StoryType;
  connected: boolean;
  isRead: (storyId: number) => boolean;
  markAsRead: (storyId: number) => void;
  markAsUnread: (storyId: number) => void;
  setActiveTab: (tab: StoryType) => void;
  selectStory: (story: HackerNewsStory) => void;
  clearSelection: () => void;
  refetchStories: () => void;
  refetchComments: () => void;
}

export function useHackerNews(): UseHackerNewsReturn {
  const [selectedStory, setSelectedStory] = useState<HackerNewsStory | null>(null);
  const [activeTab, setActiveTab] = useState<StoryType>('top');

  // Read stories state management
  const { isRead, markAsRead, markAsUnread } = useReadStories();

  // Firebase subscriptions for stories
  const {
    stories,
    loading,
    error: storiesError,
    connected: storiesConnected,
    refetch: refetchStoriesData,
  } = useFirebaseStories(activeTab, {
    limit: 30,
    enabled: true,
  });

  // Firebase subscriptions for comments
  const {
    comments,
    loading: commentsLoading,
    error: commentsError,
    connected: commentsConnected,
    isTransitioning: commentsTransitioning,
    refetch: refetchCommentsData,
  } = useFirebaseComments(selectedStory?.id || 0, {
    limit: 20,
    enabled: !!selectedStory,
  });

  // Combine connection status
  const connected = storiesConnected && (!selectedStory || commentsConnected);

  // Combine errors
  const error = storiesError || commentsError;

  const selectStory = useCallback((story: HackerNewsStory) => {
    setSelectedStory(story);
    // Mark story as read when selected
    markAsRead(story.id);
  }, [markAsRead]);

  const clearSelection = useCallback(() => {
    setSelectedStory(null);
  }, []);

  const handleTabChange = useCallback((type: StoryType) => {
    if (type === activeTab) return;
    setSelectedStory(null);
    setActiveTab(type);
  }, [activeTab]);

  const refetchStories = useCallback(() => {
    refetchStoriesData();
  }, [refetchStoriesData]);

  const refetchComments = useCallback(() => {
    if (selectedStory) {
      refetchCommentsData();
    }
  }, [refetchCommentsData, selectedStory]);

  return {
    stories,
    selectedStory,
    comments,
    loading,
    commentsLoading,
    commentsTransitioning,
    error,
    activeTab,
    connected,
    isRead,
    markAsRead,
    markAsUnread,
    setActiveTab: handleTabChange,
    selectStory,
    clearSelection,
    refetchStories,
    refetchComments,
  };
}

export default useHackerNews;
