const mongoose = require('mongoose');
const request = require('supertest');

describe('Phase 1 backend setup', () => {
  test('imports the application without connecting to MongoDB or starting a server', () => {
    const connectSpy = jest.spyOn(mongoose, 'connect');
    const app = require('../../src/app');

    expect(app).toBeDefined();
    expect(typeof app).toBe('function');
    expect(connectSpy).not.toHaveBeenCalled();
  });

  test('serves a health check through Supertest', async () => {
    const app = require('../../src/app');
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  test('provides an isolated MongoDB Memory Server URI', () => {
    expect(process.env.MONGO_TEST_URI).toBeDefined();
    expect(process.env.MONGO_TEST_URI).not.toContain('mongodb://localhost');
    expect(process.env.MONGOMS_SYSTEM_BINARY).toBeDefined();
  });
});
