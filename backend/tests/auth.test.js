import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import Admin from '../src/models/Admin.js';
import { ensureInitialAdmin } from '../src/services/adminBootstrap.service.js';
import { startTestDB, clearTestDB, stopTestDB, createTestAdmin } from './helpers/testDb.js';

let app;

beforeAll(async () => {
  app = await startTestDB();
});

afterAll(async () => {
  await stopTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

describe('Admin Authentication & Security', () => {
  it('logs in an active admin and returns tokens without exposing passwordHash', async () => {
    const { email, password } = await createTestAdmin();

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email, password });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.refreshToken).toBeTruthy();
    expect(res.body.data.admin.email).toBe(email);
    expect(res.body.data.admin.passwordHash).toBeUndefined();
    expect(res.body.data.admin.refreshTokens).toBeUndefined();
  });

  it('rejects invalid credentials with 401', async () => {
    const { email } = await createTestAdmin();

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email, password: 'WrongPassword!999' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects suspended/inactive admin login with 403', async () => {
    const { email, password } = await createTestAdmin({ status: 'suspended' });

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email, password });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('rejects unauthorized requests to protected endpoints', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns current admin profile on /auth/me and rotates refresh token cleanly', async () => {
    const { email, password } = await createTestAdmin();
    const loginRes = await request(app).post('/api/v1/auth/login').send({ email, password });

    const { accessToken, refreshToken } = loginRes.body.data;

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.data.admin.email).toBe(email);

    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken });

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.accessToken).toBeTruthy();
    expect(refreshRes.body.data.refreshToken).not.toBe(refreshToken);

    // Old refresh token should now be revoked
    const replayRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken });
    expect(replayRes.status).toBe(401);

    // Logout revokes the new refresh token
    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .send({ refreshToken: refreshRes.body.data.refreshToken });
    expect(logoutRes.status).toBe(200);

    const afterLogoutRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: refreshRes.body.data.refreshToken });
    expect(afterLogoutRes.status).toBe(401);
  });

  it('rejects non-admin roles with HTTP 403 on protected admin endpoints', async () => {
    const { email, password } = await createTestAdmin({
      email: 'visitor@studio-test.local',
      role: 'visitor',
    });

    const loginRes = await request(app).post('/api/v1/auth/login').send({ email, password });
    expect(loginRes.status).toBe(200);

    const dashboardRes = await request(app)
      .get('/api/v1/dashboard/overview')
      .set('Authorization', `Bearer ${loginRes.body.data.accessToken}`);

    expect(dashboardRes.status).toBe(403);
    expect(dashboardRes.body.success).toBe(false);
  });

  it('supports /api/admin/login alias, HTTP-only cookies, and idempotent bootstrap without duplicates', async () => {
    const bootstrap1 = await ensureInitialAdmin({
      name: 'SAMYAK Administrator',
      email: 'Samyak999@gmail.com',
      password: 'TestAdminPassword@999',
      role: 'admin',
      logger: { info: () => {} },
    });
    expect(bootstrap1.created).toBe(true);

    const bootstrap2 = await ensureInitialAdmin({
      name: 'SAMYAK Administrator',
      email: 'samyak999@gmail.com',
      password: 'DifferentPassword@123',
      role: 'admin',
      logger: { info: () => {} },
    });
    expect(bootstrap2.created).toBe(false);

    const count = await Admin.countDocuments({ email: 'samyak999@gmail.com' });
    expect(count).toBe(1);

    const agent = request.agent(app);
    const loginRes = await agent
      .post('/api/admin/login')
      .send({ email: 'Samyak999@gmail.com', password: 'TestAdminPassword@999' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.admin.role).toBe('admin');
    expect(loginRes.body.data.admin.isActive).toBe(true);
    expect(loginRes.headers['set-cookie']).toBeDefined();

    // Cookie-only authenticated request without Bearer header
    const meRes = await agent.get('/api/admin/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.admin.email).toBe('samyak999@gmail.com');

    // Logout clears cookie session
    const logoutRes = await agent.post('/api/admin/logout');
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await agent.get('/api/admin/me');
    expect(meAfterLogout.status).toBe(401);
  });
});
