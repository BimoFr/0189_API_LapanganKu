const express = require('express');
const router = express.Router();
const pembayaranController = require('../controllers/pembayaranController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRole = require('../middlewares/roleMiddleware');
const { uploadBuktiTransfer } = require('../middlewares/uploadMiddleware');

router.use(authMiddleware);

router.post(
  '/',
  authorizeRole('pelanggan'),
  uploadBuktiTransfer,
  pembayaranController.createOrResubmitPembayaran
);
router.get('/', pembayaranController.getPembayaran);
router.patch('/:id/verify', authorizeRole('admin'), pembayaranController.verifyPembayaran);
router.delete('/:id', authorizeRole('pelanggan'), pembayaranController.deletePembayaran);

module.exports = router;