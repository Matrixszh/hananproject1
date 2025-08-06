export async function generateReport(results, searchData) {
  const report = {
    executiveSummary: generateExecutiveSummary(results, searchData),
    keyFindings: generateKeyFindings(results),
    recommendations: generateRecommendations(results),
    methodology: generateMethodology(results),
    sources: compileSources(results),
    timestamp: new Date().toISOString()
  };

  return report;
}

function generateExecutiveSummary(results, searchData) {
  const summary = {
    targetProfile: {
      searchCriteria: Object.keys(searchData),
      identityConfidence: calculateIdentityConfidence(results),
      primaryIdentifiers: extractPrimaryIdentifiers(searchData)
    },
    digitalFootprint: {
      platformCount: countPlatforms(results),
      onlinePresence: assessOnlinePresence(results),
      crossPlatformCorrelation: countCorrelations(results)
    },
    securityPosture: {
      breachExposure: hasBreachExposure(results),
      breachCount: countBreaches(results),
      securityScore: calculateSecurityScore(results)
    }
  };

  return summary;
}

function generateKeyFindings(results) {
  const findings = [];

  // Check for high-confidence correlations
  if (results.findings?.correlations?.confidence?.overall === 'high') {
    findings.push({
      title: 'High-Confidence Identity Correlation',
      description: 'Multiple data sources confirm consistent identity patterns',
      severity: 'high',
      impact: 'Strong evidence of authentic identity with verifiable cross-references',
      evidence: results.findings.correlations.matches || []
    });
  }

  // Check for security breaches
  if (results.findings?.breaches?.length > 0) {
    findings.push({
      title: 'Data Breach Exposure Detected',
      description: `Email address found in ${results.findings.breaches.length} data breach(es)`,
      severity: 'critical',
      impact: 'Personal information may be compromised and available to malicious actors',
      evidence: results.findings.breaches.map(b => ({
        breach: b.name,
        date: b.breachDate,
        dataTypes: b.dataClasses
      }))
    });
  }

  // Check for extensive digital footprint
  const platformCount = countPlatforms(results);
  if (platformCount > 10) {
    findings.push({
      title: 'Extensive Digital Footprint',
      description: `Presence detected across ${platformCount} platforms`,
      severity: 'medium',
      impact: 'Large attack surface for social engineering and privacy risks',
      evidence: results.findings?.socialMedia?.map(sm => sm.platform) || []
    });
  }

  // Check for professional presence
  const professionalPlatforms = results.findings?.socialMedia?.filter(sm => 
    ['LinkedIn', 'GitHub', 'AngelList'].includes(sm.platform) && sm.found
  ) || [];
  
  if (professionalPlatforms.length >= 2) {
    findings.push({
      title: 'Professional Online Presence',
      description: 'Strong presence on professional networking platforms',
      severity: 'low',
      impact: 'Indicates legitimate professional identity with career history',
      evidence: professionalPlatforms.map(p => p.platform)
    });
  }

  return findings;
}

function generateRecommendations(results) {
  const recommendations = [];

  // Security recommendations
  if (hasBreachExposure(results)) {
    recommendations.push({
      title: 'Immediate Password Security Action Required',
      description: 'Email address found in data breaches - immediate action needed',
      priority: 'critical',
      timeframe: 'Immediate (within 24 hours)',
      actions: [
        'Change passwords on all accounts associated with this email',
        'Enable two-factor authentication where available',
        'Monitor accounts for suspicious activity',
        'Consider using a password manager',
        'Set up credit monitoring if financial data was exposed'
      ]
    });
  }

  // Privacy recommendations
  const platformCount = countPlatforms(results);
  if (platformCount > 8) {
    recommendations.push({
      title: 'Digital Footprint Management',
      description: 'Large online presence increases privacy and security risks',
      priority: 'high',
      timeframe: '1-2 weeks',
      actions: [
        'Review privacy settings on all social media accounts',
        'Remove or deactivate unused accounts',
        'Limit personal information sharing',
        'Use different usernames across platforms',
        'Regular audit of online presence'
      ]
    });
  }

  // Identity verification recommendations
  if (results.findings?.correlations?.confidence?.overall !== 'high') {
    recommendations.push({
      title: 'Identity Verification Enhancement',
      description: 'Low correlation confidence suggests need for additional verification',
      priority: 'medium',
      timeframe: '1 week',
      actions: [
        'Verify identity through multiple independent sources',
        'Cross-reference with official documents',
        'Conduct additional background checks if required',
        'Use professional verification services'
      ]
    });
  }

  return recommendations;
}

function generateMethodology(results) {
  return {
    searchApproach: 'Comprehensive multi-source OSINT investigation',
    dataSources: results.metadata?.sourcesQueried || [],
    verificationMethods: [
      'Cross-platform correlation analysis',
      'Pattern recognition and matching',
      'Breach database verification',
      'Domain and infrastructure analysis',
      'Social media enumeration'
    ],
    limitations: [
      'Results based on publicly available information only',
      'Some platforms may block automated queries',
      'Information accuracy depends on source reliability',
      'Real-time data may have changed since collection'
    ],
    confidence: results.findings?.correlations?.confidence?.overall || 'medium'
  };
}

function compileSources(results) {
  const sources = [];

  // Add email sources
  if (results.findings?.breaches) {
    sources.push({
      type: 'breach_database',
      name: 'Data Breach Databases',
      description: 'Aggregated breach data from multiple sources',
      reliability: 'high',
      lastUpdated: new Date().toISOString()
    });
  }

  // Add social media sources
  if (results.findings?.socialMedia) {
    const platforms = [...new Set(results.findings.socialMedia.map(sm => sm.platform))];
    platforms.forEach(platform => {
      sources.push({
        type: 'social_media',
        name: platform,
        description: `${platform} platform analysis`,
        reliability: 'medium',
        lastUpdated: new Date().toISOString()
      });
    });
  }

  // Add domain sources
  if (results.findings?.domains) {
    sources.push({
      type: 'domain_intelligence',
      name: 'Domain and DNS Analysis',
      description: 'WHOIS, DNS, and domain reputation data',
      reliability: 'high',
      lastUpdated: new Date().toISOString()
    });
  }

  return sources;
}

// Helper functions
function calculateIdentityConfidence(results) {
  const correlationConfidence = results.findings?.correlations?.confidence?.overall;
  const breachCount = countBreaches(results);
  const platformCount = countPlatforms(results);

  if (correlationConfidence === 'high' && platformCount > 5) return 'high';
  if (correlationConfidence === 'medium' && platformCount > 3) return 'medium';
  return 'low';
}

function extractPrimaryIdentifiers(searchData) {
  const identifiers = [];
  if (searchData.email) identifiers.push('email');
  if (searchData.username) identifiers.push('username');
  if (searchData.phone) identifiers.push('phone');
  if (searchData.fullName || (searchData.firstName && searchData.lastName)) identifiers.push('name');
  return identifiers;
}

function countPlatforms(results) {
  return results.findings?.socialMedia?.filter(sm => sm.found).length || 0;
}

function assessOnlinePresence(results) {
  const count = countPlatforms(results);
  if (count > 10) return 'extensive';
  if (count > 5) return 'moderate';
  if (count > 2) return 'limited';
  return 'minimal';
}

function countCorrelations(results) {
  return results.findings?.correlations?.matches?.length || 0;
}

function hasBreachExposure(results) {
  return (results.findings?.breaches?.length || 0) > 0;
}

function countBreaches(results) {
  return results.findings?.breaches?.length || 0;
}

function calculateSecurityScore(results) {
  let score = 100;
  
  // Deduct for breaches
  const breachCount = countBreaches(results);
  score -= breachCount * 20;
  
  // Deduct for large digital footprint
  const platformCount = countPlatforms(results);
  if (platformCount > 10) score -= 15;
  else if (platformCount > 5) score -= 10;
  
  return Math.max(score, 0);
}