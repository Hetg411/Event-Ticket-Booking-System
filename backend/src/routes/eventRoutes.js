const express = require('express');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');
const eventController = require('../controllers/eventController');

const router = express.Router();

router.post('/', authenticate, authorizeAdmin, eventController.createEvent);
router.get('/', authenticate, eventController.getEvents);
router.get('/search', authenticate, eventController.searchEvents);
router.post('/:id/book', authenticate, eventController.bookEvent);
router.post('/:id/add-seats', authenticate, authorizeAdmin, eventController.addSeats);
router.put('/:id', authenticate, authorizeAdmin, eventController.updateEvent);
router.delete('/:id', authenticate, authorizeAdmin, eventController.deleteEvent);

module.exports = router;
