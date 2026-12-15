const express = require('express');
const router = express.Router();
const slotController = require('../controllers/slotController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRole = require('../middlewares/roleMiddleware');

router.use(authMiddleware);

router.put('/:id', authorizeRole('admin'), slotController.updateSlot);
router.delete('/:id', authorizeRole('admin'), slotController.deleteSlot);

module.exports = router;