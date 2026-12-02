const mongoose = require('mongoose');

let memoryServer = null;

const isRealMongoUri = (uri) => {
  if (!uri) return false;
  if (uri.includes('<username>') || uri.includes('<password>')) return false;
  return uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://');
};

const connectDB = async () => {
  let uri = process.env.MONGO_URI;

  if (!isRealMongoUri(uri)) {
    const { MongoMemoryReplSet } = require('mongodb-memory-server');
    console.log('No external MONGO_URI configured. Starting local MongoMemoryReplSet for development...');
    memoryServer = await MongoMemoryReplSet.create({
      replSet: { count: 1, name: 'skillbloomRS' },
    });
    uri = memoryServer.getUri();
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host} (${conn.connection.name})`);
  return conn;
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = { connectDB, disconnectDB };
