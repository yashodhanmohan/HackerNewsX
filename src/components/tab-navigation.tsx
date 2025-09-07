'use client';

import React, { memo, useCallback } from 'react';
import { StoryType } from '@/types/hackernews';

interface Tab {
  id: StoryType;
  label: string;
}

interface TabNavigationProps {
  activeTab: StoryType;
  onTabChange: (tab: StoryType) => void;
  tabs: Tab[];
}

const TabNavigation: React.FC<TabNavigationProps> = memo(({ activeTab, onTabChange, tabs }) => {
  const handleTabClick = useCallback((tabId: StoryType) => {
    onTabChange(tabId);
  }, [onTabChange]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent, tabId: StoryType) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onTabChange(tabId);
    }
  }, [onTabChange]);

  return (
    <nav className="mt-4" role="tablist" aria-label="Story categories">
      <div className="relative">
        <div className="flex bg-muted rounded-lg p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, tab.id)}
              className={`relative flex-1 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                activeTab === tab.id
                  ? 'text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
              }`}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              tabIndex={activeTab === tab.id ? 0 : -1}
            >
              {activeTab === tab.id && (
                <div className="absolute inset-0 bg-background rounded-md shadow-sm" />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
});

TabNavigation.displayName = 'TabNavigation';

export default TabNavigation;
