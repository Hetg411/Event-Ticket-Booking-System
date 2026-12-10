const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const socketServer = require('../sockets/socketServer');

async function getMyBookings(request, response) {
  try {
    const bookings = await Booking.find({ user: request.user.id })
      .populate('event')
      .sort({ createdAt: -1 });

    return response.status(200).json({ bookings });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to retrieve bookings' });
  }
}

async function cancelBooking(request, response) {
  const session = await mongoose.startSession();

  try {
    let cancelledBooking;

    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: request.params.id,
        status: 'confirmed',
      }).session(session);

      if (!booking) {
        const existingBooking = await Booking.findById(request.params.id).session(session);
        if (!existingBooking) {
          const error = new Error('Booking not found');
          error.statusCode = 404;
          throw error;
        }

        if (existingBooking.status === 'cancelled') {
          const error = new Error('Booking is already cancelled');
          error.statusCode = 400;
          throw error;
        }
      }

      if (booking.user.toString() !== request.user.id) {
        const error = new Error('You can only cancel your own bookings');
        error.statusCode = 403;
        throw error;
      }

      const event = await Event.findById(booking.event).session(session);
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

      cancelledBooking = await Booking.findOneAndUpdate(
        {
          _id: booking.id,
          status: 'confirmed',
        },
        {
          $set: { status: 'cancelled' },
        },
        {
          returnDocument: 'after',
          session,
        }
      );

      if (!cancelledBooking) {
        const error = new Error('Booking is already cancelled');
        error.statusCode = 400;
        throw error;
      }

      await Event.findByIdAndUpdate(
        event.id,
        {
          $inc: { availableSeats: booking.ticketQuantity },
        },
        {
          returnDocument: 'after',
          session,
        }
      );
    });

    const restoredEvent = await Event.findById(cancelledBooking.event);
    socketServer.broadcastSeatsUpdated(
      restoredEvent.id,
      restoredEvent.availableSeats
    );

    return response.status(200).json({
      message: 'Booking cancelled successfully',
      booking: cancelledBooking,
    });
  } catch (error) {
    if (error.statusCode) {
      return response.status(error.statusCode).json({ message: error.message });
    }
    return response.status(500).json({ message: 'Unable to cancel booking' });
  } finally {
    await session.endSession();
  }
}

module.exports = {
  getMyBookings,
  cancelBooking,
};
