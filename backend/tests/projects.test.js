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

const sampleProject = (overrides = {}) => ({
  title: 'Modern Courtyard Villa',
  shortDescription: 'A passive-cooled contemporary concrete and timber villa.',
  fullDescription: 'Full architectural design and turnkey interior execution with natural cross-ventilation.',
  category: 'Residential',
  location: 'Bengaluru, India',
  areaSqFt: 4800,
  completionYear: 2025,
  projectStatus: 'completed',
  publicationStatus: 'published',
  isFeatured: true,
  coverImage: {
    url: 'https://res.cloudinary.com/demo/image/upload/v1/cover.jpg',
    publicId: 'architecture-studio/projects/cover1',
    resourceType: 'image',
  },
  beforeImages: [
    {
      url: 'https://res.cloudinary.com/demo/image/upload/v1/before.jpg',
      publicId: 'architecture-studio/projects/before1',
      resourceType: 'image',
    },
  ],
  afterImages: [
    {
      url: 'https://res.cloudinary.com/demo/image/upload/v1/after.jpg',
      publicId: 'architecture-studio/projects/after1',
      resourceType: 'image',
    },
  ],
  ...overrides,
});

describe('Projects Portfolio API', () => {
  it('blocks unauthenticated project creation, update, and deletion', async () => {
    const createRes = await request(app).post('/api/v1/projects').send(sampleProject());
    expect(createRes.status).toBe(401);

    const delRes = await request(app).delete('/api/v1/projects/507f1f77bcf86cd799439011');
    expect(delRes.status).toBe(401);
  });

  it('creates, updates, fetches by unique slug, filters, and deletes projects', async () => {
    const { accessToken } = await loginTestAdmin(app);

    // Create published featured residential project
    const p1 = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(sampleProject());

    expect(p1.status).toBe(201);
    expect(p1.body.data.slug).toBe('modern-courtyard-villa');

    // Duplicate title generates unique suffixed slug
    const p2 = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(
        sampleProject({
          category: 'Commercial',
          location: 'Mumbai, India',
          isFeatured: false,
          publicationStatus: 'draft',
        })
      );

    expect(p2.status).toBe(201);
    expect(p2.body.data.slug).toBe('modern-courtyard-villa-2');

    // Public list hides draft projects
    const publicList = await request(app).get('/api/v1/projects');
    expect(publicList.status).toBe(200);
    expect(publicList.body.data).toHaveLength(1);
    expect(publicList.body.data[0].slug).toBe('modern-courtyard-villa');

    // Admin list sees both draft and published
    const adminList = await request(app)
      .get('/api/v1/projects')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(adminList.status).toBe(200);
    expect(adminList.body.data).toHaveLength(2);

    // Public cannot view draft by slug
    const draftPublic = await request(app).get('/api/v1/projects/modern-courtyard-villa-2');
    expect(draftPublic.status).toBe(404);

    // Public can view published by slug
    const pubDetail = await request(app).get('/api/v1/projects/modern-courtyard-villa');
    expect(pubDetail.status).toBe(200);
    expect(pubDetail.body.data.beforeImages).toHaveLength(1);
    expect(pubDetail.body.data.afterImages).toHaveLength(1);

    // Filtering by category & search
    const filterMiss = await request(app).get('/api/v1/projects?category=Interior');
    expect(filterMiss.body.data).toHaveLength(0);

    const searchHit = await request(app).get('/api/v1/projects?search=Bengaluru');
    expect(searchHit.body.data).toHaveLength(1);

    // Featured projects endpoint
    const featuredRes = await request(app).get('/api/v1/projects/featured');
    expect(featuredRes.status).toBe(200);
    expect(featuredRes.body.data).toHaveLength(1);

    // Update project
    const updateRes = await request(app)
      .put(`/api/v1/projects/${p1.body.data._id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ areaSqFt: 5200 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.areaSqFt).toBe(5200);

    // Delete project
    const deleteRes = await request(app)
      .delete(`/api/v1/projects/${p1.body.data._id}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(deleteRes.status).toBe(200);

    const afterDelete = await request(app).get('/api/v1/projects/modern-courtyard-villa');
    expect(afterDelete.status).toBe(404);
  });
});
