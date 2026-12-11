import mongoose from 'mongoose';
import env from './env.js';

let listenersAttached = false;

const attachConnectionListeners = () => {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('reconnected', () => {
    if (env.nodeEnv !== 'test') {
      console.info(
        `[DB] MongoDB reconnected: ${mongoose.connection.host}/${mongoose.connection.name}`
      );
    }
  });

  mongoose.connection.on('disconnected', () => {
    if (env.nodeEnv !== 'test') {
      console.warn('[DB] MongoDB connection disconnected.');
    }
  });

  mongoose.connection.on('error', (err) => {
    if (env.nodeEnv !== 'test') {
      console.error(`[DB] MongoDB connection error: ${err.message}`);
    }
  });
};

/**
 * Connect to MongoDB (Atlas SRV or standard MongoDB) via Mongoose with connection pooling.
 * Never logs URI credentials.
 * @param {string} [uriOverride] Optional connection string (used in tests/scripts)
 */
export const connectDB = async (uriOverride) => {
  const uri = uriOverride || env.mongodbUri || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MongoDB connection URI is not configured.');
  }

  mongoose.set('strictQuery', true);
  attachConnectionListeners();

  const conn = await mongoose.connect(uri, {
    autoIndex: env.nodeEnv !== 'production',
    maxPoolSize: 10,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    heartbeatFrequencyMS: 10000,
  });

  if (env.nodeEnv !== 'test') {
    const mode = uri.startsWith('mongodb+srv://') ? 'Atlas SRV' : 'MongoDB';
    console.info(`[DB] ${mode} connected: ${conn.connection.host}/${conn.connection.name}`);
  }

  return conn;
};

/**
 * Return current Mongoose connection health status.
 */
export const getDatabaseStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const readyState = mongoose.connection.readyState;
  return {
    readyState,
    status: states[readyState] || 'unknown',
    isConnected: readyState === 1,
    databaseName: mongoose.connection.name || null,
  };
};

/**
 * Gracefully close MongoDB connection.
 */
export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

export default connectDB;
