'use client';

import { useMemo, useCallback } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { StoryType } from '@/types/hackernews';
import { ErrorBoundary } from '@/components/error-boundary';
import useHackerNews from '@/hooks/use-hackernews';
import TabNavigation from '@/components/tab-navigation';
import StoryCard from '@/components/story-card';
import StoryDetail from '@/components/story-detail';
import LoadingSkeleton from '@/components/loading-skeleton';
import ErrorState from '@/components/error-state';
import ConnectionStatus from '@/components/connection-status';

export default function Home() {
  const {
    stories,
    selectedStory,
    comments,
    loading,
    commentsLoading,
    error,
    activeTab,
    connected,
    setActiveTab,
    selectStory,
    clearSelection,
    refetchStories,
  } = useHackerNews();

  const tabs = useMemo(() => [
    { id: 'top' as StoryType, label: 'Top' },
    { id: 'new' as StoryType, label: 'New' },
    { id: 'best' as StoryType, label: 'Best' },
  ], []);

  const handleTabChange = useCallback((type: StoryType) => {
    setActiveTab(type);
    clearSelection();
  }, [setActiveTab, clearSelection]);

  const handleStoryClick = useCallback((story: any) => {
    selectStory(story);
  }, [selectStory]);

  const handleRefresh = useCallback(() => {
    refetchStories();
  }, [refetchStories]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <div className="flex h-screen">
          {/* Left Panel - Stories */}
          <div className="flex-1 flex flex-col max-w-2xl">
            {/* Header */}
            <header className="border-b border-border p-4 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold">Hacker News</h1>
                  <p className="text-sm text-muted-foreground">Modern interface for tech stories</p>
                </div>
                <div className="flex items-center gap-3">
                  <ConnectionStatus
                    status={
                      loading ? 'connecting' :
                      connected ? 'connected' :
                      error ? 'error' : 'disconnected'
                    }
                    onRetry={error ? handleRefresh : undefined}
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleRefresh}
                    disabled={loading}
                    aria-label="Refresh stories"
                  >
                    <RefreshCw className={`h-[1.2rem] w-[1.2rem] transition-transform ${loading ? 'animate-spin' : ''}`} />
                  </Button>
                  <ThemeToggle />
                </div>
              </div>

              <TabNavigation
                activeTab={activeTab}
                onTabChange={handleTabChange}
                tabs={tabs}
              />
            </header>

            {/* Stories List - Independent Scrollable */}
            <div className="flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                {loading ? (
                  <LoadingSkeleton />
                ) : error ? (
                  <ErrorState
                    error={error}
                    onRetry={refetchStories}
                    title="Failed to load stories"
                  />
                ) : (
                  <div role="region" aria-label={`${activeTab} stories`}>
                    {stories.map((story, index) => (
                      <StoryCard
                        key={story.id}
                        story={story}
                        index={index}
                        isSelected={selectedStory?.id === story.id}
                        onClick={handleStoryClick}
                      />
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>

          {/* Right Panel - Comments - Full Height */}
          <div className="flex-1 border-l border-border flex flex-col h-full">
            <StoryDetail
              story={selectedStory}
              comments={comments}
              commentsLoading={commentsLoading}
            />
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}