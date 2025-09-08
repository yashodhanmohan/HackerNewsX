'use client';

import React, { memo } from 'react';
import { HackerNewsComment } from '@/types/hackernews';
import NestedComment from './nested-comment';

interface CommentsListProps {
  comments: HackerNewsComment[];
  loadingLevels?: Set<number>;
  className?: string;
}

const CommentsList: React.FC<CommentsListProps> = memo(({ comments, loadingLevels = new Set(), className = '' }) => {
  if (!comments || comments.length === 0) {
    return (
      <div className={`p-8 text-center text-muted-foreground ${className}`}>
        <p>No comments available</p>
      </div>
    );
  }

  return (
    <div className={`space-y-0 bg-muted/20 rounded-lg p-2 ${className}`} role="region" aria-label="Comments">
      {comments.map((comment, index) => (
        <NestedComment
          key={comment.id}
          comment={comment}
          depth={0}
          maxDepth={6}
          loadingLevels={loadingLevels}
        />
      ))}
    </div>
  );
});

CommentsList.displayName = 'CommentsList';

export default CommentsList;
