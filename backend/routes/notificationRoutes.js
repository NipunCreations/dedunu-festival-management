const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { notificationController } = require('../controllers/crudControllers');

// All notification routes require authentication
router.use(protect);

router.get('/', notificationController.getAll);
router.put('/:id/read', notificationController.markAsRead);

module.exports = router;
