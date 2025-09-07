'use client';

import React, { memo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface CommentsSkeletonProps {
  count?: number;
  className?: string;
}

const CommentsSkeleton: React.FC<CommentsSkeletonProps> = memo(({ count = 5, className = '' }) => (
  <div className={`p-4 space-y-3 ${className}`} role="status" aria-label="Loading comments">
    {Array.from({ length: count }).map((_, i) => (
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
));

CommentsSkeleton.displayName = 'CommentsSkeleton';

export default CommentsSkeleton;
