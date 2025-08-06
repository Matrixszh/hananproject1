export async function searchByName(name) {
  const results = {
    name,
    suggestions: []
  };

  // Generate search suggestions for different platforms
  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0];
  const lastName = nameParts[nameParts.length - 1];

  // Generate username variations
  const variations = [
    name.replace(/\s+/g, '').toLowerCase(),
    `${firstName}.${lastName}`.toLowerCase(),
    `${firstName}_${lastName}`.toLowerCase(),
    `${firstName}${lastName[0]}`.toLowerCase(),
    `${firstName[0]}${lastName}`.toLowerCase()
  ];

  // Create search suggestions
  const platforms = ['LinkedIn', 'Facebook', 'Twitter', 'Instagram'];
  
  platforms.forEach(platform => {
    variations.forEach(variation => {
      let url;
      switch (platform) {
        case 'LinkedIn':
          url = `https://linkedin.com/in/${variation}`;
          break;
        case 'Facebook':
          url = `https://facebook.com/${variation}`;
          break;
        case 'Twitter':
          url = `https://twitter.com/${variation}`;
          break;
        case 'Instagram':
          url = `https://instagram.com/${variation}`;
          break;
      }

      results.suggestions.push({
        platform,
        variation,
        url,
        searchType: 'name_variation'
      });
    });
  });

  return results;
}