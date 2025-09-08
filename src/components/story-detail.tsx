'use client';

import React, { memo, useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { Pin, ChevronDown, ChevronUp } from 'lucide-react';
import { HackerNewsStory, HackerNewsComment } from '@/types/hackernews';
import CommentCard from './comment-card';
import CommentsSkeleton from './comments-skeleton';

interface StoryDetailProps {
  story: HackerNewsStory | null;
  comments: HackerNewsComment[];
  commentsLoading: boolean;
  commentsTransitioning?: boolean;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
}

const StoryDetail: React.FC<StoryDetailProps> = memo(({ story, comments, commentsLoading, commentsTransitioning = false, isBookmarked = false, onToggleBookmark }) => {
  const [isIframeExpanded, setIsIframeExpanded] = useState(true);
  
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

  if (!story) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <p>Select a story to view comments</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Story Header - Fixed */}
      <header className="p-4 border-b border-border flex-shrink-0" role="banner">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold mb-2 line-clamp-3 flex-1">
            {story.title}
          </h2>
          {onToggleBookmark && (
            <Button
              variant="ghost"
              size="sm"
              className={`shrink-0 h-8 w-8 p-0 ${
                isBookmarked ? 'text-yellow-500 hover:text-yellow-600' : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark story'}
            >
              <Pin className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
          <span>{story.score} points</span>
          <span>•</span>
          <span>by {story.by}</span>
          <span>•</span>
          <time dateTime={new Date(story.time * 1000).toISOString()}>
            {formatTime(story.time)}
          </time>
          {story.descendants > 0 && (
            <>
              <span>•</span>
              <span>{story.descendants} comments</span>
            </>
          )}
        </div>
        {story.url && (
          <a
            href={story.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-orange-600 hover:underline text-sm mt-2 block"
            aria-label={`Visit ${getDomain(story.url)}`}
          >
            {getDomain(story.url)}
          </a>
        )}
      </header>

      {/* Resizable Content Area */}
      <div className="flex-1 overflow-hidden">
        {story.url ? (
          <ResizablePanelGroup direction="vertical" className="h-full">
            {/* Preview Panel */}
            {isIframeExpanded && (
              <>
                <ResizablePanel defaultSize={40} minSize={20} maxSize={80}>
                  <div className="h-full bg-accent/20">
                    <Button
                      variant="ghost"
                      className="w-full justify-between p-4 h-auto rounded-none hover:bg-accent/30 text-accent-foreground border-b border-border"
                      onClick={() => setIsIframeExpanded(!isIframeExpanded)}
                      aria-expanded={isIframeExpanded}
                      aria-controls="iframe-content"
                    >
                      <span className="text-sm font-medium flex items-center gap-2">
                        <div className="w-2 h-2 bg-accent rounded-full"></div>
                        Preview
                      </span>
                      <ChevronUp className="h-4 w-4 text-accent" />
                    </Button>
                    
                    <div id="iframe-content" className="h-[calc(100%-60px)] p-4 bg-accent/20">
                      <div className="h-full bg-muted rounded-md overflow-hidden border border-accent/30">
                        <iframe
                          src={story.url}
                          className="w-full h-full border-0"
                          title={`Preview of ${story.title}`}
                          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                          loading="lazy"
                          onError={(e) => {
                            const target = e.target as HTMLIFrameElement;
                            target.style.display = 'none';
                            const errorDiv = target.nextElementSibling as HTMLDivElement;
                            if (errorDiv) {
                              errorDiv.style.display = 'block';
                            }
                          }}
                        />
                        <div 
                          className="h-full items-center justify-center text-center text-muted-foreground bg-muted"
                          style={{ display: 'none' }}
                        >
                          <div>
                            <p className="text-sm mb-2">Unable to load preview</p>
                            <a
                              href={story.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-orange-600 hover:underline text-sm"
                            >
                              Open link directly →
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </ResizablePanel>
                <ResizableHandle withHandle />
              </>
            )}

            {/* Comments Panel */}
            <ResizablePanel defaultSize={isIframeExpanded ? 60 : 100}>
              <div className="h-full flex flex-col">
                {/* Collapsed Preview Button */}
                {!isIframeExpanded && (
                  <div className="bg-accent/20 border-b border-border flex-shrink-0">
                    <Button
                      variant="ghost"
                      className="w-full justify-between p-4 h-auto rounded-none hover:bg-accent/30 text-accent-foreground"
                      onClick={() => setIsIframeExpanded(!isIframeExpanded)}
                      aria-expanded={isIframeExpanded}
                      aria-controls="iframe-content"
                    >
                      <span className="text-sm font-medium flex items-center gap-2">
                        <div className="w-2 h-2 bg-accent rounded-full"></div>
                        Preview
                      </span>
                      <ChevronDown className="h-4 w-4 text-accent" />
                    </Button>
                  </div>
                )}

                {/* Comments Content */}
                <div className="flex-1 overflow-hidden">
                  <ScrollArea className="h-full">
                    {(commentsLoading || commentsTransitioning) ? (
                      <CommentsSkeleton />
                    ) : comments.length > 0 ? (
                      <div role="region" aria-label={`Comments for ${story.title}`}>
                        {comments.map((comment) => (
                          <CommentCard key={comment.id} comment={comment} />
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-muted-foreground">
                        <p>No comments available</p>
                      </div>
                    )}
                  </ScrollArea>
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          /* No URL - Just Comments */
          <ScrollArea className="h-full">
            {(commentsLoading || commentsTransitioning) ? (
              <CommentsSkeleton />
            ) : comments.length > 0 ? (
              <div role="region" aria-label={`Comments for ${story.title}`}>
                {comments.map((comment) => (
                  <CommentCard key={comment.id} comment={comment} />
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <p>No comments available</p>
              </div>
            )}
          </ScrollArea>
        )}
      </div>
    </div>
  );
});

StoryDetail.displayName = 'StoryDetail';

export default StoryDetail;
