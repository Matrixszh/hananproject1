import express from 'express';
import { comprehensiveSearch } from '../services/comprehensiveSearch.js';
import { validateComprehensiveInput } from '../middleware/validation.js';

const router = express.Router();

// Comprehensive search endpoint
router.post('/comprehensive', validateComprehensiveInput, async (req, res) => {
  try {
    const { searchData } = req.body;
    const results = await comprehensiveSearch(searchData);
    
    res.json({
      success: true,
      searchData,
      results,
      timestamp: new Date().toISOString(),
      fieldsUsed: Object.keys(searchData).length,
      confidenceScore: results.overallConfidence || 'medium'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;