'use client';

import React, { memo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface LoadingSkeletonProps {
  count?: number;
  className?: string;
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = memo(({ count = 10, className = '' }) => (
  <div className={`space-y-0 ${className}`} role="status" aria-label="Loading stories">
    {Array.from({ length: count }).map((_, i) => (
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
));

LoadingSkeleton.displayName = 'LoadingSkeleton';

export default LoadingSkeleton;
