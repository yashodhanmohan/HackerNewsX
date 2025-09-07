import { NextRequest, NextResponse } from 'next/server';

const HN_API_BASE = 'https://hacker-news.firebaseio.com/v0';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'top';
    
    // Validate story type
    if (!['top', 'new', 'best'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid story type' },
        { status: 400 }
      );
    }
    
    // Fetch story IDs based on type
    const storiesEndpoint = `${HN_API_BASE}/${type}stories.json`;
    const response = await fetch(storiesEndpoint, {
      next: { revalidate: 300 }, // Cache for 5 minutes
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch ${type} stories`);
    }
    
    const storyIds: number[] = await response.json();
    
    // Fetch details for the first 30 stories with timeout
    const stories = await Promise.all(
      storyIds.slice(0, 30).map(async (id) => {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
          
          const storyResponse = await fetch(`${HN_API_BASE}/item/${id}.json`, {
            signal: controller.signal,
          });
          
          clearTimeout(timeoutId);
          
          if (!storyResponse.ok) {
            return null;
          }
          
          const story = await storyResponse.json();
          
          // Only return stories (not comments or other types)
          return story && story.type === 'story' ? story : null;
        } catch (error) {
          console.error(`Failed to fetch story ${id}:`, error);
          return null;
        }
      })
    );
    
    // Filter out null values and return valid stories
    const validStories = stories.filter(story => story !== null);
    
    return NextResponse.json(validStories, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error fetching stories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stories' },
      { status: 500 }
    );
  }
}
