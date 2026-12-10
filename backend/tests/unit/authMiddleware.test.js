const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const authenticate = require('../../src/middleware/authenticate');
const authorizeAdmin = require('../../src/middleware/authorizeAdmin');

describe('Authentication and authorization middleware', () => {
  let app;

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-jwt-secret';

    app = express();
    app.get('/protected', authenticate, function (request, response) {
      return response.status(200).json({ user: request.user });
    });
    app.get('/admin', authenticate, authorizeAdmin, function (request, response) {
      return response.status(200).json({ message: 'Admin access granted' });
    });
  });

  test('valid JWT allows access to a protected route', async () => {
    const token = jwt.sign(
      { userId: 'user-id', role: 'user' },
      process.env.JWT_SECRET
    );

    const response = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
  });

  test('missing or invalid JWT returns 401', async () => {
    const missingResponse = await request(app).get('/protected');
    const invalidResponse = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer invalid-token');

    expect(missingResponse.status).toBe(401);
    expect(invalidResponse.status).toBe(401);
  });

  test('normal user accessing an admin-only route receives 403', async () => {
    const token = jwt.sign(
      { userId: 'user-id', role: 'user' },
      process.env.JWT_SECRET
    );

    const response = await request(app)
      .get('/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(403);
  });

  test('admin accessing an admin-only route succeeds', async () => {
    const token = jwt.sign(
      { userId: 'admin-id', role: 'admin' },
      process.env.JWT_SECRET
    );

    const response = await request(app)
      .get('/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
  });
});
