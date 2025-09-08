// Hybrid Analytics utility functions (Google Analytics + Vercel Analytics)

declare global {
  interface Window {
    gtag: (command: string, targetId: string, config?: Record<string, unknown>) => void;
  }
}

export const analytics = {
  // Story interactions
  trackStoryClick: (storyId: number, storyTitle: string, storyType?: string) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'story_click', {
        story_id: storyId,
        story_title: storyTitle,
        story_type: storyType || 'unknown',
      });
    }
  },

  trackStorySelect: (storyId: number, storyTitle: string, hasUrl: boolean) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'story_select', {
        story_id: storyId,
        story_title: storyTitle,
        has_url: hasUrl,
      });
    }
  },

  // Bookmark interactions
  trackBookmarkToggle: (storyId: number, storyTitle: string, action: 'add' | 'remove') => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'bookmark_toggle', {
        story_id: storyId,
        story_title: storyTitle,
        action,
      });
    }
  },

  // Navigation
  trackTabChange: (tabName: string, previousTab?: string) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'tab_change', {
        tab_name: tabName,
        previous_tab: previousTab || 'none',
      });
    }
  },

  trackBookmarksView: () => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'bookmarks_view');
    }
  },

  // Theme interactions
  trackThemeChange: (theme: string) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'theme_change', {
        theme,
      });
    }
  },

  // External links
  trackExternalLinkClick: (storyId: number, storyTitle: string, url: string, domain: string) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'external_link_click', {
        story_id: storyId,
        story_title: storyTitle,
        url,
        domain,
      });
    }
  },

  // Preview interactions
  trackPreviewToggle: (storyId: number, action: 'expand' | 'collapse') => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'preview_toggle', {
        story_id: storyId,
        action,
      });
    }
  },

  // Content loading
  trackLoadMore: (storyType: string, currentCount: number) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'load_more_stories', {
        story_type: storyType,
        current_count: currentCount,
      });
    }
  },

  // Connection and error events
  trackConnectionError: () => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'connection_error');
    }
  },

  trackConnectionRetry: () => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'connection_retry');
    }
  },

  // Mark as unread
  trackMarkAsUnread: (storyId: number, storyTitle: string) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'mark_as_unread', {
        story_id: storyId,
        story_title: storyTitle,
      });
    }
  },

  // App initialization
  trackAppLoad: () => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'app_load');
    }
  },
};
