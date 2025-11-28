/**
 * Audit Platform Backend - Main Server
 */
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase } from './database/db.js';
import contractsRouter from './routes/contracts.js';
import auditsRouter from './routes/audits.js';
import reportsRouter from './routes/reports.js';
import paymentsRouter from './routes/payments.js';
import statsRouter from './routes/stats.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Middleware
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Initialize database
try {
  initializeDatabase();
  console.log('✅ Database initialized');
} catch (error) {
  console.error('❌ Database initialization failed:', error);
  process.exit(1);
}

// Routes
app.get('/', (req, res) => {
  res.json({
    name: 'Audit Platform Backend API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      contracts: '/api/contracts',
      audits: '/api/audits',
      reports: '/api/reports',
      payments: '/api/payments',
      stats: '/api/users/:userId/stats, /api/auditors/:auditorId/stats',
      health: '/health'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: 'connected',
    dkg_node: process.env.DKG_NODE_ENDPOINT
  });
});

// API Routes
app.use('/api/contracts', contractsRouter);
app.use('/api/audits', auditsRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/users', statsRouter);
app.use('/api/auditors', statsRouter);

// Error handling
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 Audit Platform Backend Server');
  console.log('='.repeat(60));
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log(`🔗 DKG Node: ${process.env.DKG_NODE_ENDPOINT}`);
  console.log(`💾 Database: ${process.env.DATABASE_PATH}`);
  console.log(`🌐 Frontend CORS: ${FRONTEND_URL}`);
  console.log('='.repeat(60));
  console.log('\n📋 Available endpoints:');
  console.log('   GET  /                           - API info');
  console.log('   GET  /health                     - Health check');
  console.log('   POST /api/contracts              - Submit contract');
  console.log('   GET  /api/contracts/:id          - Get contract');
  console.log('   GET  /api/contracts/user/:userId - Get user contracts');
  console.log('   GET  /api/audits/pending         - Get pending audits');
  console.log('   POST /api/audits/:id/claim       - Claim audit');
  console.log('   GET  /api/audits/:id/bugs        - Get audit bugs');
  console.log('   POST /api/audits/:id/bugs        - Submit bugs');
  console.log('   POST /api/audits/:id/publish     - Publish report');
  console.log('   GET  /api/reports/:id            - Get report');
  console.log('   POST /api/payments/request       - Request payment');
  console.log('   GET  /api/payments/:id/verify    - Verify payment');
  console.log('   GET  /api/users/:userId/stats    - Get user stats');
  console.log('   GET  /api/auditors/:id/stats     - Get auditor stats');
  console.log('='.repeat(60) + '\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT received, shutting down gracefully...');
  process.exit(0);
});

export default app;
