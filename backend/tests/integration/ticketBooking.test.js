const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const os = require('os');
const request = require('supertest');
const app = require('../../src/app');
const User = require('../../src/models/User');
const Event = require('../../src/models/Event');
const Booking = require('../../src/models/Booking');

describe('Ticket booking endpoint', () => {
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
  });

  afterEach(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  function createToken() {
    return jwt.sign(
      { userId: 'test-user-id', role: 'user' },
      process.env.JWT_SECRET
    );
  }

  async function createUserAndEvent(eventChanges) {
    const user = await User.create({
      name: 'Test User',
      email: `test-${Date.now()}-${Math.random()}@example.com`,
      passwordHash: 'hashed-password',
      role: 'user',
    });

    const eventData = {
      eventCode: `EVT-${Date.now()}-${Math.random()}`,
      name: 'Test Event',
      venue: 'Test Venue',
      category: 'Test',
      dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
      ticketPrice: 500,
      availableSeats: 10,
    };

    Object.assign(eventData, eventChanges);
    const event = await Event.create(eventData);
    return { user, event };
  }

  test('successful booking creates a record, calculates total price and decreases seats', async () => {
    const { user, event } = await createUserAndEvent({});

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${jwt.sign(
        { userId: user.id, role: 'user' },
        process.env.JWT_SECRET
      )}`)
      .send({ ticketQuantity: 3 });

    expect(response.status).toBe(201);
    expect(response.body.booking.ticketQuantity).toBe(3);
    expect(response.body.booking.totalPrice).toBe(1500);

    const updatedEvent = await Event.findById(event.id);
    expect(updatedEvent.availableSeats).toBe(7);

    const booking = await Booking.findOne({ user: user.id, event: event.id });
    expect(booking).not.toBeNull();
  });

  test('rejects booking when requested tickets exceed available seats', async () => {
    const { user, event } = await createUserAndEvent({ availableSeats: 2 });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${jwt.sign(
        { userId: user.id, role: 'user' },
        process.env.JWT_SECRET
      )}`)
      .send({ ticketQuantity: 3 });

    expect(response.status).toBe(400);
  });

  test('rejects zero, negative and fractional ticket quantities', async () => {
    const { user, event } = await createUserAndEvent({});

    for (const ticketQuantity of [0, -1, 1.5]) {
      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${jwt.sign(
          { userId: user.id, role: 'user' },
          process.env.JWT_SECRET
        )}`)
        .send({ ticketQuantity });

      expect(response.status).toBe(400);
    }

    const unchangedEvent = await Event.findById(event.id);
    expect(unchangedEvent.availableSeats).toBe(10);
  });

  test('rejects booking for an event that has already started', async () => {
    const { user, event } = await createUserAndEvent({
      dateTime: new Date(Date.now() - 60 * 60 * 1000),
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${jwt.sign(
        { userId: user.id, role: 'user' },
        process.env.JWT_SECRET
      )}`)
      .send({ ticketQuantity: 1 });

    expect(response.status).toBe(400);
  });

  test('concurrent booking requests cannot overbook an event', async () => {
    const { user, event } = await createUserAndEvent({ availableSeats: 2 });
    const token = jwt.sign(
      { userId: user.id, role: 'user' },
      process.env.JWT_SECRET
    );

    const requests = [
      request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ ticketQuantity: 2 }),
      request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ ticketQuantity: 1 }),
      request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ ticketQuantity: 1 }),
    ];

    const responses = await Promise.all(requests);
    const successfulResponses = responses.filter((response) => response.status === 201);

    expect(successfulResponses).toHaveLength(1);

    const updatedEvent = await Event.findById(event.id);
    expect(updatedEvent.availableSeats).toBe(0);

    const bookingCount = await Booking.countDocuments({
      event: event.id,
      status: 'confirmed',
    });
    expect(bookingCount).toBe(1);
  });
});
