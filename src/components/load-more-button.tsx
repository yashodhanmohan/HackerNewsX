'use client';

import { Button } from '@/components/ui/button';
import { Loader2, Plus } from 'lucide-react';

interface LoadMoreButtonProps {
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  className?: string;
  showDebugInfo?: boolean;
}

export function LoadMoreButton({
  hasMore,
  loading,
  onLoadMore,
  className = '',
}: LoadMoreButtonProps) {
  if (!hasMore) return null;

  return (
    <div className={`flex justify-center p-4 ${className}`}>
      <Button
        onClick={onLoadMore}
        disabled={loading}
        variant="outline"
        size="lg"
        className="min-w-[200px]"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading more stories...
          </>
        ) : (
          <>
            <Plus className="mr-2 h-4 w-4" />
            Load More Stories
          </>
        )}
      </Button>
    </div>
  );
}

export default LoadMoreButton;
