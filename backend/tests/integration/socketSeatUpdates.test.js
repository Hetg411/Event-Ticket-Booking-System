const http = require('http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const os = require('os');
const request = require('supertest');
const { io } = require('socket.io-client');
const app = require('../../src/app');
const socketServer = require('../../src/sockets/socketServer');
const User = require('../../src/models/User');
const Event = require('../../src/models/Event');
const Booking = require('../../src/models/Booking');

describe('Socket.IO seat availability updates', () => {
  let httpServer;
  let serverAddress;
  let sockets;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-jwt-secret';
    await mongoose.connect(
      'mongodb://127.0.0.1:27018/event-ticket-booking-test?replicaSet=rs0&directConnection=true',
      {
        runtimeAdapters: {
          os,
        },
      }
    );

    httpServer = socketServer.createSocketServer(http.createServer(app));
    await new Promise((resolve) => {
      httpServer.listen(0, '127.0.0.1', resolve);
    });
    serverAddress = `http://127.0.0.1:${httpServer.address().port}`;
  });

  beforeEach(() => {
    sockets = [];
  });

  afterEach(async () => {
    for (const socket of sockets) {
      socket.close();
    }
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await new Promise((resolve) => httpServer.close(resolve));
  });

  function createToken(role) {
    return jwt.sign(
      { userId: 'test-user-id', role },
      process.env.JWT_SECRET
    );
  }

  function connectSocket(role) {
    const socket = io(serverAddress, {
      auth: {
        token: createToken(role),
      },
      transports: ['websocket'],
      reconnection: false,
      timeout: 1000,
    });
    sockets.push(socket);
    return socket;
  }

  function waitForSocketEvent(socket) {
    return new Promise((resolve, reject) => {
      socket.once('event:seats-updated', resolve);
      socket.once('connect_error', reject);
    });
  }

  async function createUserAndEvent(eventChanges) {
    const user = await User.create({
      name: 'Socket User',
      email: `socket-${Date.now()}-${Math.random()}@example.com`,
      passwordHash: 'hashed-password',
      role: 'user',
    });
    const eventData = {
      eventCode: `SOCKET-${Date.now()}-${Math.random()}`,
      name: 'Socket Event',
      venue: 'Test Venue',
      category: 'Test',
      dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
      ticketPrice: 100,
      availableSeats: 10,
    };
    Object.assign(eventData, eventChanges);
    const event = await Event.create(eventData);

    return { user, event };
  }

  test('authenticated clients receive seat updates after successful booking', async () => {
    const socket = connectSocket('user');
    const updatePromise = waitForSocketEvent(socket);
    const { user, event } = await createUserAndEvent({});

    const token = jwt.sign(
      { userId: user.id, role: 'user' },
      process.env.JWT_SECRET
    );
    const bookingResponse = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ ticketQuantity: 3 });

    expect(bookingResponse.status).toBe(201);
    await expect(updatePromise).resolves.toEqual({
      eventId: event.id,
      seatsAvailable: 7,
    });
  });

  test('clients receive seat updates after successful cancellation', async () => {
    const socket = connectSocket('user');
    const updatePromise = waitForSocketEvent(socket);
    const { user, event } = await createUserAndEvent({ availableSeats: 8 });
    const booking = await Booking.create({
      user: user.id,
      event: event.id,
      ticketQuantity: 2,
      totalPrice: 200,
      status: 'confirmed',
    });

    const token = jwt.sign(
      { userId: user.id, role: 'user' },
      process.env.JWT_SECRET
    );
    const cancellationResponse = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(cancellationResponse.status).toBe(200);
    await expect(updatePromise).resolves.toEqual({
      eventId: event.id,
      seatsAvailable: 10,
    });
  });

  test('clients receive seat updates after successful admin seat addition', async () => {
    const socket = connectSocket('admin');
    const updatePromise = waitForSocketEvent(socket);
    const { event } = await createUserAndEvent({});

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${createToken('admin')}`)
      .send({ seatsToAdd: 5 });

    expect(response.status).toBe(200);
    await expect(updatePromise).resolves.toEqual({
      eventId: event.id,
      seatsAvailable: 15,
    });
  });

  test('failed booking requests do not broadcast seat updates', async () => {
    const socket = connectSocket('user');
    const updateListener = jest.fn();
    socket.on('event:seats-updated', updateListener);

    const { user, event } = await createUserAndEvent({ availableSeats: 1 });
    const token = jwt.sign(
      { userId: user.id, role: 'user' },
      process.env.JWT_SECRET
    );

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ ticketQuantity: 2 });

    expect(response.status).toBe(400);
    expect(updateListener).not.toHaveBeenCalled();
  });

  test('socket connections with missing or invalid JWTs are rejected', async () => {
    const missingSocket = io(serverAddress, {
      transports: ['websocket'],
      reconnection: false,
      timeout: 1000,
    });
    sockets.push(missingSocket);

    await expect(new Promise((resolve, reject) => {
      missingSocket.once('connect', resolve);
      missingSocket.once('connect_error', reject);
    })).rejects.toBeDefined();

    const invalidSocket = io(serverAddress, {
      auth: { token: 'invalid-token' },
      transports: ['websocket'],
      reconnection: false,
      timeout: 1000,
    });
    sockets.push(invalidSocket);

    await expect(new Promise((resolve, reject) => {
      invalidSocket.once('connect', resolve);
      invalidSocket.once('connect_error', reject);
    })).rejects.toBeDefined();
  });
});
