const express = require('express');
const authenticate = require('../middleware/authenticate');
const bookingController = require('../controllers/bookingController');

const router = express.Router();

router.get('/me', authenticate, bookingController.getMyBookings);
router.post('/:id/cancel', authenticate, bookingController.cancelBooking);

module.exports = router;
