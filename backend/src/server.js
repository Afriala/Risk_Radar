// RiskRadar Backend - Entry Point
// Module 1: User Management & Access Control

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import assetRoutes from './routes/asset.routes.js';
import riskRoutes from './routes/risk.routes.js';
import reportRoutes from './routes/report.routes.js';
import { connectDB, getDbStatus } from './config/db.js';
import { UserStore } from './models/user.store.js';
import { AssetStore } from './models/asset.store.js';
import { RiskStore } from './models/risk.store.js';
import { AuditStore } from './models/audit.store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

// Middleware
app.use(cors({
  origin: '*', // Allows requests from frontend localhost or Vercel
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Welcome Root Route
app.get('/', (req, res) => {
  res.json({
    project: 'RiskRadar Enterprise Cybersecurity Risk Management API',
    status: 'online',
    version: '1.0.0 (Module 1 Active)',
    motto: 'See the Risk. Secure the Future.',
    healthCheck: '/api/health',
    endpoints: ['/api/auth', '/api/users', '/api/assets', '/api/risks'],
  });
});

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'RiskRadar API is running',
    version: '1.0.0 (Enterprise Cybersecurity Risk Governance Platform)',
    database: getDbStatus(),
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/risks', riskRoutes);
app.use('/api/reports', reportRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

const startServer = async () => {
  // Connect to MongoDB Atlas and hydrate in-memory stores before accepting requests
  const dbConnected = await connectDB();
  if (dbConnected) {
    await Promise.all([
      UserStore.hydrateFromMongo(),
      AssetStore.hydrateFromMongo(),
      RiskStore.hydrateFromMongo(),
      AuditStore.hydrateFromMongo(),
    ]);
  }

  app.listen(PORT, HOST, () => {
    console.log(`===============================================`);
    console.log(`🛡️  RiskRadar Backend API running on http://${HOST}:${PORT}`);
    console.log(`📡 Health Check: http://${HOST}:${PORT}/api/health`);
    console.log(`🔐 Module 1 Endpoints: /api/auth & /api/users`);
    console.log(`===============================================`);
  });
};

startServer();
