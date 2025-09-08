'use client';

import { HackerNewsComment } from '@/types/hackernews';
import { useCallback, useEffect, useRef, useState } from 'react';

interface UseStreamingCommentsOptions {
  maxDepth?: number;
  enabled?: boolean;
}

interface UseStreamingCommentsReturn {
  comments: HackerNewsComment[];
  loading: boolean;
  error: string | null;
  connected: boolean;
  isTransitioning: boolean;
  loadingLevels: Set<number>;
  refetch: () => Promise<void>;
}

export function useStreamingComments(
  storyId: number,
  options: UseStreamingCommentsOptions = {}
): UseStreamingCommentsReturn {
  const { maxDepth = 6, enabled = true } = options;

  const [comments, setComments] = useState<HackerNewsComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [loadingLevels, setLoadingLevels] = useState<Set<number>>(new Set());

  // Keep track of comments by ID for efficient updates
  const commentsMapRef = useRef<Map<number, HackerNewsComment>>(new Map());
  const loadedLevelsRef = useRef<Set<number>>(new Set());
  const abortControllerRef = useRef<AbortController | null>(null);

  const updateCommentInMap = useCallback((comment: HackerNewsComment) => {
    commentsMapRef.current.set(comment.id, comment);
  }, []);

  const buildNestedStructure = useCallback(() => {
    const commentsMap = commentsMapRef.current;
    const rootComments: HackerNewsComment[] = [];
    
    // Reset all children arrays
    commentsMap.forEach(comment => {
      comment.children = [];
    });

    // Build the nested structure
    commentsMap.forEach(comment => {
      if (comment.depth === 0) {
        rootComments.push(comment);
      } else {
        // Find parent comment
        const parentId = comment.parent;
        const parent = commentsMap.get(parentId);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(comment);
        }
      }
    });

    // Sort children at each level
    const sortChildren = (comments: HackerNewsComment[]) => {
      comments.sort((a, b) => a.time - b.time);
      comments.forEach(comment => {
        if (comment.children && comment.children.length > 0) {
          sortChildren(comment.children);
        }
      });
    };

    rootComments.sort((a, b) => a.time - b.time);
    sortChildren(rootComments);

    return rootComments;
  }, []);

  const fetchCommentsAtLevel = useCallback(async (
    commentIds: number[], 
    depth: number,
    signal?: AbortSignal
  ): Promise<HackerNewsComment[]> => {
    if (commentIds.length === 0) return [];

    setLoadingLevels(prev => new Set([...prev, depth]));

    try {
      const idsParam = commentIds.join(',');
      const response = await fetch(`/api/comments/level?commentIds=${idsParam}&depth=${depth}`, {
        headers: {
          'Content-Type': 'application/json',
        },
        signal,
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch level ${depth}: ${response.status}`);
      }

      const levelComments = await response.json();

      if (Array.isArray(levelComments)) {
        // Add comments to map
        levelComments.forEach(updateCommentInMap);
        loadedLevelsRef.current.add(depth);
        
        // Update the nested structure
        setComments(buildNestedStructure());

        // Queue next level if we haven't reached max depth
        if (depth < maxDepth - 1) {
          const nextLevelIds: number[] = [];
          levelComments.forEach(comment => {
            if (comment.kids && comment.kids.length > 0) {
              nextLevelIds.push(...comment.kids);
            }
          });

          if (nextLevelIds.length > 0) {
            // Fetch next level after a short delay to avoid overwhelming the API
            setTimeout(() => {
              if (!signal?.aborted) {
                fetchCommentsAtLevel(nextLevelIds, depth + 1, signal);
              }
            }, 100);
          }
        }

        return levelComments;
      }

      return [];
    } catch (err) {
      if (!signal?.aborted) {
        console.error(`Error fetching level ${depth}:`, err);
      }
      return [];
    } finally {
      setLoadingLevels(prev => {
        const newSet = new Set(prev);
        newSet.delete(depth);
        return newSet;
      });
    }
  }, [maxDepth, updateCommentInMap, buildNestedStructure]);

  const fetchComments = useCallback(async () => {
    if (!enabled || !storyId || storyId === 0) {
      setComments([]);
      setLoading(false);
      setConnected(false);
      setIsTransitioning(false);
      setLoadingLevels(new Set());
      return;
    }

    try {
      // Cancel any ongoing requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      setIsTransitioning(true);
      setLoading(true);
      setError(null);
      setLoadingLevels(new Set([0]));

      // Clear existing data
      setComments([]);
      commentsMapRef.current.clear();
      loadedLevelsRef.current.clear();

      // Fetch top-level comments first
      const response = await fetch(`/api/comments/level?storyId=${storyId}&depth=0`, {
        headers: {
          'Content-Type': 'application/json',
        },
        signal,
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch comments: ${response.status}`);
      }

      const topLevelComments = await response.json();

      if (Array.isArray(topLevelComments)) {
        // Add top-level comments to map
        topLevelComments.forEach(updateCommentInMap);
        loadedLevelsRef.current.add(0);
        
        // Update UI with top-level comments immediately
        setComments(buildNestedStructure());
        setConnected(true);
        setLoading(false);
        setIsTransitioning(false);

        // Start fetching nested levels
        if (maxDepth > 1) {
          const childIds: number[] = [];
          topLevelComments.forEach(comment => {
            if (comment.kids && comment.kids.length > 0) {
              childIds.push(...comment.kids);
            }
          });

          if (childIds.length > 0) {
            // Fetch next level after top-level is displayed
            setTimeout(() => {
              if (!signal.aborted) {
                fetchCommentsAtLevel(childIds, 1, signal);
              }
            }, 100);
          }
        }
      } else if (topLevelComments.error) {
        throw new Error(topLevelComments.error);
      } else {
        setComments([]);
        setConnected(true);
        setLoading(false);
        setIsTransitioning(false);
      }
    } catch (err) {
      if (!abortControllerRef.current?.signal.aborted) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch comments';
        setError(errorMessage);
        setComments([]);
        setLoading(false);
        setConnected(false);
        setIsTransitioning(false);
        setLoadingLevels(new Set());
      }
    }
  }, [storyId, enabled, maxDepth, fetchCommentsAtLevel, updateCommentInMap, buildNestedStructure]);

  const refetch = useCallback(async () => {
    await fetchComments();
  }, [fetchComments]);

  useEffect(() => {
    fetchComments();

    // Cleanup on unmount
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchComments]);

  return {
    comments,
    loading,
    error,
    connected,
    isTransitioning,
    loadingLevels,
    refetch,
  };
}
