import { NextRequest, NextResponse } from 'next/server';

const HN_API_BASE = 'https://hacker-news.firebaseio.com/v0';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const storyId = searchParams.get('id');
    
    if (!storyId) {
      return NextResponse.json(
        { error: 'Story ID is required' },
        { status: 400 }
      );
    }
    
    // Fetch the story first to get its kids (comment IDs)
    const storyResponse = await fetch(`${HN_API_BASE}/item/${storyId}.json`);
    if (!storyResponse.ok) {
      throw new Error('Failed to fetch story');
    }
    
    const story = await storyResponse.json();
    if (!story || !story.kids || story.kids.length === 0) {
      return NextResponse.json([]);
    }
    
    // Fetch comments (limit to first 20 for performance)
    const comments = await Promise.all(
      story.kids.slice(0, 20).map(async (commentId: number) => {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 3000);
          
          const commentResponse = await fetch(`${HN_API_BASE}/item/${commentId}.json`, {
            signal: controller.signal,
          });
          
          clearTimeout(timeoutId);
          
          if (!commentResponse.ok) {
            return null;
          }
          
          const comment = await commentResponse.json();
          return comment && comment.type === 'comment' ? comment : null;
        } catch (error) {
          console.error(`Failed to fetch comment ${commentId}:`, error);
          return null;
        }
      })
    );
    
    // Filter out null values and return valid comments
    const validComments = comments.filter(comment => comment !== null);
    
    return NextResponse.json(validComments, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}
