const express = require('express');
const router = express.Router();
const ulasanController = require('../controllers/ulasanController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRole = require('../middlewares/roleMiddleware');

router.use(authMiddleware);

router.post('/', authorizeRole('pelanggan'), ulasanController.createUlasan);
router.put('/:id', authorizeRole('pelanggan'), ulasanController.updateUlasan);
router.delete('/:id', authorizeRole('pelanggan', 'admin'), ulasanController.deleteUlasan);

module.exports = router;