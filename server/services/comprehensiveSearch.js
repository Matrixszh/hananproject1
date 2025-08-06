import { searchByEmail } from './emailSearch.js';
import { searchByName } from './nameSearch.js';
import { searchByUsername } from './usernameSearch.js';
import { searchByPhone } from './phoneSearch.js';

export async function comprehensiveSearch(searchData) {
  const results = {
    searchId: `SEARCH-${Date.now()}`,
    timestamp: new Date().toISOString(),
    searchData,
    results: {
      email: null,
      username: null,
      name: null,
      phone: null,
      summary: {
        totalFindings: 0,
        platformsFound: [],
        breachesFound: 0
      }
    },
    success: true
  };

  try {
    const searches = [];

    // Email search
    if (searchData.email) {
      searches.push(
        searchByEmail(searchData.email).then(result => ({
          type: 'email',
          data: result
        }))
      );
    }

    // Username search
    if (searchData.username) {
      searches.push(
        searchByUsername(searchData.username).then(result => ({
          type: 'username',
          data: result
        }))
      );
    }

    // Name search
    if (searchData.fullName || (searchData.firstName && searchData.lastName)) {
      const nameToSearch = searchData.fullName || `${searchData.firstName} ${searchData.lastName}`;
      searches.push(
        searchByName(nameToSearch).then(result => ({
          type: 'name',
          data: result
        }))
      );
    }

    // Phone search
    if (searchData.phone) {
      searches.push(
        searchByPhone(searchData.phone).then(result => ({
          type: 'phone',
          data: result
        }))
      );
    }

    // Execute searches
    const searchResults = await Promise.allSettled(searches);
    
    // Process results
    searchResults.forEach(result => {
      if (result.status === 'fulfilled') {
        const { type, data } = result.value;
        results.results[type] = data;
        
        // Update summary
        if (data.platforms) {
          results.results.summary.platformsFound.push(...data.platforms.filter(p => p.exists).map(p => p.platform));
        }
        if (data.breaches) {
          results.results.summary.breachesFound += data.breaches.length;
        }
      }
    });

    results.results.summary.totalFindings = results.results.summary.platformsFound.length;
    results.results.summary.platformsFound = [...new Set(results.results.summary.platformsFound)];

  } catch (error) {
    console.error('Search error:', error);
    results.success = false;
    results.error = error.message;
  }

  return results;
}