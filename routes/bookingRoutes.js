const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRole = require('../middlewares/roleMiddleware');

router.use(authMiddleware);

router.post('/', authorizeRole('pelanggan'), bookingController.createBooking);
router.get('/', bookingController.getBookings);
router.patch('/:id', authorizeRole('pelanggan'), bookingController.updateBookingCatatan);
router.delete('/:id', authorizeRole('pelanggan', 'admin'), bookingController.deleteOrCancelBooking);
router.patch('/:id/status', authorizeRole('admin'), bookingController.updateBookingStatus);

module.exports = router;