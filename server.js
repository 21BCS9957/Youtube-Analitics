const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// YouTube API configuration
const YOUTUBE_API_KEY = 'AIzaSyAQb2l7P0P4td_GLYjIcasDs3OslxM4WJQ'; // Your YouTube Data API key
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

// Helper function to extract channel ID from various YouTube URL formats
function extractChannelId(url) {
  const patterns = [
    { regex: /youtube\.com\/channel\/([a-zA-Z0-9_-]+)/, type: 'channel' },
    { regex: /youtube\.com\/c\/([a-zA-Z0-9_-]+)/, type: 'custom' },
    { regex: /youtube\.com\/@([a-zA-Z0-9_.-]+)/, type: 'handle' },
    { regex: /youtube\.com\/user\/([a-zA-Z0-9_-]+)/, type: 'user' }
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern.regex);
    if (match) {
      return { type: pattern.type, value: match[1] };
    }
  }
  return null;
}

// Get channel info by handle/username
async function getChannelByHandle(handle) {
  try {
    const response = await axios.get(`${YOUTUBE_API_BASE}/search`, {
      params: {
        part: 'snippet',
        q: handle,
        type: 'channel',
        key: YOUTUBE_API_KEY,
        maxResults: 1
      }
    });
    
    if (response.data.items && response.data.items.length > 0) {
      return response.data.items[0].snippet.channelId;
    }
    return null;
  } catch (error) {
    console.error('Error getting channel by handle:', error);
    return null;
  }
}

// Get channel statistics
async function getChannelStats(channelId) {
  try {
    const response = await axios.get(`${YOUTUBE_API_BASE}/channels`, {
      params: {
        part: 'snippet,statistics',
        id: channelId,
        key: YOUTUBE_API_KEY
      }
    });
    
    if (response.data.items && response.data.items.length > 0) {
      const channel = response.data.items[0];
      return {
        name: channel.snippet.title,
        description: channel.snippet.description,
        subscriberCount: parseInt(channel.statistics.subscriberCount) || 0,
        videoCount: parseInt(channel.statistics.videoCount) || 0,
        viewCount: parseInt(channel.statistics.viewCount) || 0,
        thumbnail: channel.snippet.thumbnails?.high?.url || null,
        createdAt: channel.snippet.publishedAt
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting channel stats:', error);
    return null;
  }
}

// Get recent videos for better analysis
async function getRecentVideos(channelId) {
  try {
    const response = await axios.get(`${YOUTUBE_API_BASE}/search`, {
      params: {
        part: 'snippet',
        channelId: channelId,
        order: 'date',
        type: 'video',
        key: YOUTUBE_API_KEY,
        maxResults: 10
      }
    });
    
    return response.data.items || [];
  } catch (error) {
    console.error('Error getting recent videos:', error);
    return [];
  }
}

// Main endpoint to analyze YouTube channel
app.post('/api/analyze-channel', async (req, res) => {
  try {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }
    
    // Extract channel info from URL
    const channelInfo = extractChannelId(url);
    if (!channelInfo) {
      return res.status(400).json({ error: 'Invalid YouTube channel URL' });
    }
    
    // Demo mode - generate realistic data based on the URL
    if (YOUTUBE_API_KEY === 'DEMO_KEY') {
      console.log('Running in demo mode - generating sample data');
      
      // Generate realistic demo data based on the channel name/handle
      const channelName = channelInfo.value.replace(/[_-]/g, ' ').replace(/@/, '');
      const subscriberCount = Math.floor(Math.random() * 500000) + 10000;
      const videoCount = Math.floor(Math.random() * 300) + 50;
      const viewCount = subscriberCount * (Math.floor(Math.random() * 50) + 10);
      
      const demoChannel = {
        name: channelName.charAt(0).toUpperCase() + channelName.slice(1),
        description: `Welcome to ${channelName}! We create amazing content for our community. Join us for tutorials, entertainment, and much more. Subscribe for weekly uploads and become part of our growing family!`,
        subscriberCount,
        videoCount,
        viewCount,
        thumbnail: null,
        createdAt: new Date(Date.now() - Math.random() * 5 * 365 * 24 * 60 * 60 * 1000).toISOString()
      };
      
      // Analyze niche based on channel name
      const analysisText = demoChannel.description.toLowerCase();
      const niches = {
        'Tech & Gaming': ['tech', 'technology', 'gaming', 'review', 'unboxing', 'smartphone', 'laptop', 'pc', 'mobile', 'gadget', 'software', 'app', 'ai', 'coding', 'programming'],
        'Education & Tutorials': ['tutorial', 'learn', 'education', 'course', 'teach', 'how to', 'guide', 'lesson', 'study', 'academic', 'explain', 'tips', 'tricks'],
        'Entertainment': ['comedy', 'funny', 'entertainment', 'fun', 'joke', 'meme', 'reaction', 'vlog', 'lifestyle', 'challenge', 'prank', 'story'],
        'Music & Arts': ['music', 'song', 'artist', 'cover', 'instrument', 'art', 'drawing', 'painting', 'creative', 'dance', 'performance'],
        'Fitness & Health': ['fitness', 'workout', 'health', 'exercise', 'gym', 'nutrition', 'diet', 'wellness', 'yoga', 'meditation', 'weight'],
        'Business & Finance': ['business', 'finance', 'money', 'investment', 'entrepreneur', 'marketing', 'economics', 'startup', 'success'],
        'Food & Cooking': ['cooking', 'recipe', 'food', 'kitchen', 'chef', 'baking', 'restaurant', 'cuisine', 'meal', 'delicious'],
        'Travel & Adventure': ['travel', 'adventure', 'explore', 'journey', 'vacation', 'destination', 'culture', 'trip', 'world'],
        'Beauty & Fashion': ['beauty', 'fashion', 'makeup', 'style', 'skincare', 'outfit', 'cosmetics', 'hair', 'nails'],
        'News & Politics': ['news', 'politics', 'current events', 'discussion', 'analysis', 'opinion', 'debate', 'breaking']
      };
      
      const detectedNiches = [];
      for (const [niche, keywords] of Object.entries(niches)) {
        let score = 0;
        keywords.forEach(keyword => {
          const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
          const matches = analysisText.match(regex);
          if (matches) {
            score += matches.length;
          }
        });
        
        if (score > 0) {
          detectedNiches.push({ niche, score });
        }
      }
      
      const sortedNiches = detectedNiches.sort((a, b) => b.score - a.score).slice(0, 5);
      if (sortedNiches.length === 0) {
        sortedNiches.push({ niche: 'Entertainment', score: 5 });
      }
      
      // Generate optimization tips
      const avgViews = demoChannel.videoCount > 0 ? demoChannel.viewCount / demoChannel.videoCount : 0;
      const mainNiche = sortedNiches[0]?.niche || 'General';
      
      const tips = [];
      tips.push("📅 Consistency is key - Maintain a regular upload schedule (2-3x per week optimal)");
      tips.push("🎨 Thumbnail mastery - Use bright colors, clear faces, and bold text under 6 words");
      tips.push("🔍 SEO optimization - Include primary keywords in first 60 characters of title");
      
      if (demoChannel.subscriberCount < 1000) {
        tips.push("🚀 Focus on watch time - YouTube prioritizes retention over views for growth");
        tips.push("💬 Community engagement - Reply to every comment in first 2 hours");
        tips.push("🤝 Collaborate early - Partner with similar-sized creators in your niche");
        tips.push("📱 Create YouTube Shorts - 15-60 second vertical videos get massive reach");
      } else if (demoChannel.subscriberCount < 10000) {
        tips.push("📊 Analytics deep-dive - Double down on your top 3 performing video types");
        tips.push("🎯 Playlist strategy - Create 5+ playlists to increase session duration");
        tips.push("📧 Email capture - Use community tab and descriptions to build email list");
      } else if (demoChannel.subscriberCount < 100000) {
        tips.push("💰 Monetization focus - Enable memberships, Super Chat, and brand partnerships");
        tips.push("🎪 Live streaming - Weekly live streams boost community and algorithm favor");
        tips.push("🏷️ Merchandise opportunities - Your audience size supports product sales");
      } else {
        tips.push("🌟 Brand partnerships - Premium sponsors pay $2000+ per 100K views");
        tips.push("📚 Course creation - Educational content in your niche can generate 6-figures");
        tips.push("🎭 Multiple channels - Consider sub-niches for additional revenue streams");
      }
      
      // Generate competitor data
      const competitors = generateCompetitors(mainNiche, demoChannel.subscriberCount);
      
      // Generate demo recent videos
      const demoVideos = [
        {
          title: `Amazing ${mainNiche} Content - Episode 1`,
          publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          thumbnail: null
        },
        {
          title: `Best ${mainNiche} Tips and Tricks`,
          publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          thumbnail: null
        },
        {
          title: `${mainNiche} Tutorial for Beginners`,
          publishedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
          thumbnail: null
        }
      ];
      
      return res.json({
        channel: demoChannel,
        niches: sortedNiches,
        optimizationTips: tips.slice(0, 8),
        competitors,
        recentVideos: demoVideos,
        demo: true
      });
    }
    
    // Real API mode
    let channelId = channelInfo.value;
    
    // If it's a handle or custom URL, we need to get the actual channel ID
    if (channelInfo.type === 'handle' || channelInfo.type === 'custom' || channelInfo.type === 'user') {
      channelId = await getChannelByHandle(channelInfo.value);
      if (!channelId) {
        return res.status(404).json({ error: 'Channel not found' });
      }
    }
    
    // Get channel statistics
    const channelStats = await getChannelStats(channelId);
    if (!channelStats) {
      return res.status(404).json({ error: 'Channel statistics not available' });
    }
    
    // Get recent videos for better analysis
    const recentVideos = await getRecentVideos(channelId);
    
    // Analyze niche based on description and video titles
    const videoTitles = recentVideos.map(video => video.snippet.title).join(' ');
    const analysisText = `${channelStats.description} ${videoTitles}`.toLowerCase();
    
    // Niche detection logic
    const niches = {
      'Tech & Gaming': ['tech', 'technology', 'gaming', 'review', 'unboxing', 'smartphone', 'laptop', 'pc', 'mobile', 'gadget', 'software', 'app', 'ai', 'coding', 'programming'],
      'Education & Tutorials': ['tutorial', 'learn', 'education', 'course', 'teach', 'how to', 'guide', 'lesson', 'study', 'academic', 'explain', 'tips', 'tricks'],
      'Entertainment': ['comedy', 'funny', 'entertainment', 'fun', 'joke', 'meme', 'reaction', 'vlog', 'lifestyle', 'challenge', 'prank', 'story'],
      'Music & Arts': ['music', 'song', 'artist', 'cover', 'instrument', 'art', 'drawing', 'painting', 'creative', 'dance', 'performance'],
      'Fitness & Health': ['fitness', 'workout', 'health', 'exercise', 'gym', 'nutrition', 'diet', 'wellness', 'yoga', 'meditation', 'weight'],
      'Business & Finance': ['business', 'finance', 'money', 'investment', 'entrepreneur', 'marketing', 'economics', 'startup', 'success'],
      'Food & Cooking': ['cooking', 'recipe', 'food', 'kitchen', 'chef', 'baking', 'restaurant', 'cuisine', 'meal', 'delicious'],
      'Travel & Adventure': ['travel', 'adventure', 'explore', 'journey', 'vacation', 'destination', 'culture', 'trip', 'world'],
      'Beauty & Fashion': ['beauty', 'fashion', 'makeup', 'style', 'skincare', 'outfit', 'cosmetics', 'hair', 'nails'],
      'News & Politics': ['news', 'politics', 'current events', 'discussion', 'analysis', 'opinion', 'debate', 'breaking']
    };
    
    const detectedNiches = [];
    for (const [niche, keywords] of Object.entries(niches)) {
      let score = 0;
      keywords.forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
        const matches = analysisText.match(regex);
        if (matches) {
          score += matches.length;
        }
      });
      
      if (score > 0) {
        detectedNiches.push({ niche, score });
      }
    }
    
    const sortedNiches = detectedNiches.sort((a, b) => b.score - a.score).slice(0, 5);
    
    // Generate optimization tips
    const avgViews = channelStats.videoCount > 0 ? channelStats.viewCount / channelStats.videoCount : 0;
    const mainNiche = sortedNiches[0]?.niche || 'General';
    
    const tips = [];
    tips.push("📅 Consistency is key - Maintain a regular upload schedule (2-3x per week optimal)");
    tips.push("🎨 Thumbnail mastery - Use bright colors, clear faces, and bold text under 6 words");
    tips.push("🔍 SEO optimization - Include primary keywords in first 60 characters of title");
    
    if (channelStats.subscriberCount < 1000) {
      tips.push("🚀 Focus on watch time - YouTube prioritizes retention over views for growth");
      tips.push("💬 Community engagement - Reply to every comment in first 2 hours");
      tips.push("🤝 Collaborate early - Partner with similar-sized creators in your niche");
      tips.push("📱 Create YouTube Shorts - 15-60 second vertical videos get massive reach");
    } else if (channelStats.subscriberCount < 10000) {
      tips.push("📊 Analytics deep-dive - Double down on your top 3 performing video types");
      tips.push("🎯 Playlist strategy - Create 5+ playlists to increase session duration");
      tips.push("📧 Email capture - Use community tab and descriptions to build email list");
    } else if (channelStats.subscriberCount < 100000) {
      tips.push("💰 Monetization focus - Enable memberships, Super Chat, and brand partnerships");
      tips.push("🎪 Live streaming - Weekly live streams boost community and algorithm favor");
      tips.push("🏷️ Merchandise opportunities - Your audience size supports product sales");
    } else {
      tips.push("🌟 Brand partnerships - Premium sponsors pay $2000+ per 100K views");
      tips.push("📚 Course creation - Educational content in your niche can generate 6-figures");
      tips.push("🎭 Multiple channels - Consider sub-niches for additional revenue streams");
    }
    
    // Generate competitor data
    const competitors = generateCompetitors(mainNiche, channelStats.subscriberCount);
    
    res.json({
      channel: channelStats,
      niches: sortedNiches,
      optimizationTips: tips.slice(0, 8),
      competitors,
      recentVideos: recentVideos.slice(0, 5).map(video => ({
        title: video.snippet.title,
        publishedAt: video.snippet.publishedAt,
        thumbnail: video.snippet.thumbnails?.medium?.url
      }))
    });
    
  } catch (error) {
    console.error('Error analyzing channel:', error);
    res.status(500).json({ error: 'Failed to analyze channel' });
  }
});

// Helper function to generate competitor data
function generateCompetitors(niche, subscriberCount) {
  const baseCompetitors = {
    'Tech & Gaming': [
      { name: "TechReview Pro", base: 1.2 }, { name: "Gaming Masters", base: 0.8 },
      { name: "Digital Trends Hub", base: 2.1 }, { name: "Tech Insider", base: 0.6 }
    ],
    'Education & Tutorials': [
      { name: "Learn Fast Academy", base: 1.5 }, { name: "Skill Builder Pro", base: 0.9 },
      { name: "Knowledge Hub", base: 1.8 }, { name: "Tutorial Master", base: 0.7 }
    ],
    'Entertainment': [
      { name: "Comedy Central Hub", base: 1.3 }, { name: "Fun Times Media", base: 0.8 },
      { name: "Entertainment Plus", base: 2.0 }, { name: "Laugh Factory", base: 0.5 }
    ],
    'Business & Finance': [
      { name: "Money Mastery", base: 1.4 }, { name: "Business Insights", base: 0.9 },
      { name: "Financial Freedom", base: 1.7 }, { name: "Success Stories", base: 0.6 }
    ]
  };
  
  const defaultCompetitors = [
    { name: "Content Creator Pro", base: 1.2 }, { name: "Video Master Hub", base: 0.8 },
    { name: "Channel Growth Expert", base: 1.6 }, { name: "Creator Academy", base: 0.7 }
  ];
  
  const competitors = baseCompetitors[niche] || defaultCompetitors;
  
  return competitors.map(comp => ({
    name: comp.name,
    subscribers: formatNumber(subscriberCount * comp.base),
    initial: comp.name.charAt(0)
  }));
}

function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return Math.round(num).toString();
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'YouTube Analyzer API is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 YouTube Analyzer API server running on http://localhost:${PORT}`);
  console.log(`📝 Health check: http://localhost:${PORT}/api/health`);
});