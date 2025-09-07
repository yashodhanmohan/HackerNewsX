'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { HackerNewsStory, StoryType } from '@/types/hackernews';

export default function Home() {
  const [stories, setStories] = useState<HackerNewsStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<StoryType>('top');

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
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <Badge variant="secondary" className="shrink-0 mt-1">
            {index + 1}
          </Badge>
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg leading-tight mb-2">
              <a
                href={story.url || `https://news.ycombinator.com/item?id=${story.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-orange-600 transition-colors"
              >
                {story.title}
              </a>
            </CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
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
      </CardHeader>
    </Card>
  );

  const LoadingSkeleton = () => (
    <div className="space-y-4">
      {Array.from({ length: 10 }).map((_, i) => (
        <Card key={i}>
          <CardHeader className="pb-3">
            <div className="flex items-start gap-3">
              <Skeleton className="h-6 w-8 shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </CardHeader>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Hacker News
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Modern interface for the latest tech stories
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as StoryType)}>
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="top">Top Stories</TabsTrigger>
            <TabsTrigger value="new">New Stories</TabsTrigger>
            <TabsTrigger value="best">Best Stories</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4">
            {loading ? (
              <LoadingSkeleton />
            ) : error ? (
              <Card className="p-8 text-center">
                <CardContent>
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
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {stories.map((story, index) => (
                  <StoryCard key={story.id} story={story} index={index} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}