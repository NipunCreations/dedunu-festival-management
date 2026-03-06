const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  predictQuotation,
  submitQuotation,
  getAllQuotations,
  getQuotationById,
  trackQuotation,
  editQuotation,
  sendQuotation,
  acceptQuotation,
  getMyQuotations,
  getWhatsAppLink,
  updateQuotationStatus
} = require('../controllers/quotationController');

// Public routes
router.post('/predict', predictQuotation);
router.post('/submit', submitQuotation);
router.get('/track/:quotationId', trackQuotation);
router.put('/:id/accept', acceptQuotation);
router.get('/:id/whatsapp', getWhatsAppLink); // Free WhatsApp link generation

// Protected customer routes
router.get('/my-quotations', protect, getMyQuotations);

// Protected routes (customer or admin)
router.get('/:id', protect, getQuotationById);

// Admin only routes
router.get('/', protect, adminOnly, getAllQuotations);
router.patch('/:id/status', protect, adminOnly, updateQuotationStatus);
router.put('/:id/edit', protect, adminOnly, editQuotation);
router.put('/:id/send', protect, adminOnly, sendQuotation);

module.exports = router;
