const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { invoiceController } = require('../controllers/crudControllers');

// All invoice routes require admin access
router.use(protect, adminOnly);

router.get('/', invoiceController.getAll);
router.get('/:id', invoiceController.getById);
router.post('/', invoiceController.create);
router.put('/:id', invoiceController.update);
router.delete('/:id', invoiceController.remove);
router.post('/:id/payment', invoiceController.recordPayment);

module.exports = router;
