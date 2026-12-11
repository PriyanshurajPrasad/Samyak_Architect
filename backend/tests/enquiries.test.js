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

describe('Contact & Enquiry Management API', () => {
  it('submits public enquiry, enforces admin permissions, updates status & adds internal notes', async () => {
    const { admin, accessToken } = await loginTestAdmin(app);

    const submitRes = await request(app).post('/api/v1/enquiries').send({
      fullName: 'Priya Verma',
      email: 'priya@example.com',
      phone: '+91 9811122233',
      subject: 'Turnkey Villa Architecture',
      serviceCategory: 'Architectural Planning',
      projectLocation: 'Pune, Maharashtra',
      projectDescription: 'Looking for full architectural and interior design for a 6000 sq ft plot.',
      budgetRange: '1Cr - 1.5Cr',
      preferredContactMethod: 'WhatsApp',
    });

    expect(submitRes.status).toBe(201);
    expect(submitRes.body.data.enquiry.referenceNumber).toMatch(/^ENQ-/);
    expect(submitRes.body.data.enquiry.status).toBe('New');

    const enquiryId = submitRes.body.data.enquiry.id;

    // Public cannot view enquiries
    const publicGet = await request(app).get('/api/v1/enquiries');
    expect(publicGet.status).toBe(401);

    // Admin can list and filter
    const adminList = await request(app)
      .get('/api/v1/enquiries?status=New&search=Pune')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(adminList.status).toBe(200);
    expect(adminList.body.data).toHaveLength(1);

    // Admin updates status, assigns member, and records response
    const updateStatusRes = await request(app)
      .patch(`/api/v1/enquiries/${enquiryId}/status`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        status: 'In Progress',
        assignedTo: { adminId: admin._id },
        responseMessage: 'Shared initial portfolio deck and fee proposal.',
        responseChannel: 'Email',
      });

    expect(updateStatusRes.status).toBe(200);
    expect(updateStatusRes.body.data.status).toBe('In Progress');
    expect(updateStatusRes.body.data.responses).toHaveLength(1);

    // Admin adds internal note
    const noteRes = await request(app)
      .post(`/api/v1/enquiries/${enquiryId}/notes`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ note: 'Client prefers sustainable local stone facade.' });

    expect(noteRes.status).toBe(201);
    expect(noteRes.body.data.internalNotes).toHaveLength(1);
  });
});
