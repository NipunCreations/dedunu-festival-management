const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { eventController } = require('../controllers/crudControllers');

// Public routes
router.get('/published', eventController.getPublished);
router.get('/:id', eventController.getById);

// Admin routes
router.use(protect, adminOnly);
router.get('/', eventController.getAll);
router.post('/', upload.array('images', 10), eventController.create);
router.put('/:id', upload.array('images', 10), eventController.update);
router.delete('/:id', eventController.remove);

module.exports = router;
