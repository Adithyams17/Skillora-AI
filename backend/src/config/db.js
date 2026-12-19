import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI.
 * In non-production environments, if MONGODB_URI is unset or USE_IN_MEMORY_DB is true,
 * falls back to mongodb-memory-server so local development and automated tests run seamlessly.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  const isPlaceholder = !uri || uri.includes('your_mongodb_connection_string');
  const shouldUseMemory =
    process.env.NODE_ENV === 'test' ||
    (process.env.NODE_ENV !== 'production' &&
      (process.env.USE_IN_MEMORY_DB === 'true' || isPlaceholder));

  mongoose.set('strictQuery', true);

  if (!isPlaceholder && process.env.USE_IN_MEMORY_DB !== 'true' && process.env.NODE_ENV !== 'test') {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return { conn, isInMemory: false };
  }

  if (shouldUseMemory) {
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const memUri = memoryServer.getUri();
      const conn = await mongoose.connect(memUri);
      console.log(`MongoDB (in-memory dev instance) connected: ${conn.connection.host}`);
      return { conn, isInMemory: true };
    } catch (err) {
      if (!isPlaceholder) {
        const conn = await mongoose.connect(uri);
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return { conn, isInMemory: false };
      }
      throw new Error(
        `Unable to connect to MongoDB. Configure MONGODB_URI in backend/.env. (${err.message})`
      );
    }
  }

  throw new Error('MONGODB_URI is required in production environment.');
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
