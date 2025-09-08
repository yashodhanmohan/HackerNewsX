'use client';

import React, { memo, useState } from 'react';
import { ChevronDown, ChevronRight, Loader2 } from 'lucide-react';
import { HackerNewsComment } from '@/types/hackernews';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface NestedCommentProps {
  comment: HackerNewsComment;
  depth?: number;
  maxDepth?: number;
  loadingLevels?: Set<number> | Set<unknown>;
}

const NestedComment: React.FC<NestedCommentProps> = memo(({ 
  comment, 
  depth = 0,
  maxDepth = 6,
  loadingLevels = new Set()
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const hasChildren = comment.children && comment.children.length > 0;
  const hasKids = comment.kids && comment.kids.length > 0;
  const isLoadingChildren = loadingLevels.has(depth + 1);
  const isDeepNested = depth >= 4;
  
  // Depth-based font sizing (gradual reduction with sensible minimums)
  const contentFontSizeRem = Math.max(0.875 - depth * 0.05, 0.7); // base ~14px, min ~11.2px
  const headerFontSizeRem = Math.max(0.75 - depth * 0.03, 0.625); // base ~12px, min ~10px
  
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

  // Generate a subtle border color based on depth
  const borderColor = depth > 0 ? `hsl(${(depth * 60 + 200) % 360}, 30%, 60%)` : undefined;

  // Handle deleted or dead comments
  if (comment.deleted || comment.dead) {
    const deletedStyle = depth > 0 ? {
      marginLeft: `${Math.min(depth * 16, 64)}px`,
      borderLeft: `2px solid ${borderColor}`,
      paddingLeft: '12px'
    } : {
      paddingLeft: '16px',
      paddingRight: '16px'
    };

    return (
      <div 
        className="py-2 text-xs text-muted-foreground italic"
        style={deletedStyle}
      >
        [deleted]
      </div>
    );
  }

  const indentationStyle = depth > 0 ? {
    marginLeft: `${Math.min(depth * 16, 64)}px`,
    borderLeft: depth <= 4 ? `2px solid ${borderColor}` : `1px solid ${borderColor}`,
    paddingLeft: '12px'
  } : {
    paddingLeft: '16px',
    paddingRight: '16px'
  };

  // Generate a subtle color for the author based on comment ID
  const authorColor = `hsl(${(comment.id * 137.5) % 360}, 25%, 45%)`; // Golden ratio for good distribution

  // Subtle background color based on depth
  const depthBgColor = depth > 0 ? `bg-muted/${Math.max(5, 10 - depth * 2)}` : '';

  return (
    <div className="comment-thread">
      {/* Main Comment */}
      <article
        className={cn(
          "py-3 border-b border-border/50 last:border-b-0 hover:bg-accent/20 transition-colors overflow-hidden",
          depth > 0 && "py-2",
          isDeepNested && "text-sm",
          depthBgColor
        )}
        style={{
          ...indentationStyle,
          minWidth: 0, // Allow article to shrink
        }}
      >
        {/* Comment Header with Collapse Button */}
        <header className="flex items-center gap-2 text-muted-foreground mb-2" style={{ fontSize: `${headerFontSizeRem}rem` }}>
          {(hasChildren || hasKids) && (
            <Button
              variant="ghost"
              size="sm"
              className="h-4 w-4 p-0 hover:bg-accent"
              onClick={() => setIsCollapsed(!isCollapsed)}
              aria-label={isCollapsed ? 'Expand replies' : 'Collapse replies'}
            >
              {isCollapsed ? (
                <ChevronRight className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </Button>
          )}
          <span
            className="font-medium"
            style={{ color: authorColor }}
          >
            {comment.by}
          </span>
          <span>•</span>
          <time
            dateTime={new Date(comment.time * 1000).toISOString()}
            className="text-muted-foreground/80"
          >
            {formatTime(comment.time)}
          </time>
          {hasChildren && (
            <>
              <span>•</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                {comment.children!.length} {comment.children!.length === 1 ? 'reply' : 'replies'}
              </span>
            </>
          )}
          {!hasChildren && hasKids && (
            <>
              <span>•</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-secondary/60 text-secondary-foreground border border-border">
                {comment.kids!.length} {comment.kids!.length === 1 ? 'reply' : 'replies'}
              </span>
            </>
          )}
          {isLoadingChildren && (
            <>
              <span>•</span>
              <Loader2 className="h-3 w-3 animate-spin text-primary" />
            </>
          )}
        </header>

        {/* Comment Content */}
        {!isCollapsed && (
          <div
            className={cn(
              "prose prose-sm max-w-none dark:prose-invert break-words overflow-wrap-anywhere",
              isDeepNested && "prose-xs"
            )}
            style={{
              wordBreak: 'break-word',
              overflowWrap: 'anywhere',
              minWidth: 0, // Allow flex item to shrink below content size
              fontSize: `${contentFontSizeRem}rem`,
            }}
            dangerouslySetInnerHTML={{ __html: comment.text }}
            aria-label={`Comment by ${comment.by}`}
          />
        )}
      </article>

      {/* Nested Children */}
      {!isCollapsed && depth < maxDepth && (
        <div className="nested-children">
          {/* Render loaded children */}
          {hasChildren && comment.children!.map((childComment) => (
            <NestedComment
              key={childComment.id}
              comment={childComment}
              depth={depth + 1}
              maxDepth={maxDepth}
              loadingLevels={loadingLevels}
            />
          ))}
          
          {/* Show loading skeleton for children being fetched */}
          {isLoadingChildren && (
            <div 
              className="py-2 space-y-2"
              style={{
                marginLeft: `${Math.min((depth + 1) * 16, 80)}px`,
                paddingLeft: '12px',
                borderLeft: `2px solid ${borderColor}`
              }}
            >
              {[...Array(Math.min(3, hasKids ? comment.kids!.length : 3))].map((_, i) => (
                <div key={i} className="py-2">
                  <div className="flex items-center gap-2 mb-1">
                    <Skeleton className="h-3 w-12" />
                    <Skeleton className="h-3 w-10" />
                  </div>
                  <Skeleton className="h-3 w-full mb-1" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Show truncated indicator for deeply nested comments */}
      {hasChildren && !isCollapsed && depth >= maxDepth && (
        <div 
          className="py-2 text-xs text-muted-foreground italic"
          style={{
            marginLeft: `${Math.min((depth + 1) * 16, 80)}px`,
            paddingLeft: '12px',
            paddingRight: '16px',
            borderLeft: `1px solid ${borderColor}`
          }}
        >
          ... {comment.children!.length} more {comment.children!.length === 1 ? 'reply' : 'replies'} (max depth reached)
        </div>
      )}
    </div>
  );
});

NestedComment.displayName = 'NestedComment';

export default NestedComment;
