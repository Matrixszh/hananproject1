export async function correlateResults(results, searchData) {
  const correlations = [];

  try {
    // Cross-platform username correlation
    const usernameCorrelations = findUsernameCorrelations(results);
    correlations.push(...usernameCorrelations);

    // Email-name correlations
    const emailNameCorrelations = findEmailNameCorrelations(results, searchData);
    correlations.push(...emailNameCorrelations);

    // Social media cross-references
    const socialCorrelations = findSocialMediaCorrelations(results);
    correlations.push(...socialCorrelations);

    // Location-based correlations
    const locationCorrelations = findLocationCorrelations(results, searchData);
    correlations.push(...locationCorrelations);

    // Temporal correlations (account creation dates, activity patterns)
    const temporalCorrelations = findTemporalCorrelations(results);
    correlations.push(...temporalCorrelations);

  } catch (error) {
    console.error('Correlation engine error:', error);
  }

  return correlations;
}

function findUsernameCorrelations(results) {
  const correlations = [];
  const usernameResult = results.find(r => r.type === 'username');
  
  if (!usernameResult || !usernameResult.data.platforms) return correlations;

  const platforms = usernameResult.data.platforms;
  
  // Find platforms where the same username exists
  const activePlatforms = platforms.filter(p => p.status !== 'error');
  
  if (activePlatforms.length > 1) {
    correlations.push({
      type: 'username_consistency',
      confidence: 'high',
      description: `Username found across ${activePlatforms.length} platforms`,
      platforms: activePlatforms.map(p => p.platform),
      strength: activePlatforms.length > 3 ? 'strong' : 'moderate'
    });
  }

  return correlations;
}

function findEmailNameCorrelations(results, searchData) {
  const correlations = [];
  const emailResult = results.find(r => r.type === 'email');
  const nameResult = results.find(r => r.type === 'name');

  if (!emailResult || !searchData.email) return correlations;

  const emailPrefix = searchData.email.split('@')[0].toLowerCase();
  
  // Check if email prefix matches name patterns
  if (searchData.firstName && searchData.lastName) {
    const firstName = searchData.firstName.toLowerCase();
    const lastName = searchData.lastName.toLowerCase();
    
    const namePatterns = [
      firstName + lastName,
      firstName + '.' + lastName,
      firstName + '_' + lastName,
      firstName[0] + lastName,
      firstName + lastName[0]
    ];

    const matchingPatterns = namePatterns.filter(pattern => 
      emailPrefix.includes(pattern) || pattern.includes(emailPrefix)
    );

    if (matchingPatterns.length > 0) {
      correlations.push({
        type: 'email_name_match',
        confidence: 'high',
        description: 'Email prefix correlates with name pattern',
        matchedPatterns: matchingPatterns,
        strength: 'strong'
      });
    }
  }

  return correlations;
}

function findSocialMediaCorrelations(results) {
  const correlations = [];
  const allSocialMedia = [];

  // Collect all social media findings
  results.forEach(result => {
    if (result.data.socialMedia) {
      allSocialMedia.push(...result.data.socialMedia.map(sm => ({
        ...sm,
        sourceType: result.type
      })));
    }
  });

  // Find common platforms
  const platformCounts = {};
  allSocialMedia.forEach(sm => {
    if (!platformCounts[sm.platform]) {
      platformCounts[sm.platform] = [];
    }
    platformCounts[sm.platform].push(sm.sourceType);
  });

  // Identify platforms found through multiple search types
  Object.entries(platformCounts).forEach(([platform, sources]) => {
    if (sources.length > 1) {
      correlations.push({
        type: 'cross_platform_presence',
        confidence: 'high',
        description: `${platform} presence confirmed through multiple search types`,
        platform,
        sources: [...new Set(sources)],
        strength: 'strong'
      });
    }
  });

  return correlations;
}

function findLocationCorrelations(results, searchData) {
  const correlations = [];

  if (!searchData.location) return correlations;

  // Check if location appears in professional profiles
  results.forEach(result => {
    if (result.data.sources) {
      result.data.sources.forEach(source => {
        if (source.data && source.data.location) {
          const similarity = calculateLocationSimilarity(
            searchData.location, 
            source.data.location
          );
          
          if (similarity > 0.7) {
            correlations.push({
              type: 'location_verification',
              confidence: 'medium',
              description: `Location matches ${source.platform} profile`,
              platform: source.platform,
              providedLocation: searchData.location,
              foundLocation: source.data.location,
              similarity,
              strength: 'moderate'
            });
          }
        }
      });
    }
  });

  return correlations;
}

function findTemporalCorrelations(results) {
  const correlations = [];
  const timestamps = [];

  // Collect timestamps from various sources
  results.forEach(result => {
    if (result.data.sources) {
      result.data.sources.forEach(source => {
        if (source.data && source.data.createdAt) {
          timestamps.push({
            platform: source.platform,
            timestamp: source.data.createdAt,
            type: 'account_creation'
          });
        }
      });
    }
  });

  // Analyze temporal patterns
  if (timestamps.length > 1) {
    const sortedTimestamps = timestamps.sort((a, b) => 
      new Date(a.timestamp) - new Date(b.timestamp)
    );

    correlations.push({
      type: 'temporal_pattern',
      confidence: 'medium',
      description: 'Account creation timeline analysis',
      timeline: sortedTimestamps,
      pattern: analyzeTemporalPattern(sortedTimestamps),
      strength: 'moderate'
    });
  }

  return correlations;
}

function calculateLocationSimilarity(loc1, loc2) {
  if (!loc1 || !loc2) return 0;
  
  const normalize = (str) => str.toLowerCase().replace(/[^a-z0-9]/g, '');
  const norm1 = normalize(loc1);
  const norm2 = normalize(loc2);
  
  if (norm1 === norm2) return 1;
  
  // Simple substring matching
  if (norm1.includes(norm2) || norm2.includes(norm1)) return 0.8;
  
  // Check for common words
  const words1 = norm1.split(/\s+/);
  const words2 = norm2.split(/\s+/);
  const commonWords = words1.filter(word => words2.includes(word));
  
  return commonWords.length / Math.max(words1.length, words2.length);
}

function analyzeTemporalPattern(timestamps) {
  if (timestamps.length < 2) return 'insufficient_data';
  
  const timeGaps = [];
  for (let i = 1; i < timestamps.length; i++) {
    const gap = new Date(timestamps[i].timestamp) - new Date(timestamps[i-1].timestamp);
    timeGaps.push(gap / (1000 * 60 * 60 * 24)); // Convert to days
  }
  
  const avgGap = timeGaps.reduce((sum, gap) => sum + gap, 0) / timeGaps.length;
  
  if (avgGap < 30) return 'rapid_account_creation';
  if (avgGap < 365) return 'regular_account_creation';
  return 'sporadic_account_creation';
}