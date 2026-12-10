const jwt = require('jsonwebtoken');
const request = require('supertest');

jest.mock('../../src/models/Event', () => ({
  create: jest.fn(),
  find: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));

jest.mock('../../src/models/Booking', () => ({
  exists: jest.fn(),
}));

const app = require('../../src/app');
const Event = require('../../src/models/Event');
const Booking = require('../../src/models/Booking');

describe('Event CRUD endpoints', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = 'test-jwt-secret';
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  function createToken(role) {
    return jwt.sign(
      { userId: 'test-user-id', role },
      process.env.JWT_SECRET
    );
  }

  test('admin can create an event with valid details', async () => {
    const event = {
      id: 'event-id',
      eventCode: 'EVT-001',
      name: 'Test Event',
      venue: 'Test Venue',
      category: 'Conference',
      dateTime: '2030-01-01T10:00:00.000Z',
      ticketPrice: 500,
      availableSeats: 100,
    };
    Event.create.mockResolvedValue(event);

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken('admin')}`)
      .send(event);

    expect(response.status).toBe(201);
    expect(response.body.event).toEqual(expect.objectContaining({
      eventCode: 'EVT-001',
      name: 'Test Event',
    }));
  });

  test('normal user cannot create an event and receives 403', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken('user')}`)
      .send({
        eventCode: 'EVT-002',
        name: 'Test Event',
        venue: 'Test Venue',
        category: 'Conference',
        dateTime: '2030-01-01T10:00:00.000Z',
        ticketPrice: 500,
        availableSeats: 100,
      });

    expect(response.status).toBe(403);
  });

  test('authenticated user can retrieve all events', async () => {
    Event.find.mockResolvedValue([
      {
        id: 'event-id',
        eventCode: 'EVT-001',
        name: 'Test Event',
      },
    ]);

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${createToken('user')}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  test('admin can update an existing event', async () => {
    Event.findByIdAndUpdate.mockResolvedValue({
      id: 'event-id',
      eventCode: 'EVT-001',
      name: 'Updated Event',
    });

    const response = await request(app)
      .put('/api/events/event-id')
      .set('Authorization', `Bearer ${createToken('admin')}`)
      .send({ name: 'Updated Event' });

    expect(response.status).toBe(200);
    expect(response.body.event.name).toBe('Updated Event');
  });

  test('admin can delete an event without confirmed bookings', async () => {
    Booking.exists.mockResolvedValue(null);
    Event.findByIdAndDelete.mockResolvedValue({
      id: 'event-id',
      eventCode: 'EVT-001',
    });

    const response = await request(app)
      .delete('/api/events/event-id')
      .set('Authorization', `Bearer ${createToken('admin')}`);

    expect(response.status).toBe(200);
  });
});
