import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import AuditLog from '../src/models/AuditLog.js';
import { startTestDB, clearTestDB, stopTestDB, loginTestAdmin } from './helpers/testDb.js';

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

describe('Security Hardening & Vulnerability Verification Suite', () => {
  it('enforces Helmet CSP, clickjacking, referrer, and permissions security headers', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers['permissions-policy']).toContain('camera=()');
  });

  it('blocks NoSQL operator injection, XSS scripts, and unsafe protocol URLs in settings', async () => {
    const { accessToken } = await loginTestAdmin(app);

    // NoSQL operator injection attempt on login
    const sqliLogin = await request(app).post('/api/v1/auth/login').send({
      email: { $ne: '' },
      password: { $gt: '' },
    });
    expect([401, 422]).toContain(sqliLogin.status);

    // XSS payload stripping
    const projectRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        title: 'Clean Architectural Home<script>alert(1)</script>',
        shortDescription: 'Courtyard villa',
        fullDescription: 'Minimal stone facade with passive shading.',
        category: 'Residential',
        location: 'Ahmedabad',
        areaSqFt: 3200,
        publicationStatus: 'published',
      });
    expect(projectRes.status).toBe(201);
    expect(projectRes.body.data.title).not.toContain('<script>');

    // Unsafe javascript: protocol in social URLs blocked
    const unsafeSettings = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        socialMediaUrls: {
          instagram: 'javascript:alert(1)',
        },
      });
    expect(unsafeSettings.status).toBe(422);
  });

  it('rejects spoofed MIME file uploads via magic-byte inspection and blocks path traversal on delete', async () => {
    const { accessToken } = await loginTestAdmin(app);

    // Fake JPEG containing HTML/script payload
    const fakeJpegBuffer = Buffer.from('<html><script>alert(1)</script></html>', 'utf8');
    const spoofRes = await request(app)
      .post('/api/v1/uploads/image')
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('image', fakeJpegBuffer, { filename: 'malicious.jpg', contentType: 'image/jpeg' });

    expect(spoofRes.status).toBe(400);
    expect(spoofRes.body.message).toMatch(/signature|valid/i);

    // Path traversal attempt on delete endpoint
    const traversalRes = await request(app)
      .delete('/api/v1/uploads/..%2F..%2Fetc%2Fpasswd')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(traversalRes.status).toBe(400);
  });

  it('enforces role isolation, blocks mass-assignment privilege escalation, defends cookie CSRF, and records sanitized audit logs', async () => {
    const { admin, accessToken: adminToken } = await loginTestAdmin(app);

    // Failed login generates audit log without password
    await request(app).post('/api/v1/auth/login').send({
      email: admin.email,
      password: 'WrongPassword123!',
    });

    // Public user cannot register as admin or escalate via PATCH /users/me
    const regRes = await request(app).post('/api/v1/users/register').send({
      name: 'Normal Visitor',
      email: 'visitor.sec@example.com',
      password: 'UserSecPass@2026',
      role: 'super_admin',
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.data.user.role).toBe('user');
    const userToken = regRes.body.data.accessToken;

    const patchEscalation = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Visitor Updated', role: 'admin', isActive: false });
    expect(patchEscalation.status).toBe(200);
    expect(patchEscalation.body.data.user.role).toBe('user');
    expect(patchEscalation.body.data.user.isActive).toBe(true);

    // Normal user denied on admin routes & logged in AuditLog
    const auditAttempt = await request(app)
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${userToken}`);
    expect(auditAttempt.status).toBe(403);

    // Cookie-authenticated state-changing request from untrusted Origin is blocked by CSRF guard
    const agent = request.agent(app);
    await agent.post('/api/v1/auth/login').send({
      email: admin.email,
      password: 'StrongTestPassword!123',
    });

    const csrfOriginBlocked = await agent
      .put('/api/v1/settings')
      .set('Origin', 'https://untrusted.example')
      .send({ companyName: 'Hijacked Studio' });
    expect(csrfOriginBlocked.status).toBe(403);

    const csrfSimpleFormBlocked = await agent
      .put('/api/v1/settings')
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .send('companyName=FormCsrf');
    expect(csrfSimpleFormBlocked.status).toBe(403);

    // Legitimate admin reads audit logs and verifies sensitive fields are never logged
    const logsRes = await request(app)
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(logsRes.status).toBe(200);

    const actions = logsRes.body.data.map((l) => l.action);
    expect(actions).toContain('admin_login_success');
    expect(actions).toContain('admin_login_failed');
    expect(actions).toContain('unauthorized_admin_access_attempt');

    const serialized = JSON.stringify(logsRes.body.data);
    expect(serialized).not.toContain('StrongTestPassword!123');
    expect(serialized).not.toContain('WrongPassword123!');
    expect(serialized).not.toContain(adminToken);

    const dbCount = await AuditLog.countDocuments();
    expect(dbCount).toBeGreaterThanOrEqual(3);
  });
});
