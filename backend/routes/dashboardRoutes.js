const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getDashboardStats,
  getRevenueAnalytics,
  getRecentActivities,
  getUpcomingEvents
} = require('../controllers/dashboardController');

// All dashboard routes require admin access
router.use(protect, adminOnly);

router.get('/stats', getDashboardStats);
router.get('/revenue', getRevenueAnalytics);
router.get('/recent-activities', getRecentActivities);
router.get('/upcoming-events', getUpcomingEvents);

module.exports = router;
