import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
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

describe('Services Management API', () => {
  it('supports admin CRUD, unique slug lookup, and active/inactive visibility', async () => {
    const { accessToken } = await loginTestAdmin(app);

    const unauth = await request(app).post('/api/v1/services').send({
      name: '3D Elevation Design',
      shortDescription: 'Photorealistic exterior elevations.',
      detailedDescription: 'Complete 3D architectural facade modeling and lighting visualization.',
    });
    expect(unauth.status).toBe(401);

    const created = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: '3D Elevation Design',
        shortDescription: 'Photorealistic exterior elevations.',
        detailedDescription: 'Complete 3D architectural facade modeling and lighting visualization.',
        features: ['Day & Night Renders', 'Material Palette'],
        processSteps: [
          { stepNumber: 1, title: 'Concept Brief', description: 'Gather architectural drawings.' },
        ],
        isActive: true,
      });

    expect(created.status).toBe(201);
    expect(created.body.data.slug).toBe('3d-elevation-design');

    const publicBySlug = await request(app).get('/api/v1/services/3d-elevation-design');
    expect(publicBySlug.status).toBe(200);
    expect(publicBySlug.body.data.name).toBe('3D Elevation Design');

    // Deactivate service
    const updated = await request(app)
      .put(`/api/v1/services/${created.body.data._id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ isActive: false });
    expect(updated.status).toBe(200);
    expect(updated.body.data.isActive).toBe(false);

    // Public cannot see inactive service
    const publicList = await request(app).get('/api/v1/services');
    expect(publicList.body.data).toHaveLength(0);

    // Admin sees inactive service
    const adminList = await request(app)
      .get('/api/v1/services')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(adminList.body.data).toHaveLength(1);

    const deleted = await request(app)
      .delete(`/api/v1/services/${created.body.data._id}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(deleted.status).toBe(200);
  });
});
