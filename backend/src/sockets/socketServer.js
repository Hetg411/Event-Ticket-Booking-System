const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

function createSocketServer(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  io.use(function (socket, next) {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      jwt.verify(token, process.env.JWT_SECRET);
      return next();
    } catch (error) {
      return next(new Error('Invalid authentication token'));
    }
  });

  return httpServer;
}

function broadcastSeatsUpdated(eventId, seatsAvailable) {
  if (io) {
    io.emit('event:seats-updated', {
      eventId,
      seatsAvailable,
    });
  }
}

module.exports = {
  createSocketServer,
  broadcastSeatsUpdated,
};
