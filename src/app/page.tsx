'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ThemeToggle } from '@/components/theme-toggle';
import { HackerNewsStory, HackerNewsComment, StoryType } from '@/types/hackernews';

export default function Home() {
  const [stories, setStories] = useState<HackerNewsStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<StoryType>('top');
  const [selectedStory, setSelectedStory] = useState<HackerNewsStory | null>(null);
  const [comments, setComments] = useState<HackerNewsComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right');
  const [commentsAnimating, setCommentsAnimating] = useState(false);

  const fetchStories = async (type: StoryType) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/stories?type=${type}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch stories');
      }
      const data = await response.json();
      setStories(data);
    } catch (error) {
      console.error('Error fetching stories:', error);
      setError(error instanceof Error ? error.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async (storyId: number) => {
    setCommentsLoading(true);
    try {
      const response = await fetch(`/api/comments?id=${storyId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch comments');
      }
      const data = await response.json();
      setComments(data);
    } catch (error) {
      console.error('Error fetching comments:', error);
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleStoryClick = (story: HackerNewsStory) => {
    setCommentsAnimating(true);
    setSelectedStory(story);
    fetchComments(story.id);
    
    // Reset animation state after animation completes
    setTimeout(() => {
      setCommentsAnimating(false);
    }, 300);
  };

  const handleTabChange = (type: StoryType) => {
    if (type === activeTab) return;
    
    // Determine slide direction based on tab order
    const tabOrder = ['top', 'new', 'best'];
    const currentIndex = tabOrder.indexOf(activeTab);
    const newIndex = tabOrder.indexOf(type);
    
    setSlideDirection(newIndex > currentIndex ? 'right' : 'left');
    setIsTransitioning(true);
    setSelectedStory(null);
    setComments([]);
    
    // Add a delay to match the animation duration (300ms)
    setTimeout(() => {
      setActiveTab(type);
      setIsTransitioning(false);
    }, 300);
  };

  useEffect(() => {
    fetchStories(activeTab);
  }, [activeTab]);

  const formatTime = (timestamp: number) => {
    const now = Date.now() / 1000;
    const diff = now - timestamp;
    
    if (diff < 3600) {
      return `${Math.floor(diff / 60)}m ago`;
    } else if (diff < 86400) {
      return `${Math.floor(diff / 3600)}h ago`;
    } else {
      return `${Math.floor(diff / 86400)}d ago`;
    }
  };

  const getDomain = (url?: string) => {
    if (!url) return '';
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return '';
    }
  };

  const StoryCard = ({ story, index }: { story: HackerNewsStory; index: number }) => (
    <div 
      className={`p-4 border-b border-border hover:bg-muted/50 cursor-pointer transition-colors ${
        selectedStory?.id === story.id ? 'bg-muted' : ''
      }`}
      onClick={() => handleStoryClick(story)}
    >
      <div className="flex items-start gap-3">
        <Badge variant="secondary" className="shrink-0 mt-1 text-xs">
          {index + 1}
        </Badge>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium leading-tight mb-1 line-clamp-2">
            {story.title}
          </h3>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{story.score} points</span>
            <span>•</span>
            <span>by {story.by}</span>
            <span>•</span>
            <span>{formatTime(story.time)}</span>
            {story.descendants > 0 && (
              <>
                <span>•</span>
                <span>{story.descendants} comments</span>
              </>
            )}
            {story.url && (
              <>
                <span>•</span>
                <span className="text-orange-600">{getDomain(story.url)}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const CommentCard = ({ comment }: { comment: HackerNewsComment }) => (
    <div className="p-3 border-b border-border last:border-b-0">
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
        <span className="font-medium">{comment.by}</span>
        <span>•</span>
        <span>{formatTime(comment.time)}</span>
      </div>
      <div 
        className="text-sm prose prose-sm max-w-none dark:prose-invert"
        dangerouslySetInnerHTML={{ __html: comment.text }}
      />
    </div>
  );

  const LoadingSkeleton = () => (
    <div className="space-y-0">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="p-4 border-b border-border">
          <div className="flex items-start gap-3">
            <Skeleton className="h-5 w-6 shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const tabs = [
    { id: 'top' as StoryType, label: 'Top' },
    { id: 'new' as StoryType, label: 'New' },
    { id: 'best' as StoryType, label: 'Best' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        {/* Left Panel - Stories */}
        <div className="flex-1 flex flex-col max-w-2xl">
          {/* Header */}
          <div className="border-b border-border p-4 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold">Hacker News</h1>
                <p className="text-sm text-muted-foreground">Modern interface for tech stories</p>
              </div>
              <ThemeToggle />
            </div>
            
            {/* Custom Tabs with Sliding Animation */}
            <div className="mt-4">
              <div className="relative">
                <div className="flex bg-muted rounded-lg p-1">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => handleTabChange(tab.id)}
                      className={`relative flex-1 px-3 py-2 text-sm font-medium rounded-md transition-all duration-300 ease-in-out ${
                        activeTab === tab.id
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {activeTab === tab.id && (
                        <div className="absolute inset-0 bg-background rounded-md shadow-sm transition-all duration-300 ease-in-out" />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Stories List - Independent Scrollable with Horizontal Slide Animation */}
          <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div 
                className={`transition-transform duration-300 ease-in-out ${
                  isTransitioning 
                    ? slideDirection === 'right' 
                      ? 'transform -translate-x-full' 
                      : 'transform translate-x-full'
                    : 'transform translate-x-0'
                }`}
              >
                {loading ? (
                  <LoadingSkeleton />
                ) : error ? (
                  <div className="p-8 text-center">
                    <div className="text-red-500 mb-4">
                      <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Failed to load stories</h3>
                    <p className="text-muted-foreground mb-4">{error}</p>
                    <button
                      onClick={() => fetchStories(activeTab)}
                      className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                ) : (
                  <div>
                    {stories.map((story, index) => (
                      <StoryCard key={story.id} story={story} index={index} />
                    ))}
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        {/* Right Panel - Comments - Full Height */}
        <div className="flex-1 border-l border-border flex flex-col h-full">
          {selectedStory ? (
            <div
              className={`flex flex-col h-full transition-transform duration-300 ease-out ${
                commentsAnimating
                  ? 'transform translate-x-full'
                  : 'transform translate-x-0'
              }`}
            >
              {/* Story Header - Fixed */}
              <div className="p-4 border-b border-border flex-shrink-0">
                <h2 className="text-lg font-semibold mb-2 line-clamp-3">
                  {selectedStory.title}
                </h2>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{selectedStory.score} points</span>
                  <span>•</span>
                  <span>by {selectedStory.by}</span>
                  <span>•</span>
                  <span>{formatTime(selectedStory.time)}</span>
                  {selectedStory.descendants > 0 && (
                    <>
                      <span>•</span>
                      <span>{selectedStory.descendants} comments</span>
                    </>
                  )}
                </div>
                {selectedStory.url && (
                  <a
                    href={selectedStory.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-600 hover:underline text-sm mt-2 block"
                  >
                    {getDomain(selectedStory.url)}
                  </a>
                )}
              </div>

              {/* Comments - Independent Scrollable */}
              <div className="flex-1 overflow-hidden">
                <ScrollArea className="h-full">
                  {commentsLoading ? (
                    <div className="p-4 space-y-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="p-3 border-b border-border">
                          <div className="flex items-center gap-2 mb-2">
                            <Skeleton className="h-3 w-16" />
                            <Skeleton className="h-3 w-12" />
                          </div>
                          <Skeleton className="h-4 w-full mb-1" />
                          <Skeleton className="h-4 w-3/4" />
                        </div>
                      ))}
                    </div>
                  ) : comments.length > 0 ? (
                    <div>
                      {comments.map((comment) => (
                        <CommentCard key={comment.id} comment={comment} />
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-muted-foreground">
                      <p>No comments available</p>
                    </div>
                  )}
                </ScrollArea>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <p>Select a story to view comments</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}