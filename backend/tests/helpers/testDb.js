import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import Admin from '../../src/models/Admin.js';
import createApp from '../../src/app.js';

let mongoServer;

export const setupTestEnv = () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_ACCESS_SECRET = 'test_access_secret_key_for_architecture_studio_123456';
  process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_key_for_architecture_studio_654321';
  process.env.JWT_ACCESS_EXPIRES_IN = '15m';
  process.env.JWT_REFRESH_EXPIRES_IN = '7d';
  process.env.DISABLE_RATE_LIMIT = 'true';
  process.env.CLIENT_URL = 'http://localhost:5173';
};

export const startTestDB = async () => {
  setupTestEnv();
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  process.env.MONGODB_URI = uri;
  await mongoose.connect(uri);
  return createApp();
};

export const clearTestDB = async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
};

export const stopTestDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
};

export const createTestAdmin = async ({
  name = 'Test Principal Architect',
  email = 'admin@studio-test.local',
  password = 'StrongTestPassword!123',
  role = 'super_admin',
  status = 'active',
} = {}) => {
  const passwordHash = await Admin.hashPassword(password);
  const admin = await Admin.create({
    name,
    email,
    passwordHash,
    role,
    status,
  });
  return { admin, email, password };
};

export const loginTestAdmin = async (app, overrides = {}) => {
  const { admin, email, password } = await createTestAdmin(overrides);
  const res = await request(app).post('/api/v1/auth/login').send({ email, password });
  return {
    admin,
    email,
    password,
    accessToken: res.body.data.accessToken,
    refreshToken: res.body.data.refreshToken,
  };
};
