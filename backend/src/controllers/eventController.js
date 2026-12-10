const Event = require('../models/Event');
const Booking = require('../models/Booking');
const mongoose = require('mongoose');
const socketServer = require('../sockets/socketServer');

function validateEventInput(body, isUpdate) {
  if (!isUpdate && (
    !body.eventCode ||
    !body.name ||
    !body.venue ||
    !body.category ||
    !body.dateTime ||
    body.ticketPrice === undefined ||
    body.availableSeats === undefined
  )) {
    return 'All event fields are required';
  }

  if (body.eventCode !== undefined && typeof body.eventCode !== 'string') {
    return 'Event code must be a string';
  }
  if (body.name !== undefined && (typeof body.name !== 'string' || body.name.trim().length < 2)) {
    return 'Event name must contain at least 2 characters';
  }
  if (body.venue !== undefined && (typeof body.venue !== 'string' || body.venue.trim().length < 2)) {
    return 'Venue must contain at least 2 characters';
  }
  if (body.category !== undefined && (typeof body.category !== 'string' || body.category.trim().length < 2)) {
    return 'Category must contain at least 2 characters';
  }
  if (body.dateTime !== undefined && Number.isNaN(new Date(body.dateTime).getTime())) {
    return 'Date and time must be valid';
  }
  if (body.ticketPrice !== undefined && (
    typeof body.ticketPrice !== 'number' ||
    !Number.isFinite(body.ticketPrice) ||
    body.ticketPrice < 0
  )) {
    return 'Ticket price must be zero or a positive number';
  }
  if (body.availableSeats !== undefined && (
    typeof body.availableSeats !== 'number' ||
    !Number.isInteger(body.availableSeats) ||
    body.availableSeats < 0
  )) {
    return 'Available seats must be a positive whole number';
  }

  return null;
}

async function createEvent(request, response) {
  try {
    const validationError = validateEventInput(request.body, false);
    if (validationError) {
      return response.status(400).json({ message: validationError });
    }

    const event = await Event.create({
      eventCode: request.body.eventCode,
      name: request.body.name,
      venue: request.body.venue,
      category: request.body.category,
      dateTime: request.body.dateTime,
      ticketPrice: request.body.ticketPrice,
      availableSeats: request.body.availableSeats,
    });

    return response.status(201).json({ event });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: 'Event code already exists' });
    }
    return response.status(400).json({ message: error.message || 'Unable to create event' });
  }
}

async function getEvents(request, response) {
  try {
    const events = await Event.find({});
    return response.status(200).json({ events });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to retrieve events' });
  }
}

async function searchEvents(request, response) {
  try {
    const query = {};

    if (request.query.name) {
      query.name = { $regex: request.query.name, $options: 'i' };
    }
    if (request.query.venue) {
      query.venue = { $regex: request.query.venue, $options: 'i' };
    }
    if (request.query.category) {
      query.category = { $regex: request.query.category, $options: 'i' };
    }

    if (request.query.startDate || request.query.endDate) {
      query.dateTime = {};

      if (request.query.startDate) {
        const startDate = new Date(request.query.startDate);
        if (Number.isNaN(startDate.getTime())) {
          return response.status(400).json({ message: 'Invalid start date' });
        }
        query.dateTime.$gte = startDate;
      }

      if (request.query.endDate) {
        const endDate = new Date(request.query.endDate);
        if (Number.isNaN(endDate.getTime())) {
          return response.status(400).json({ message: 'Invalid end date' });
        }
        query.dateTime.$lte = endDate;
      }
    }

    if (request.query.minPrice || request.query.maxPrice) {
      query.ticketPrice = {};

      if (request.query.minPrice) {
        const minPrice = Number(request.query.minPrice);
        if (!Number.isFinite(minPrice) || minPrice < 0) {
          return response.status(400).json({ message: 'Invalid minimum price' });
        }
        query.ticketPrice.$gte = minPrice;
      }

      if (request.query.maxPrice) {
        const maxPrice = Number(request.query.maxPrice);
        if (!Number.isFinite(maxPrice) || maxPrice < 0) {
          return response.status(400).json({ message: 'Invalid maximum price' });
        }
        query.ticketPrice.$lte = maxPrice;
      }
    }

    if (
      query.dateTime &&
      query.dateTime.$gte &&
      query.dateTime.$lte &&
      query.dateTime.$gte > query.dateTime.$lte
    ) {
      return response.status(400).json({ message: 'Start date cannot be after end date' });
    }

    if (
      query.ticketPrice &&
      query.ticketPrice.$gte !== undefined &&
      query.ticketPrice.$lte !== undefined &&
      query.ticketPrice.$gte > query.ticketPrice.$lte
    ) {
      return response.status(400).json({ message: 'Minimum price cannot exceed maximum price' });
    }

    const events = await Event.find(query);
    return response.status(200).json({ events });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to search events' });
  }
}

async function updateEvent(request, response) {
  try {
    const validationError = validateEventInput(request.body, true);
    if (validationError) {
      return response.status(400).json({ message: validationError });
    }

    const event = await Event.findByIdAndUpdate(
      request.params.id,
      request.body,
      { returnDocument: 'after', runValidators: true }
    );

    if (!event) {
      return response.status(404).json({ message: 'Event not found' });
    }

    return response.status(200).json({ event });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: 'Event code already exists' });
    }
    return response.status(400).json({ message: error.message || 'Unable to update event' });
  }
}

async function deleteEvent(request, response) {
  try {
    const confirmedBooking = await Booking.exists({
      event: request.params.id,
      status: 'confirmed',
    });

    if (confirmedBooking) {
      return response.status(409).json({
        message: 'Event cannot be deleted because it has confirmed bookings',
      });
    }

    const event = await Event.findByIdAndDelete(request.params.id);
    if (!event) {
      return response.status(404).json({ message: 'Event not found' });
    }

    return response.status(200).json({ message: 'Event deleted successfully' });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to delete event' });
  }
}

async function bookEvent(request, response) {
  const ticketQuantity = request.body.ticketQuantity;

  if (
    typeof ticketQuantity !== 'number' ||
    !Number.isInteger(ticketQuantity) ||
    ticketQuantity < 1
  ) {
    return response.status(400).json({
      message: 'Ticket quantity must be a positive whole number',
    });
  }

  const session = await mongoose.startSession();

  try {
    let booking;
    let updatedEvent;

    await session.withTransaction(async () => {
      const event = await Event.findById(request.params.id).session(session);
      if (!event) {
        const error = new Error('Event not found');
        error.statusCode = 404;
        throw error;
      }

      if (new Date(event.dateTime).getTime() <= Date.now()) {
        const error = new Error('Event has already started');
        error.statusCode = 400;
        throw error;
      }

      if (event.availableSeats < ticketQuantity) {
        const error = new Error('Insufficient available seats');
        error.statusCode = 400;
        throw error;
      }

      updatedEvent = await Event.findOneAndUpdate(
        {
          _id: event.id,
          availableSeats: { $gte: ticketQuantity },
          dateTime: { $gt: new Date() },
        },
        {
          $inc: { availableSeats: -ticketQuantity },
        },
        {
          returnDocument: 'after',
          session,
        }
      );

      if (!updatedEvent) {
        const error = new Error('Insufficient available seats');
        error.statusCode = 400;
        throw error;
      }

      const totalPrice = event.ticketPrice * ticketQuantity;
      const createdBookings = await Booking.create(
        [
          {
            user: request.user.id,
            event: event.id,
            ticketQuantity,
            totalPrice,
            status: 'confirmed',
          },
        ],
        { session }
      );

      booking = createdBookings[0];
    });

    socketServer.broadcastSeatsUpdated(
      updatedEvent.id,
      updatedEvent.availableSeats
    );

    return response.status(201).json({
      booking,
      seatsAvailable: updatedEvent.availableSeats,
    });
  } catch (error) {
    if (error.statusCode) {
      return response.status(error.statusCode).json({ message: error.message });
    }
    return response.status(500).json({ message: 'Unable to complete booking' });
  } finally {
    await session.endSession();
  }
}

async function addSeats(request, response) {
  const seatsToAdd = request.body.seatsToAdd;

  if (
    typeof seatsToAdd !== 'number' ||
    !Number.isInteger(seatsToAdd) ||
    seatsToAdd < 1
  ) {
    return response.status(400).json({
      message: 'Seats to add must be a positive whole number',
    });
  }

  try {
    const event = await Event.findByIdAndUpdate(
      request.params.id,
      {
        $inc: { availableSeats: seatsToAdd },
      },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    );

    if (!event) {
      return response.status(404).json({ message: 'Event not found' });
    }

    socketServer.broadcastSeatsUpdated(event.id, event.availableSeats);

    return response.status(200).json({
      eventId: event.id,
      seatsAvailable: event.availableSeats,
    });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to add seats' });
  }
}

module.exports = {
  createEvent,
  getEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  bookEvent,
  addSeats,
};
