'use client';

import React, { memo } from 'react';
import { HackerNewsComment } from '@/types/hackernews';

interface CommentCardProps {
  comment: HackerNewsComment;
}

const CommentCard: React.FC<CommentCardProps> = memo(({ comment }) => {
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

  // Handle deleted or dead comments
  if (comment.deleted || comment.dead) {
    return (
      <article className="p-3 border-b border-border last:border-b-0">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium">deleted</span>
        </div>
      </article>
    );
  }

  return (
    <article className="p-3 border-b border-border last:border-b-0">
      <header className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
        <span className="font-medium">{comment.by}</span>
        <span>•</span>
        <time dateTime={new Date(comment.time * 1000).toISOString()}>
          {formatTime(comment.time)}
        </time>
      </header>
      <div
        className="text-sm prose prose-sm max-w-none dark:prose-invert"
        dangerouslySetInnerHTML={{ __html: comment.text }}
        aria-label={`Comment by ${comment.by}`}
      />
    </article>
  );
});

CommentCard.displayName = 'CommentCard';

export default CommentCard;
