const express = require('express');
const router = express.Router();
const lapanganController = require('../controllers/lapanganController');
const slotController = require('../controllers/slotController');
const ulasanController = require('../controllers/ulasanController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRole = require('../middlewares/roleMiddleware');
const { uploadLapanganFoto } = require('../middlewares/uploadMiddleware');

router.use(authMiddleware);

// Manajemen Lapangan
router.get('/', lapanganController.getAllLapangan);
router.get('/:id', lapanganController.getLapanganById);
router.post('/', authorizeRole('admin'), uploadLapanganFoto, lapanganController.createLapangan);
router.put('/:id', authorizeRole('admin'), uploadLapanganFoto, lapanganController.updateLapangan);
router.delete('/:id', authorizeRole('admin'), lapanganController.deleteLapangan);

// Slot Jadwal berdasarkan Lapangan
router.get('/:id/slots', slotController.getSlotsByLapangan);
router.post('/:id/slots', authorizeRole('admin'), slotController.createSlot);

// Ulasan berdasarkan Lapangan
router.get('/:id/ulasan', ulasanController.getUlasanByLapangan);

module.exports = router;