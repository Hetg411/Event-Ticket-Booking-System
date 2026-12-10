module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup/jest.setup.js'],
  globalSetup: '<rootDir>/tests/setup/mongodb.global.setup.js',
  globalTeardown: '<rootDir>/tests/setup/mongodb.global.teardown.js',
  clearMocks: true,
  collectCoverageFrom: ['src/**/*.js'],
};
