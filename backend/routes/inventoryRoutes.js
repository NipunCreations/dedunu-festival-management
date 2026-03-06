const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  getCategories,
  getTiers,
  checkAvailability
} = require('../controllers/inventoryController');

// Public routes
router.get('/items', getAllItems);
router.get('/items/:id', getItemById);
router.get('/categories', getCategories);
router.get('/tiers', getTiers);
router.post('/check-availability', checkAvailability);

// Admin only routes
router.post('/items', protect, adminOnly, upload.array('images', 5), createItem);
router.put('/items/:id', protect, adminOnly, upload.array('images', 5), updateItem);
router.delete('/items/:id', protect, adminOnly, deleteItem);

module.exports = router;
