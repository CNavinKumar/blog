const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');
const Article = require('./models/Article');

const app = express();

// Security HTTP headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Configure CORS for single or comma-separated origins + local dev
const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, '');
      if (
        configuredOrigins.includes(normalized) ||
        configuredOrigins.includes('*') ||
        /^http:\/\/localhost:\d+$/.test(normalized)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

// Body parsers
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Static uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure MongoDB connection before handling API requests (important for serverless / Render cold starts)
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }
    next();
  } catch (err) {
    res.status(503).json({
      success: false,
      message: 'Database connection unavailable. Verify MONGODB_URI configuration.',
    });
  }
});

// Root & Health Endpoints
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    project: 'NOKO Tech — Corporate Technology Blog API',
    health: '/api/health',
  });
});

app.get('/api/health', async (req, res) => {
  let dbState = mongoose.connection.readyState;
  if (dbState !== 1 && (process.env.MONGODB_URI || process.env.MONGO_URI)) {
    try {
      await connectDB();
      dbState = mongoose.connection.readyState;
    } catch (e) {
      dbState = mongoose.connection.readyState;
    }
  }

  const states = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.status(200).json({
    success: true,
    status: 'online',
    project: 'NOKO Tech — Corporate Technology Blog API',
    database: states[dbState] || 'unknown',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Dynamic XML Sitemap Generator
app.get('/api/sitemap.xml', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }
    const articles = await Article.find({ status: 'published' }).select('slug updatedAt');
    const baseUrl = configuredOrigins[0] || 'http://localhost:3000';

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    xml += `  <url><loc>${baseUrl}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>\n`;
    xml += `  <url><loc>${baseUrl}/blog</loc><changefreq>daily</changefreq><priority>0.9</priority></url>\n`;
    xml += `  <url><loc>${baseUrl}/about</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>\n`;

    articles.forEach((art) => {
      xml += `  <url>\n`;
      xml += `    <loc>${baseUrl}/blog/${art.slug}</loc>\n`;
      xml += `    <lastmod>${new Date(art.updatedAt).toISOString()}</lastmod>\n`;
      xml += `    <changefreq>weekly</changefreq>\n`;
      xml += `    <priority>0.8</priority>\n`;
      xml += `  </url>\n`;
    });

    xml += `</urlset>`;
    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (error) {
    res.status(500).send('Error generating sitemap');
  }
});

// API Resource Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/articles', require('./routes/articleRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/authors', require('./routes/authorRoutes'));
app.use('/api/tags', require('./routes/tagRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Global Server Error]:', err.stack || err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Start HTTP listener when run directly (Render / local Node), export app for serverless adapters
if (require.main === module) {
  connectDB().catch((err) => {
    console.error('[Initial DB Connect Warning]:', err.message);
  });
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`[NOKO Tech API Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}]`);
  });
}

module.exports = app;
