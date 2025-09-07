import { NextRequest, NextResponse } from 'next/server';

const HN_API_BASE = 'https://hacker-news.firebaseio.com/v0';
const CACHE_DURATION = 60; // 1 minute for comments
const REQUEST_TIMEOUT = 3000; // 3 seconds for comments
const MAX_RETRIES = 3;

async function fetchWithRetry(url: string, options: RequestInit = {}, retries = MAX_RETRIES): Promise<Response> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        return response;
      }

      // If not the last attempt, wait before retrying
      if (attempt < retries) {
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }

  throw new Error('Max retries exceeded');
}

export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { searchParams } = new URL(request.url);
    const storyId = searchParams.get('id');

    if (!storyId || isNaN(Number(storyId))) {
      return NextResponse.json(
        { error: 'Valid story ID is required' },
        {
          status: 400,
          headers: {
            'Cache-Control': 'no-cache',
          },
        }
      );
    }
    
    // Fetch the story first to get its kids (comment IDs)
    const storyResponse = await fetchWithRetry(`${HN_API_BASE}/item/${storyId}.json`, {
      headers: {
        'User-Agent': 'Hacker-News-X/1.0',
      },
    });

    const story = await storyResponse.json();

    if (!story || !story.kids || story.kids.length === 0) {
      return NextResponse.json([], {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
          'X-Processing-Time': `${Date.now() - startTime}ms`,
          'X-Comments-Count': '0',
        },
      });
    }

    // Fetch comments with concurrency control (limit to first 20 for performance)
    const concurrencyLimit = 5;
    const commentIds = story.kids.slice(0, 20);
    const validComments = [];

    for (let i = 0; i < commentIds.length; i += concurrencyLimit) {
      const batch = commentIds.slice(i, i + concurrencyLimit);

      const batchResults = await Promise.allSettled(
        batch.map(async (commentId: number) => {
          try {
            const commentResponse = await fetchWithRetry(`${HN_API_BASE}/item/${commentId}.json`, {
              headers: {
                'User-Agent': 'Hacker-News-X/1.0',
              },
            });

            const comment = await commentResponse.json();

            // Only return valid comments (not deleted, dead, or other types)
            if (comment && comment.type === 'comment' && !comment.deleted && !comment.dead && comment.text) {
              return comment;
            }
            return null;
          } catch (error) {
            console.warn(`Failed to fetch comment ${commentId}:`, error);
            return null;
          }
        })
      );

      // Process batch results
      for (const result of batchResults) {
        if (result.status === 'fulfilled' && result.value) {
          validComments.push(result.value);
        }
      }
    }

    const processingTime = Date.now() - startTime;

    return NextResponse.json(validComments, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        'X-Processing-Time': `${processingTime}ms`,
        'X-Comments-Count': validComments.length.toString(),
      },
    });
  } catch (error) {
    const processingTime = Date.now() - startTime;
    console.error('Error fetching comments:', error);

    const isTimeout = error instanceof Error && error.name === 'AbortError';
    const statusCode = isTimeout ? 504 : 500;
    const errorMessage = isTimeout ? 'Request timeout' : 'Failed to fetch comments';

    return NextResponse.json(
      {
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? error instanceof Error ? error.message : 'Unknown error' : undefined
      },
      {
        status: statusCode,
        headers: {
          'Cache-Control': 'no-cache',
          'X-Processing-Time': `${processingTime}ms`,
          'Retry-After': isTimeout ? '30' : undefined,
        },
      }
    );
  }
}
