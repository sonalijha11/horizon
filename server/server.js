require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const csvService = require('./services/csvService');
const mapProcessor = require('./services/mapDataProcessor');

const authRoutes = require('./routes/auth');
const monitoringRoutes = require('./routes/monitoring');
const alertRoutes = require('./routes/alerts');
const contactRoutes = require('./routes/contact');
const trendRoutes = require('./routes/trends');
const aiRoutes = require('./routes/ai');
const sensorRoutes = require('./routes/sensors');
const trendService = require('./services/trendService');

const startServer = async () => {
  try {
    await connectDB();
    await csvService.loadAllCSVs();
    
    // After CSVs and aggregation: build map data and trend cache
    mapProcessor.buildMapData();
    trendService.buildTrendCache();

    const app = express();
    app.use(cors({ origin: '*', credentials: true }));
    app.use(express.json());

    // Routes
    app.use('/api/auth', authRoutes);
    app.use('/api', monitoringRoutes);
    app.use('/api/alerts', alertRoutes);
    app.use('/api/contact', contactRoutes);
    app.use('/api/trends', trendRoutes);
    app.use('/api/ai', aiRoutes);
    app.use('/api/sensors', sensorRoutes);

    app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'PrithviNet API running' }));

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('Critical Server Startup Error:', err);
    process.exit(1);
  }
};

startServer();
