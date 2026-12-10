const mongoose = require('mongoose');
const User = require('../../src/models/User');

describe('User model', () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_TEST_URI);
  });

  afterEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  test('requires name, email and passwordHash', async () => {
    const user = new User({});
    const error = user.validateSync();

    expect(error.errors.name).toBeDefined();
    expect(error.errors.email).toBeDefined();
    expect(error.errors.passwordHash).toBeDefined();
  });

  test('accepts a valid user with a normalized email', async () => {
    const user = new User({
      name: 'Test User',
      email: ' Test@Example.COM ',
      passwordHash: 'hashed-password',
    });

    await expect(user.validate()).resolves.toBe(user);
    expect(user.email).toBe('test@example.com');
  });

  test('rejects an invalid email', async () => {
    const user = new User({
      name: 'Test User',
      email: 'invalid-email',
      passwordHash: 'hashed-password',
    });

    await expect(user.validate()).rejects.toThrow();
  });

  test('requires a unique email', async () => {
    await User.create({
      name: 'First User',
      email: 'same@example.com',
      passwordHash: 'first-password',
    });

    const duplicate = new User({
      name: 'Second User',
      email: 'same@example.com',
      passwordHash: 'second-password',
    });

    await expect(duplicate.save()).rejects.toMatchObject({
      code: 11000,
    });
  });

  test('defaults role to user', () => {
    const user = new User({
      name: 'Test User',
      email: 'test@example.com',
      passwordHash: 'hashed-password',
    });

    expect(user.role).toBe('user');
  });

  test('rejects an invalid role', async () => {
    const user = new User({
      name: 'Test User',
      email: 'test@example.com',
      passwordHash: 'hashed-password',
      role: 'owner',
    });

    await expect(user.validate()).rejects.toThrow();
  });

  test('does not select passwordHash by default', () => {
    const passwordHashPath = User.schema.path('passwordHash');

    expect(passwordHashPath.options.select).toBe(false);
  });
});
