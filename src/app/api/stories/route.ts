import { NextRequest, NextResponse } from 'next/server';

const HN_API_BASE = 'https://hacker-news.firebaseio.com/v0';
const REQUEST_TIMEOUT = 5000; // 5 seconds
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
    const type = searchParams.get('type') || 'top';

    // Validate story type
    const validTypes = ['top', 'new', 'best', 'ask', 'show', 'job'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: 'Invalid story type. Must be one of: ' + validTypes.join(', ') },
        {
          status: 400,
          headers: {
            'Cache-Control': 'no-cache',
          },
        }
      );
    }
    
    // Fetch story IDs based on type
    const storiesEndpoint = `${HN_API_BASE}/${type}stories.json`;
    const response = await fetchWithRetry(storiesEndpoint, {
      headers: {
        'User-Agent': 'Hacker-News-X/1.0',
      },
    });

    const storyIds: number[] = await response.json();

    if (!Array.isArray(storyIds) || storyIds.length === 0) {
      throw new Error(`No ${type} stories available`);
    }

    // Fetch details for the first 30 stories with concurrency control
    const concurrencyLimit = 10;
    const validStories = [];

    for (let i = 0; i < storyIds.length && validStories.length < 30; i += concurrencyLimit) {
      const batch = storyIds.slice(i, i + concurrencyLimit);

      const batchResults = await Promise.allSettled(
        batch.map(async (id) => {
          try {
            const storyResponse = await fetchWithRetry(`${HN_API_BASE}/item/${id}.json`, {
              headers: {
                'User-Agent': 'Hacker-News-X/1.0',
              },
            });

            const story = await storyResponse.json();

            // Only return valid stories (not deleted, dead, or other types)
            if (story && story.type === 'story' && !story.deleted && !story.dead) {
              return story;
            }
            return null;
          } catch (error) {
            console.warn(`Failed to fetch story ${id}:`, error);
            return null;
          }
        })
      );

      // Process batch results
      for (const result of batchResults) {
        if (result.status === 'fulfilled' && result.value) {
          validStories.push(result.value);
        }
      }
    }

    const processingTime = Date.now() - startTime;

    return NextResponse.json(validStories, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'X-Processing-Time': `${processingTime}ms`,
        'X-Stories-Count': validStories.length.toString(),
      },
    });
  } catch (error) {
    const processingTime = Date.now() - startTime;
    console.error('Error fetching stories:', error);

    const isTimeout = error instanceof Error && error.name === 'AbortError';
    const statusCode = isTimeout ? 504 : 500;
    const errorMessage = isTimeout ? 'Request timeout' : 'Failed to fetch stories';

    const headers: Record<string, string> = {
      'Cache-Control': 'no-cache',
      'X-Processing-Time': `${processingTime}ms`,
    };

    if (isTimeout) {
      headers['Retry-After'] = '30';
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? error instanceof Error ? error.message : 'Unknown error' : undefined
      },
      {
        status: statusCode,
        headers,
      }
    );
  }
}
