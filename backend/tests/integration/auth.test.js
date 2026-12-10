const bcrypt = require('bcrypt');
const request = require('supertest');

jest.mock('../../src/models/User', () => ({
  create: jest.fn(),
  findOne: jest.fn(),
}));

const app = require('../../src/app');
const User = require('../../src/models/User');

describe('Authentication endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('registers a new user and never exposes the password hash', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      id: 'user-id',
      name: 'Test User',
      email: 'test@example.com',
      role: 'user',
    });

    const response = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(201);
    expect(response.body.user).toEqual(
      expect.objectContaining({
        name: 'Test User',
        email: 'test@example.com',
        role: 'user',
      })
    );
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  test('rejects invalid registration fields', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'invalid-email',
      password: '123',
    });

    expect(response.status).toBe(400);
  });

  test('rejects duplicate email addresses', async () => {
    User.findOne.mockResolvedValue({
      id: 'existing-user',
      email: 'existing@example.com',
    });

    const response = await request(app).post('/api/auth/register').send({
      name: 'New User',
      email: 'existing@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(409);
  });

  test('does not allow registration with the admin role', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      id: 'user-id',
      name: 'Test Admin',
      email: 'admin@example.com',
      role: 'user',
    });

    const response = await request(app).post('/api/auth/register').send({
      name: 'Test Admin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });

    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe('user');
  });

  test('logs in a registered user and returns a JWT', async () => {
    const passwordHash = await bcrypt.hash('password123', 10);
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        id: 'user-id',
        name: 'Test User',
        email: 'login@example.com',
        role: 'user',
        passwordHash,
      }),
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  test('rejects invalid login credentials', async () => {
    const passwordHash = await bcrypt.hash('password123', 10);
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        id: 'user-id',
        name: 'Test User',
        email: 'login@example.com',
        role: 'user',
        passwordHash,
      }),
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'wrong-password',
    });

    expect(response.status).toBe(401);
  });

  test('rejects login for an unknown email', async () => {
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(null),
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'unknown@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(401);
  });

  test('rejects login with missing fields', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
    });

    expect(response.status).toBe(400);
  });
});
