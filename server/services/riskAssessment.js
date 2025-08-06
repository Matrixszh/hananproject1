export async function calculateRiskScore(results, searchData) {
  const assessment = {
    overallRisk: 'low',
    riskScore: 0, // 0-100 scale
    factors: [],
    recommendations: [],
    details: {
      digitalFootprint: 'normal',
      privacyExposure: 'low',
      dataConsistency: 'high',
      suspiciousPatterns: []
    }
  };

  try {
    let riskScore = 0;
    const factors = [];

    // Analyze digital footprint size
    const footprintAnalysis = analyzeDigitalFootprint(results);
    riskScore += footprintAnalysis.score;
    factors.push(footprintAnalysis.factor);

    // Check for data inconsistencies
    const consistencyAnalysis = analyzeDataConsistency(results, searchData);
    riskScore += consistencyAnalysis.score;
    factors.push(consistencyAnalysis.factor);

    // Evaluate privacy exposure
    const privacyAnalysis = analyzePrivacyExposure(results);
    riskScore += privacyAnalysis.score;
    factors.push(privacyAnalysis.factor);

    // Check for suspicious patterns
    const patternAnalysis = analyzeSuspiciousPatterns(results, searchData);
    riskScore += patternAnalysis.score;
    factors.push(patternAnalysis.factor);

    // Determine overall risk level
    assessment.riskScore = Math.min(riskScore, 100);
    assessment.overallRisk = determineRiskLevel(assessment.riskScore);
    assessment.factors = factors;
    assessment.recommendations = generateRecommendations(assessment.riskScore, factors);

  } catch (error) {
    console.error('Risk assessment error:', error);
    assessment.error = error.message;
  }

  return assessment;
}

function analyzeDigitalFootprint(results) {
  let platformCount = 0;
  let publicDataPoints = 0;

  results.forEach(result => {
    if (result.data) {
      if (result.data.platforms) {
        platformCount += result.data.platforms.length;
      }
      if (result.data.socialMedia) {
        platformCount += result.data.socialMedia.length;
      }
      if (result.data.sources) {
        platformCount += result.data.sources.length;
        publicDataPoints += result.data.sources.length;
      }
    }
  });

  let score = 0;
  let level = 'normal';

  if (platformCount > 15) {
    score = 30;
    level = 'extensive';
  } else if (platformCount > 8) {
    score = 15;
    level = 'large';
  } else if (platformCount < 3) {
    score = 5;
    level = 'minimal';
  }

  return {
    score,
    factor: {
      type: 'digital_footprint',
      level,
      platformCount,
      publicDataPoints,
      description: `Digital footprint spans ${platformCount} platforms with ${publicDataPoints} public data points`
    }
  };
}

function analyzeDataConsistency(results, searchData) {
  const inconsistencies = [];
  let score = 0;

  // Check name consistency across platforms
  if (searchData.firstName && searchData.lastName) {
    const expectedName = `${searchData.firstName} ${searchData.lastName}`.toLowerCase();
    
    results.forEach(result => {
      if (result.data && result.data.sources) {
        result.data.sources.forEach(source => {
          if (source.data && source.data.displayName) {
            const foundName = source.data.displayName.toLowerCase();
            if (!foundName.includes(searchData.firstName.toLowerCase()) && 
                !foundName.includes(searchData.lastName.toLowerCase())) {
              inconsistencies.push({
                platform: source.platform,
                expected: expectedName,
                found: foundName,
                type: 'name_mismatch'
              });
            }
          }
        });
      }
    });
  }

  // Score based on inconsistencies
  if (inconsistencies.length > 3) {
    score = 25;
  } else if (inconsistencies.length > 1) {
    score = 10;
  }

  return {
    score,
    factor: {
      type: 'data_consistency',
      inconsistencies,
      level: inconsistencies.length > 3 ? 'high' : inconsistencies.length > 1 ? 'medium' : 'low',
      description: `Found ${inconsistencies.length} data inconsistencies across platforms`
    }
  };
}

function analyzePrivacyExposure(results) {
  let exposureScore = 0;
  const exposedData = [];

  results.forEach(result => {
    if (result.data) {
      // Check for exposed personal information
      if (result.data.sources) {
        result.data.sources.forEach(source => {
          if (source.data) {
            if (source.data.email) exposedData.push('email');
            if (source.data.phone) exposedData.push('phone');
            if (source.data.location) exposedData.push('location');
            if (source.data.profileUrl) exposedData.push('profile');
          }
        });
      }

      // Check social media exposure
      if (result.data.socialMedia) {
        result.data.socialMedia.forEach(social => {
          if (social.exists || social.status === 'found') {
            exposedData.push(`social_${social.platform}`);
          }
        });
      }
    }
  });

  const uniqueExposures = [...new Set(exposedData)];
  
  if (uniqueExposures.length > 10) {
    exposureScore = 35;
  } else if (uniqueExposures.length > 5) {
    exposureScore = 20;
  } else if (uniqueExposures.length > 2) {
    exposureScore = 10;
  }

  return {
    score: exposureScore,
    factor: {
      type: 'privacy_exposure',
      exposedData: uniqueExposures,
      level: exposureScore > 30 ? 'high' : exposureScore > 15 ? 'medium' : 'low',
      description: `${uniqueExposures.length} types of personal data exposed across platforms`
    }
  };
}

function analyzeSuspiciousPatterns(results, searchData) {
  const suspiciousPatterns = [];
  let score = 0;

  // Check for unusual username patterns
  const usernameResult = results.find(r => r.type === 'username');
  if (usernameResult && usernameResult.data.platforms) {
    const platforms = usernameResult.data.platforms;
    
    // Check for too many platforms with same username (could indicate fake accounts)
    if (platforms.length > 20) {
      suspiciousPatterns.push({
        type: 'excessive_platform_presence',
        description: 'Username found on unusually high number of platforms',
        severity: 'medium'
      });
      score += 15;
    }
  }

  // Check for email domain reputation
  if (searchData.email) {
    const domain = searchData.email.split('@')[1];
    if (isTemporaryEmailDomain(domain)) {
      suspiciousPatterns.push({
        type: 'temporary_email_domain',
        description: 'Email uses temporary/disposable email service',
        severity: 'high'
      });
      score += 25;
    }
  }

  // Check for age inconsistencies
  if (searchData.age) {
    const age = parseInt(searchData.age);
    if (age < 13 || age > 100) {
      suspiciousPatterns.push({
        type: 'unusual_age',
        description: 'Provided age is outside normal range',
        severity: 'medium'
      });
      score += 10;
    }
  }

  return {
    score,
    factor: {
      type: 'suspicious_patterns',
      patterns: suspiciousPatterns,
      level: score > 20 ? 'high' : score > 10 ? 'medium' : 'low',
      description: `${suspiciousPatterns.length} suspicious patterns detected`
    }
  };
}

function determineRiskLevel(score) {
  if (score >= 70) return 'very_high';
  if (score >= 50) return 'high';
  if (score >= 30) return 'medium';
  if (score >= 15) return 'low';
  return 'very_low';
}

function generateRecommendations(riskScore, factors) {
  const recommendations = [];

  if (riskScore >= 50) {
    recommendations.push('Consider implementing additional identity verification measures');
    recommendations.push('Review and limit public information exposure');
  }

  if (riskScore >= 30) {
    recommendations.push('Monitor for unusual account activity patterns');
    recommendations.push('Verify identity through multiple independent sources');
  }

  factors.forEach(factor => {
    switch (factor.type) {
      case 'digital_footprint':
        if (factor.level === 'extensive') {
          recommendations.push('Large digital footprint detected - verify authenticity of profiles');
        }
        break;
      case 'privacy_exposure':
        if (factor.level === 'high') {
          recommendations.push('High privacy exposure - consider data protection measures');
        }
        break;
      case 'suspicious_patterns':
        if (factor.patterns.length > 0) {
          recommendations.push('Suspicious patterns detected - conduct additional verification');
        }
        break;
    }
  });

  return [...new Set(recommendations)]; // Remove duplicates
}

function isTemporaryEmailDomain(domain) {
  const tempDomains = [
    '10minutemail.com', 'tempmail.org', 'guerrillamail.com', 
    'mailinator.com', 'throwaway.email', 'temp-mail.org'
  ];
  return tempDomains.includes(domain.toLowerCase());
}