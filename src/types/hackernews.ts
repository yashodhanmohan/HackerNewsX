export interface HackerNewsStory {
  id: number;
  by: string;
  descendants: number;
  kids?: number[];
  score: number;
  time: number;
  title: string;
  type: 'story';
  url?: string;
  text?: string;
}

export interface HackerNewsComment {
  id: number;
  by: string;
  kids?: number[];
  parent: number;
  text: string;
  time: number;
  type: 'comment';
  deleted?: boolean;
  dead?: boolean;
  children?: HackerNewsComment[];
  depth?: number;
}

export type StoryType = 'top' | 'new' | 'best' | 'ask' | 'show';
