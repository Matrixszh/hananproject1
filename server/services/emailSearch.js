import crypto from 'crypto';
import fetch from 'node-fetch';

export async function searchByEmail(email) {
  const results = {
    email,
    platforms: [],
    breaches: [],
    domain: email.split('@')[1]
  };

  try {
    // Check Gravatar (real API)
    const gravatarResult = await checkGravatar(email);
    if (gravatarResult.exists) {
      results.platforms.push({
        platform: 'Gravatar',
        exists: true,
        url: gravatarResult.url,
        confidence: 'high'
      });
    }

    // Check common platforms by email pattern
    const emailPrefix = email.split('@')[0];
    const commonPlatforms = [
      { name: 'GitHub', url: `https://github.com/${emailPrefix}` },
      { name: 'Twitter', url: `https://twitter.com/${emailPrefix}` },
      { name: 'LinkedIn', url: `https://linkedin.com/in/${emailPrefix}` }
    ];

    for (const platform of commonPlatforms) {
      results.platforms.push({
        platform: platform.name,
        exists: null, // Would need manual verification
        url: platform.url,
        confidence: 'low',
        note: 'Pattern-based suggestion - requires manual verification'
      });
    }

    // Simulate breach check (in real implementation, use HaveIBeenPwned API)
    if (email.includes('test') || email.includes('demo')) {
      results.breaches.push({
        name: 'Example Breach 2019',
        date: '2019-01-01',
        description: 'Demo breach for testing purposes',
        dataTypes: ['Email addresses', 'Passwords']
      });
    }

  } catch (error) {
    console.error('Email search error:', error);
  }

  return results;
}

async function checkGravatar(email) {
  try {
    const hash = crypto.createHash('md5').update(email.toLowerCase().trim()).digest('hex');
    const response = await fetch(`https://www.gravatar.com/avatar/${hash}?d=404`, {
      method: 'HEAD',
      timeout: 5000
    });
    
    return {
      exists: response.ok,
      url: response.ok ? `https://gravatar.com/${hash}` : null
    };
  } catch (error) {
    return { exists: false, url: null };
  }
}