'use client';

import React, { memo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface CommentsSkeletonProps {
  count?: number;
  className?: string;
}

const CommentsSkeleton: React.FC<CommentsSkeletonProps> = memo(({ count = 5, className = '' }) => (
  <div className={`p-4 space-y-0 ${className}`} role="status" aria-label="Loading comments">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="py-3 border-b border-border/50">
        <div className="flex items-center gap-2 mb-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-4 w-full mb-1" />
        <Skeleton className="h-4 w-3/4 mb-2" />
        
        {/* Nested comment skeletons */}
        {i < 3 && (
          <div className="ml-4 border-l border-border pl-3 mt-2 space-y-2">
            <div className="py-2">
              <div className="flex items-center gap-2 mb-1">
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-3 w-10" />
              </div>
              <Skeleton className="h-3 w-full mb-1" />
              <Skeleton className="h-3 w-2/3" />
            </div>
            {i < 2 && (
              <div className="ml-4 border-l border-border pl-3 py-2">
                <div className="flex items-center gap-2 mb-1">
                  <Skeleton className="h-3 w-10" />
                  <Skeleton className="h-3 w-8" />
                </div>
                <Skeleton className="h-3 w-full" />
              </div>
            )}
          </div>
        )}
      </div>
    ))}
  </div>
));

CommentsSkeleton.displayName = 'CommentsSkeleton';

export default CommentsSkeleton;
