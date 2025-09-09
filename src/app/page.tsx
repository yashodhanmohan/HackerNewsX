'use client';

import { useMemo, useCallback, useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Pin, PinOff, TrendingUp, Clock, Trophy, HelpCircle, Eye, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { ThemeSwitcher } from '@/components/theme-switcher';
import { StoryType, HackerNewsStory } from '@/types/hackernews';
import { ErrorBoundary } from '@/components/error-boundary';
import useHackerNews from '@/hooks/use-hackernews';
import useBookmarks from '@/hooks/use-bookmarks';
import TabNavigation from '@/components/tab-navigation';
import StoryCard from '@/components/story-card';
import StoryDetail from '@/components/story-detail';
import LoadingSkeleton from '@/components/loading-skeleton';
import ErrorState from '@/components/error-state';
import ConnectionStatus from '@/components/connection-status';
import InfiniteScroll from '@/components/infinite-scroll';
import LoadMoreButton from '@/components/load-more-button';
import { analytics } from '@/lib/analytics';

export default function Home() {
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [scrollThreshold, setScrollThreshold] = useState(200);

  // Track app initialization
  useEffect(() => {
    analytics.trackAppLoad();
  }, []);

  // Adjust infinite scroll threshold based on viewport size
  useEffect(() => {
    const updateThreshold = () => {
      if (typeof window === 'undefined') return;
      setScrollThreshold(window.innerWidth < 768 ? 500 : 200);
    };
    updateThreshold();
    window.addEventListener('resize', updateThreshold);
    return () => window.removeEventListener('resize', updateThreshold);
  }, []);

  const {
    stories,
    selectedStory,
    loading,
    loadingMore,
    error,
    activeTab,
    connected,
    hasMoreStories,
    isRead,
    markAsUnread,
    setActiveTab,
    selectStory,
    clearSelection,
    loadMoreStories,
    refetchStories,
  } = useHackerNews();

  const handleLoadMoreStories = useCallback(() => {
    analytics.trackLoadMore(activeTab, stories.length);
    loadMoreStories();
  }, [loadMoreStories, activeTab, stories.length]);

  const {
    toggleBookmark,
    isBookmarked,
  } = useBookmarks();

  const tabs = useMemo(() => [
    { id: 'top' as StoryType, label: 'Top', icon: TrendingUp },
    { id: 'new' as StoryType, label: 'New', icon: Clock },
    { id: 'best' as StoryType, label: 'Best', icon: Trophy },
    { id: 'ask' as StoryType, label: 'Ask', icon: HelpCircle },
    { id: 'show' as StoryType, label: 'Show', icon: Eye },
  ], []);

  const filteredStories = useMemo(() => {
    if (showBookmarks) {
      return stories.filter(story => isBookmarked(story.id));
    }
    return stories;
  }, [stories, showBookmarks, isBookmarked]);

  const handleTabChange = useCallback((type: StoryType) => {
    analytics.trackTabChange(type, activeTab);
    setActiveTab(type);
    clearSelection();
    setShowBookmarks(false); // Reset to normal view when changing tabs
  }, [setActiveTab, clearSelection, activeTab]);

  const handleStoryClick = useCallback((story: HackerNewsStory) => {
    analytics.trackStorySelect(story.id, story.title, !!story.url);
    selectStory(story);
  }, [selectStory]);

  const handleToggleBookmarks = useCallback(() => {
    const newShowBookmarks = !showBookmarks;
    if (newShowBookmarks) {
      analytics.trackBookmarksView();
    }
    setShowBookmarks(newShowBookmarks);
    clearSelection();
  }, [clearSelection, showBookmarks]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <div className="flex h-screen flex-col md:flex-row">
          {/* Left Panel - Stories */}
          <div className="flex-1 flex flex-col md:max-w-2xl w-full">
            {/* Header */}
            <header className="border-b border-border p-4 flex-shrink-0 sticky top-0 z-20 bg-background">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold">Hacker News</h1>
                  <p className="text-sm text-muted-foreground">A read-only version of Hacker News with a slightly modern UI.</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="hidden md:block">
                    <ConnectionStatus
                      status={
                        loading ? 'connecting' :
                        connected ? 'connected' :
                        error ? 'error' : 'disconnected'
                      }
                      onRetry={error ? refetchStories : undefined}
                    />
                  </div>
                  <Button
                    variant={showBookmarks ? "default" : "outline"}
                    size="icon"
                    onClick={handleToggleBookmarks}
                    aria-label={showBookmarks ? "Show all stories" : "Show bookmarked stories"}
                  >
                    {showBookmarks ? (
                      <PinOff className="h-[1.2rem] w-[1.2rem]" />
                    ) : (
                      <Pin className="h-[1.2rem] w-[1.2rem]" />
                    )}
                  </Button>
                  <div className="hidden md:block">
                    <ThemeSwitcher />
                  </div>
                  <ThemeToggle />
                </div>
              </div>

              {!showBookmarks && (
                <div className="mt-4 -mx-4 px-4 md:mx-0 md:px-0 overflow-x-auto no-scrollbar">
                  <TabNavigation
                    activeTab={activeTab}
                    onTabChange={handleTabChange}
                    tabs={tabs}
                  />
                </div>
              )}
            </header>

            {/* Stories List - Independent Scrollable */}
            <div className="flex-1 overflow-hidden">
              {loading ? (
                <LoadingSkeleton />
              ) : error ? (
                <ErrorState
                  error={error}
                  onRetry={refetchStories}
                  title="Failed to load stories"
                />
              ) : (
                <>
                  {/* Mobile: native scroll container */}
                  <div className="md:hidden h-full overflow-y-auto">
                    <InfiniteScroll
                      hasMore={hasMoreStories && !showBookmarks}
                      loading={loadingMore}
                      onLoadMore={handleLoadMoreStories}
                      threshold={scrollThreshold}
                      className="h-full"
                    >
                      <div role="region" aria-label={showBookmarks ? "Bookmarked stories" : `${activeTab} stories`}>
                        {filteredStories.map((story, index) => (
                          <StoryCard
                            key={story.id}
                            story={story}
                            index={showBookmarks ? index + 1 : index}
                            isSelected={selectedStory?.id === story.id}
                            isRead={isRead(story.id)}
                            isBookmarked={isBookmarked(story.id)}
                            onClick={handleStoryClick}
                            onMarkAsUnread={markAsUnread}
                            onToggleBookmark={toggleBookmark}
                          />
                        ))}

                        {/* Load More Button as fallback */}
                        {!showBookmarks && (
                          <LoadMoreButton
                            hasMore={hasMoreStories}
                            loading={loadingMore}
                            onLoadMore={handleLoadMoreStories}
                            showDebugInfo={true}
                          />
                        )}
                      </div>
                    </InfiniteScroll>
                  </div>

                  {/* Desktop: ScrollArea */}
                  <div className="hidden md:block h-full">
                    <InfiniteScroll
                      hasMore={hasMoreStories && !showBookmarks}
                      loading={loadingMore}
                      onLoadMore={handleLoadMoreStories}
                      threshold={scrollThreshold}
                      className="h-full"
                    >
                      <ScrollArea className="h-full">
                        <div role="region" aria-label={showBookmarks ? "Bookmarked stories" : `${activeTab} stories`}>
                          {filteredStories.map((story, index) => (
                            <StoryCard
                              key={story.id}
                              story={story}
                              index={showBookmarks ? index + 1 : index}
                              isSelected={selectedStory?.id === story.id}
                              isRead={isRead(story.id)}
                              isBookmarked={isBookmarked(story.id)}
                              onClick={handleStoryClick}
                              onMarkAsUnread={markAsUnread}
                              onToggleBookmark={toggleBookmark}
                            />
                          ))}

                          {/* Load More Button as fallback */}
                          {!showBookmarks && (
                            <LoadMoreButton
                              hasMore={hasMoreStories}
                              loading={loadingMore}
                              onLoadMore={handleLoadMoreStories}
                              showDebugInfo={true}
                            />
                          )}
                        </div>
                      </ScrollArea>
                    </InfiniteScroll>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Panel - Comments - Full Height (desktop) */}
          <div className="hidden md:flex flex-1 border-l border-border flex-col h-full">
            <StoryDetail
              key={selectedStory?.id || 'no-story'}
              story={selectedStory}
              isBookmarked={selectedStory ? isBookmarked(selectedStory.id) : false}
              onToggleBookmark={selectedStory ? () => toggleBookmark(selectedStory.id) : undefined}
            />
          </div>
        </div>

        {/* Mobile Story Detail Overlay */}
        {selectedStory && (
          <div className="md:hidden fixed inset-0 z-40 bg-background pb-[env(safe-area-inset-bottom)] pt-14">
            <div className="absolute left-2 top-2 z-50">
              <Button variant="outline" size="icon" onClick={clearSelection} aria-label="Back to stories">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </div>
            <StoryDetail
              key={`mobile-${selectedStory.id}`}
              story={selectedStory}
              isBookmarked={isBookmarked(selectedStory.id)}
              onToggleBookmark={() => toggleBookmark(selectedStory.id)}
            />
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}