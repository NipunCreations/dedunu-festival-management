const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { incomeController } = require('../controllers/crudControllers');

// All income routes require admin access
router.use(protect, adminOnly);

router.get('/', incomeController.getAll);
router.get('/:id', incomeController.getById);
router.post('/', incomeController.create);
router.put('/:id', incomeController.update);
router.delete('/:id', incomeController.remove);

module.exports = router;
