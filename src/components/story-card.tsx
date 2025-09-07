'use client';

import React, { memo, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pin } from 'lucide-react';
import { HackerNewsStory } from '@/types/hackernews';

interface StoryCardProps {
  story: HackerNewsStory;
  index: number;
  isSelected: boolean;
  isRead: boolean;
  isBookmarked?: boolean;
  onClick: (story: HackerNewsStory) => void;
  onMarkAsUnread?: (storyId: number) => void;
  onToggleBookmark?: (storyId: number) => void;
}

const StoryCard: React.FC<StoryCardProps> = memo(({ story, index, isSelected, isRead, isBookmarked = false, onClick, onMarkAsUnread, onToggleBookmark }) => {
  const handleClick = useCallback(() => {
    onClick(story);
  }, [story, onClick]);

  const handleRightClick = useCallback((event: React.MouseEvent) => {
    event.preventDefault();
    if (isRead && onMarkAsUnread) {
      onMarkAsUnread(story.id);
    }
  }, [isRead, onMarkAsUnread, story.id]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick(story);
    }
  }, [story, onClick]);

  const handleBookmarkClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    if (onToggleBookmark) {
      onToggleBookmark(story.id);
    }
  }, [story.id, onToggleBookmark]);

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

  return (
    <article
      className={`relative p-4 border-b border-border hover:bg-muted/50 cursor-pointer transition-colors duration-150 ${
        isSelected ? 'bg-muted' :
        isRead ? 'bg-gray-50 dark:bg-gray-900/50' : 'bg-background'
      }`}
      onClick={handleClick}
      onContextMenu={handleRightClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`Story: ${story.title}. ${story.score} points by ${story.by}. ${story.descendants || 0} comments. ${isRead ? 'Read' : 'Unread'}.${isRead ? ' Right-click to mark as unread.' : ''}`}
      aria-selected={isSelected}
    >
      <div className="flex items-start gap-3">
        <Badge variant="secondary" className="shrink-0 mt-1 text-xs">
          {index + 1}
        </Badge>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className={`text-sm font-medium leading-tight line-clamp-2 flex-1 ${
              isRead ? 'text-muted-foreground' : 'text-foreground'
            }`}>
              {story.title}
            </h3>
            <div className="flex items-center gap-1 shrink-0">
              {/* Bookmark button */}
              <Button
                variant="ghost"
                size="sm"
                className={`h-6 w-6 p-0 ${
                  isBookmarked ? 'text-yellow-500 hover:text-yellow-600' : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={handleBookmarkClick}
                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark story'}
              >
                <Pin className={`h-3 w-3 ${isBookmarked ? 'fill-current' : ''}`} />
              </Button>
              {/* Blue dot for unread stories */}
              {!isRead && (
                <div className="w-2.5 h-2.5 bg-blue-500 rounded-full shadow-sm animate-pulse ml-1" />
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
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
                <span className="text-orange-600 truncate max-w-32" title={getDomain(story.url)}>
                  {getDomain(story.url)}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
});

StoryCard.displayName = 'StoryCard';

export default StoryCard;
