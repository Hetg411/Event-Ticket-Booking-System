const { MongoMemoryServer } = require('mongodb-memory-server');

module.exports = async function globalSetup() {
  const systemBinary = process.env.MONGOMS_SYSTEM_BINARY;

  if (!systemBinary) {
    throw new Error(
      'MONGOMS_SYSTEM_BINARY is required for tests. Set it to the local mongod.exe path.'
    );
  }

  const mongoServer = await MongoMemoryServer.create({
    binary: {
      systemBinary,
    },
  });

  process.env.MONGO_TEST_URI = mongoServer.getUri();
  global.__MONGOINSTANCE = mongoServer;
};
