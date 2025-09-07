'use client';

import React, { memo, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { HackerNewsStory } from '@/types/hackernews';

interface StoryCardProps {
  story: HackerNewsStory;
  index: number;
  isSelected: boolean;
  onClick: (story: HackerNewsStory) => void;
}

const StoryCard: React.FC<StoryCardProps> = memo(({ story, index, isSelected, onClick }) => {
  const handleClick = useCallback(() => {
    onClick(story);
  }, [story, onClick]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick(story);
    }
  }, [story, onClick]);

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
      className={`p-4 border-b border-border hover:bg-muted/50 cursor-pointer transition-colors duration-150 ${
        isSelected ? 'bg-muted' : ''
      }`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`Story: ${story.title}. ${story.score} points by ${story.by}. ${story.descendants || 0} comments.`}
      aria-selected={isSelected}
    >
      <div className="flex items-start gap-3">
        <Badge variant="secondary" className="shrink-0 mt-1 text-xs">
          {index + 1}
        </Badge>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium leading-tight mb-1 line-clamp-2">
            {story.title}
          </h3>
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
