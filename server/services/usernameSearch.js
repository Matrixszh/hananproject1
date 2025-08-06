export async function searchByUsername(username) {
  const results = {
    username,
    platforms: []
  };

  // Define platforms to check
  const platforms = [
    { name: 'GitHub', url: `https://github.com/${username}` },
    { name: 'Twitter', url: `https://twitter.com/${username}` },
    { name: 'Instagram', url: `https://instagram.com/${username}` },
    { name: 'LinkedIn', url: `https://linkedin.com/in/${username}` },
    { name: 'Reddit', url: `https://reddit.com/user/${username}` },
    { name: 'YouTube', url: `https://youtube.com/@${username}` },
    { name: 'TikTok', url: `https://tiktok.com/@${username}` },
    { name: 'Twitch', url: `https://twitch.tv/${username}` }
  ];

  // Check each platform
  for (const platform of platforms) {
    try {
      const response = await fetch(platform.url, {
        method: 'HEAD',
        timeout: 3000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      results.platforms.push({
        platform: platform.name,
        url: platform.url,
        exists: response.status === 200,
        status: response.status,
        confidence: response.status === 200 ? 'medium' : 'low'
      });

    } catch (error) {
      results.platforms.push({
        platform: platform.name,
        url: platform.url,
        exists: false,
        error: 'Connection failed',
        confidence: 'unknown'
      });
    }

    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  return results;
}