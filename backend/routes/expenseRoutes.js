const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { expenseController } = require('../controllers/crudControllers');

// All expense routes require admin access
router.use(protect, adminOnly);

router.get('/', expenseController.getAll);
router.get('/:id', expenseController.getById);
router.post('/', upload.single('receipt'), expenseController.create);
router.put('/:id', upload.single('receipt'), expenseController.update);
router.delete('/:id', expenseController.remove);
router.put('/:id/approve', expenseController.approve);

module.exports = router;
