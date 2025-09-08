'use client';

import React, { memo, useCallback } from 'react';
import { StoryType } from '@/types/hackernews';
import { LucideIcon, TrendingUp, Clock, Trophy, HelpCircle, Eye } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface Tab {
  id: StoryType;
  label: string;
  icon: LucideIcon;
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
            <Tooltip key={tab.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => handleTabClick(tab.id)}
                  onKeyDown={(e) => handleKeyDown(e, tab.id)}
                  className={`relative flex-1 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 flex items-center justify-center ${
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
                  <tab.icon
                    className="relative z-10 h-4 w-4"
                    aria-hidden="true"
                  />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{tab.label}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
    </nav>
  );
});

TabNavigation.displayName = 'TabNavigation';

export default TabNavigation;
