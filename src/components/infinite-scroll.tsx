'use client';

import { useEffect, useRef, ReactNode } from 'react';

interface InfiniteScrollProps {
  children: ReactNode;
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  threshold?: number;
  className?: string;
}

export function InfiniteScroll({
  children,
  hasMore,
  loading,
  onLoadMore,
  threshold = 500,
  className = '',
}: InfiniteScrollProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !hasMore || loading) return;

    // Find the scrollable element immediately
    const findScrollableElement = (element: HTMLElement): HTMLElement | null => {
      // First, try to find ScrollArea viewport
      const viewport = element.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement;
      if (viewport && viewport.scrollHeight > viewport.clientHeight) {
        return viewport;
      }

      // Look for any scrollable parent
      let parent = element.parentElement;
      while (parent) {
        if (parent.scrollHeight > parent.clientHeight) {
          return parent;
        }
        parent = parent.parentElement;
      }

      // Check if the element itself is scrollable
      if (element.scrollHeight > element.clientHeight) {
        return element;
      }

      return null;
    };

    const scrollableElement = findScrollableElement(container);
    if (!scrollableElement) return;

    let scrollTimeout: NodeJS.Timeout;
    const handleScroll = () => {
      // Clear any existing timeout
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }

      // Debounce scroll events
      scrollTimeout = setTimeout(() => {
        if (loadingRef.current) return;

        const { scrollTop, scrollHeight, clientHeight } = scrollableElement;
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight;

        // Only trigger if we're actually near the bottom and not already loading
        if (distanceFromBottom < threshold && !loadingRef.current) {
          console.log('🎯 TRIGGERING LOAD MORE! Distance:', distanceFromBottom);
          loadingRef.current = true;
          onLoadMore();
        }
      }, 150); // 150ms debounce
    };

    scrollableElement.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
      scrollableElement.removeEventListener('scroll', handleScroll);
    };
  }, [hasMore, loading, onLoadMore, threshold]);

  // Reset loading flag when loading state changes
  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);


  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export default InfiniteScroll;
