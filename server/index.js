import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { RateLimiterMemory } from 'rate-limiter-flexible';
import searchRoutes from './routes/search.js';
import analysisRoutes from './routes/analysis.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/logger.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Enhanced rate limiting with different tiers
const rateLimiter = new RateLimiterMemory({
  keyGenerator: (req) => req.ip,
  points: 20, // Increased for complex searches
  duration: 60,
});

const heavySearchLimiter = new RateLimiterMemory({
  keyGenerator: (req) => req.ip,
  points: 5, // Limited for resource-intensive operations
  duration: 300, // 5 minutes
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https:"],
    },
  },
}));

app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : 'http://localhost:5173',
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(requestLogger);

// Rate limiting middleware
app.use('/api/search', async (req, res, next) => {
  try {
    await rateLimiter.consume(req.ip);
    next();
  } catch (rejRes) {
    res.status(429).json({
      error: 'Rate limit exceeded',
      message: 'Too many requests. Please wait before trying again.',
      retryAfter: Math.round(rejRes.msBeforeNext / 1000)
    });
  }
});

app.use('/api/analysis', async (req, res, next) => {
  try {
    await heavySearchLimiter.consume(req.ip);
    next();
  } catch (rejRes) {
    res.status(429).json({
      error: 'Heavy operation rate limit exceeded',
      message: 'Resource-intensive operations are limited. Please wait.',
      retryAfter: Math.round(rejRes.msBeforeNext / 1000)
    });
  }
});

// Routes
app.use('/api/search', searchRoutes);
app.use('/api/analysis', analysisRoutes);

// Health check with system status
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    services: {
      osint: 'operational',
      correlation: 'operational',
      analysis: 'operational'
    }
  });
});

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Advanced OSINT Platform running on port ${PORT}`);
  console.log(`🔍 Intelligence gathering services initialized`);
});