import express from 'express';
import axios from 'axios';

const router = express.Router();

// In-memory cache to respect Meta rate limits (cache for 5 minutes)
let cachedStories = null;
let cacheTime = 0;
const CACHE_DURATION_MS = 5 * 60 * 1000;

router.get('/stories', async (req, res) => {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID || process.env.INSTAGRAM_ACCOUNT_ID;

  // If no Meta API token is configured in environment
  if (!token || !userId) {
    return res.json({
      connected: false,
      handle: 'shreesaibhajan',
      profileUrl: 'https://www.instagram.com/shreesaibhajan/',
      storiesUrl: 'https://www.instagram.com/stories/shreesaibhajan/',
      reelsUrl: 'https://www.instagram.com/shreesaibhajan/reels/',
      items: [],
      message: 'Meta Instagram Graph API token is required to query live stories programmatically.'
    });
  }

  // Return cached response if valid
  const now = Date.now();
  if (cachedStories && (now - cacheTime < CACHE_DURATION_MS)) {
    return res.json({ connected: true, ...cachedStories });
  }

  try {
    // 1. Fetch live 24h stories
    const storiesRes = await axios.get(`https://graph.facebook.com/v24.0/${userId}/stories`, {
      params: {
        fields: 'id,media_type,media_url,permalink,timestamp',
        access_token: token
      },
      timeout: 8000
    });

    const stories = storiesRes.data?.data || [];

    // 2. If no active 24h stories, fetch latest media (posts/reels)
    let media = [];
    if (stories.length === 0) {
      const mediaRes = await axios.get(`https://graph.facebook.com/v24.0/${userId}/media`, {
        params: {
          fields: 'id,caption,media_type,media_url,permalink,thumbnail_url,timestamp',
          limit: 6,
          access_token: token
        },
        timeout: 8000
      });
      media = mediaRes.data?.data || [];
    }

    cachedStories = {
      handle: 'shreesaibhajan',
      profileUrl: 'https://www.instagram.com/shreesaibhajan/',
      storiesUrl: 'https://www.instagram.com/stories/shreesaibhajan/',
      reelsUrl: 'https://www.instagram.com/shreesaibhajan/reels/',
      hasActiveStories: stories.length > 0,
      stories,
      media,
      fetchedAt: new Date().toISOString()
    };
    cacheTime = now;

    return res.json({ connected: true, ...cachedStories });
  } catch (err) {
    console.error('[Instagram API Error]:', err.response?.data || err.message);
    return res.status(502).json({
      connected: false,
      error: 'Failed to fetch from Meta Instagram Graph API',
      details: err.response?.data?.error?.message || err.message,
      profileUrl: 'https://www.instagram.com/shreesaibhajan/',
      storiesUrl: 'https://www.instagram.com/stories/shreesaibhajan/'
    });
  }
});

export default router;

