const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { bookingController } = require('../controllers/crudControllers');

// All booking routes require authentication
router.use(protect);

router.get('/', adminOnly, bookingController.getAll);
router.get('/:id', bookingController.getById);
router.post('/', adminOnly, bookingController.create);
router.put('/:id', adminOnly, bookingController.update);
router.delete('/:id', adminOnly, bookingController.remove);

module.exports = router;
