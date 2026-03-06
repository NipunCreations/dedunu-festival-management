const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { employeeController, salaryController } = require('../controllers/crudControllers');

// All employee routes require admin access
router.use(protect, adminOnly);

// Employee routes
router.get('/', employeeController.getAll);
router.get('/:id', employeeController.getById);
router.post('/', upload.single('photo'), employeeController.create);
router.put('/:id', upload.single('photo'), employeeController.update);
router.delete('/:id', employeeController.remove);

// Salary routes
router.get('/salaries/all', salaryController.getAll);
router.get('/salaries/:id', salaryController.getById);
router.post('/salaries', salaryController.create);
router.put('/salaries/:id', salaryController.update);
router.delete('/salaries/:id', salaryController.remove);

module.exports = router;
