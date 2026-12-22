const mongoose = require('mongoose');

/**
 * Test database helpers.
 *
 * By default the tests start a throw-away MongoDB server in memory
 * (mongodb-memory-server), so your real data is never touched.
 * The first run downloads a MongoDB binary (~100 MB) and caches it.
 *
 * If you prefer an existing MongoDB, set MONGODB_URI_TEST to a SEPARATE
 * test database (e.g. mongodb://127.0.0.1:27017/taskmate_test).
 * Every collection in that database is cleared between tests.
 */
let memoryServer = null;

async function connectTestDb() {
  let uri = process.env.MONGODB_URI_TEST;

  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('taskmate_test');
  }

  await mongoose.connect(uri);
}

async function clearTestDb() {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

async function closeTestDb() {
  if (memoryServer) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.connection.close();
  if (memoryServer) {
    await memoryServer.stop();
  }
}

module.exports = { connectTestDb, clearTestDb, closeTestDb };
