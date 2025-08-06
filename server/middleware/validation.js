import validator from 'validator';

export function validateInput(req, res, next) {
  const { query } = req.body;

  if (!query || typeof query !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Query parameter is required and must be a string'
    });
  }

  // Sanitize input
  const sanitizedQuery = validator.escape(query.trim());
  
  if (sanitizedQuery.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Query cannot be empty'
    });
  }

  if (sanitizedQuery.length > 100) {
    return res.status(400).json({
      success: false,
      error: 'Query is too long (max 100 characters)'
    });
  }

  // Update request with sanitized query
  req.body.query = sanitizedQuery;
  next();
}

export function validateComprehensiveInput(req, res, next) {
  const { searchData } = req.body;

  if (!searchData || typeof searchData !== 'object') {
    return res.status(400).json({
      success: false,
      error: 'Search data is required and must be an object'
    });
  }

  // Check if at least one field is provided
  const hasData = Object.values(searchData).some(value => 
    value && typeof value === 'string' && value.trim() !== ''
  );

  if (!hasData) {
    return res.status(400).json({
      success: false,
      error: 'At least one search field must be provided'
    });
  }

  // Sanitize all string inputs
  const sanitizedData = {};
  const allowedFields = [
    'email', 'username', 'fullName', 'firstName', 'lastName', 
    'phone', 'location', 'age', 'company', 'jobTitle'
  ];

  for (const [key, value] of Object.entries(searchData)) {
    if (allowedFields.includes(key) && value && typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed.length > 0) {
        // Validate specific field types
        if (key === 'email' && !validator.isEmail(trimmed)) {
          return res.status(400).json({
            success: false,
            error: 'Invalid email format'
          });
        }
        
        if (key === 'age') {
          const age = parseInt(trimmed);
          if (isNaN(age) || age < 1 || age > 120) {
            return res.status(400).json({
              success: false,
              error: 'Age must be between 1 and 120'
            });
          }
          sanitizedData[key] = age.toString();
        } else {
          sanitizedData[key] = validator.escape(trimmed);
        }
      }
    }
  }

  // Update request with sanitized data
  req.body.searchData = sanitizedData;
  next();
}