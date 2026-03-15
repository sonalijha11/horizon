const express = require('express');
const router = express.Router();
const trendService = require('../services/trendService');

// GET /api/trends/air — monthly air trend (chart-ready: [{ month, avg }, ...])
router.get('/air', (req, res) => {
  const data = trendService.getAirTrend();
  if (process.env.NODE_ENV !== 'production') console.log('[API /trends/air] returning', data?.length ?? 0, 'months');
  return res.json(data);
});

// GET /api/trends/water — monthly water trend
router.get('/water', (req, res) => {
  const data = trendService.getWaterTrend();
  if (process.env.NODE_ENV !== 'production') console.log('[API /trends/water] returning', data?.length ?? 0, 'months');
  return res.json(data);
});

// GET /api/trends/noise — monthly noise trend
router.get('/noise', (req, res) => {
  const data = trendService.getNoiseTrend();
  if (process.env.NODE_ENV !== 'production') console.log('[API /trends/noise] returning', data?.length ?? 0, 'months');
  return res.json(data);
});

// GET /api/trends/combined — all 3 types, chart-ready: [{ month, name, air, water, noise, air_avg, water_avg, noise_avg }, ...]
router.get('/combined', (req, res) => {
  const data = trendService.getCombinedTrend();
  if (process.env.NODE_ENV !== 'production') console.log('[API /trends/combined] returning', data?.length ?? 0, 'months');
  return res.json(data);
});

// GET /api/trends/district?type=air|water|noise
router.get('/district', (req, res) => res.json(trendService.getDistrictComparison(req.query.type || 'air')));

// GET /api/trends/alerts — data-driven alerts from real thresholds
router.get('/alerts', (req, res) => res.json(trendService.getDataAlerts()));

module.exports = router;
