'use client';

import React, { memo } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Pin } from 'lucide-react';
import { HackerNewsStory, HackerNewsComment } from '@/types/hackernews';
import CommentCard from './comment-card';
import CommentsSkeleton from './comments-skeleton';

interface StoryDetailProps {
  story: HackerNewsStory | null;
  comments: HackerNewsComment[];
  commentsLoading: boolean;
  commentsTransitioning?: boolean;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
}

const StoryDetail: React.FC<StoryDetailProps> = memo(({ story, comments, commentsLoading, commentsTransitioning = false, isBookmarked = false, onToggleBookmark }) => {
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

  if (!story) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <p>Select a story to view comments</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Story Header - Fixed */}
      <header className="p-4 border-b border-border flex-shrink-0" role="banner">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold mb-2 line-clamp-3 flex-1">
            {story.title}
          </h2>
          {onToggleBookmark && (
            <Button
              variant="ghost"
              size="sm"
              className={`shrink-0 h-8 w-8 p-0 ${
                isBookmarked ? 'text-yellow-500 hover:text-yellow-600' : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark story'}
            >
              <Pin className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
          <span>{story.score} points</span>
          <span>•</span>
          <span>by {story.by}</span>
          <span>•</span>
          <time dateTime={new Date(story.time * 1000).toISOString()}>
            {formatTime(story.time)}
          </time>
          {story.descendants > 0 && (
            <>
              <span>•</span>
              <span>{story.descendants} comments</span>
            </>
          )}
        </div>
        {story.url && (
          <a
            href={story.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-orange-600 hover:underline text-sm mt-2 block"
            aria-label={`Visit ${getDomain(story.url)}`}
          >
            {getDomain(story.url)}
          </a>
        )}
      </header>

      {/* Comments - Independent Scrollable */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          {(commentsLoading || commentsTransitioning) ? (
            <CommentsSkeleton />
          ) : comments.length > 0 ? (
            <div role="region" aria-label={`Comments for ${story.title}`}>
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
  );
});

StoryDetail.displayName = 'StoryDetail';

export default StoryDetail;
