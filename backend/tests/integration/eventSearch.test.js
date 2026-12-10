const jwt = require('jsonwebtoken');
const request = require('supertest');

jest.mock('../../src/models/Event', () => ({
  find: jest.fn(),
}));

const app = require('../../src/app');
const Event = require('../../src/models/Event');

describe('Event search endpoint', () => {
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

  test('searches events by name', async () => {
    Event.find.mockResolvedValue([
      {
        id: 'event-id',
        name: 'Music Festival',
        venue: 'City Hall',
        category: 'Music',
      },
    ]);

    const response = await request(app)
      .get('/api/events/search')
      .query({ name: 'Music' })
      .set('Authorization', `Bearer ${createToken('user')}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  test('filters events using multiple criteria', async () => {
    Event.find.mockResolvedValue([
      {
        id: 'event-id',
        name: 'Tech Conference',
        venue: 'Convention Center',
        category: 'Technology',
        dateTime: '2030-02-15T10:00:00.000Z',
        ticketPrice: 750,
      },
    ]);

    const response = await request(app)
      .get('/api/events/search')
      .query({
        venue: 'Convention',
        category: 'Technology',
        startDate: '2030-02-01',
        endDate: '2030-02-28',
        minPrice: '500',
        maxPrice: '1000',
      })
      .set('Authorization', `Bearer ${createToken('user')}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  test('returns an empty array when no events match', async () => {
    Event.find.mockResolvedValue([]);

    const response = await request(app)
      .get('/api/events/search')
      .query({ name: 'Unknown Event' })
      .set('Authorization', `Bearer ${createToken('user')}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  test('rejects unauthenticated requests with 401', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .query({ name: 'Music' });

    expect(response.status).toBe(401);
  });
});
