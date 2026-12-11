import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import User from '../src/models/User.js';
import MediaAsset from '../src/models/MediaAsset.js';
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

const futureDateString = (daysAhead = 12) => {
  const d = new Date(Date.now() + daysAhead * 86400000);
  return d.toISOString().split('T')[0];
};

describe('User Panel, Cross-Panel Consistency, Media, Newsletter & DB Resilience', () => {
  it('supports user registration, login, profile update, user-scoped bookings/enquiries, and denies admin ops (403)', async () => {
    const { accessToken: adminToken } = await loginTestAdmin(app);

    // TEST 1: User registration
    const regRes = await request(app).post('/api/v1/users/register').send({
      name: 'Riya Deshmukh',
      email: 'Riya.Deshmukh@Example.com',
      phone: '+91 98765 43210',
      password: 'ClientPass@2026',
      role: 'admin', // Must be ignored/overridden to 'user'
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.data.user.email).toBe('riya.deshmukh@example.com');
    expect(regRes.body.data.user.role).toBe('user');
    expect(regRes.body.data.user.passwordHash).toBeUndefined();
    expect(regRes.body.data.accessToken).toBeTruthy();

    // Duplicate registration blocked with 409
    const dupRes = await request(app).post('/api/v1/users/register').send({
      name: 'Riya Duplicate',
      email: 'riya.deshmukh@example.com',
      password: 'ClientPass@2026',
    });
    expect(dupRes.status).toBe(409);

    // TEST 2: User login verified against MongoDB bcrypt hash
    const badLogin = await request(app).post('/api/v1/users/login').send({
      email: 'riya.deshmukh@example.com',
      password: 'WrongPassword123',
    });
    expect(badLogin.status).toBe(401);

    const loginRes = await request(app).post('/api/v1/users/login').send({
      email: 'riya.deshmukh@example.com',
      password: 'ClientPass@2026',
    });
    expect(loginRes.status).toBe(200);
    const userToken = loginRes.body.data.accessToken;

    // Profile read & update
    const profileUpdate = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Riya D. Patel', phone: '+91 98765 00000' });
    expect(profileUpdate.status).toBe(200);
    expect(profileUpdate.body.data.user.name).toBe('Riya D. Patel');

    // TEST 11: Regular user attempting admin operations receives HTTP 403 Forbidden
    const adminCreateAttempt = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Unauthorized Project',
        shortDescription: 'Should not save.',
        fullDescription: 'Unauthorized write test.',
        category: 'Residential',
        location: 'Mumbai',
        areaSqFt: 2500,
      });
    expect(adminCreateAttempt.status).toBe(403);

    const adminBookingsAttempt = await request(app)
      .get('/api/v1/bookings')
      .set('Authorization', `Bearer ${userToken}`);
    expect(adminBookingsAttempt.status).toBe(403);

    const adminDashboardAttempt = await request(app)
      .get('/api/v1/dashboard/overview')
      .set('Authorization', `Bearer ${userToken}`);
    expect(adminDashboardAttempt.status).toBe(403);

    // Another user exists so we verify user isolation
    const otherUserRes = await request(app).post('/api/v1/users/register').send({
      name: 'Kabir Shah',
      email: 'kabir@example.com',
      password: 'OtherUser@2026',
    });
    const otherUserToken = otherUserRes.body.data.accessToken;

    // TEST 3 & 4: Signed-in user submits enquiry & consultation booking
    const enqRes = await request(app)
      .post('/api/v1/enquiries')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        fullName: 'Riya D. Patel',
        email: 'riya.deshmukh@example.com',
        phone: '+91 98765 00000',
        subject: 'Residential — Architectural Planning Enquiry',
        serviceCategory: 'Architectural Planning',
        projectType: 'Residential',
        projectLocation: 'Ahmedabad, Gujarat',
        preferredStartDate: futureDateString(30),
        projectDescription: 'Looking for courtyard villa architecture planning.',
        budgetRange: '₹50 Lakhs–₹1 Crore',
      });
    expect(enqRes.status).toBe(201);

    const bookRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        fullName: 'Riya D. Patel',
        email: 'riya.deshmukh@example.com',
        phone: '+91 98765 00000',
        serviceName: 'Architectural Planning',
        preferredDate: futureDateString(10),
        preferredTime: '11:00',
        meetingType: 'Online',
        projectType: 'Residential Villa',
        projectDescription: 'Site feasibility and spatial layout review.',
      });
    expect(bookRes.status).toBe(201);
    const bookingId = bookRes.body.data.booking._id;

    // User sees their own records; other user does NOT see them
    const myBookings1 = await request(app)
      .get('/api/v1/users/me/bookings')
      .set('Authorization', `Bearer ${userToken}`);
    expect(myBookings1.status).toBe(200);
    expect(myBookings1.body.data).toHaveLength(1);
    expect(myBookings1.body.data[0].status).toBe('Pending');

    const otherBookings = await request(app)
      .get('/api/v1/users/me/bookings')
      .set('Authorization', `Bearer ${otherUserToken}`);
    expect(otherBookings.status).toBe(200);
    expect(otherBookings.body.data).toHaveLength(0);

    // TEST 10: Admin changes booking status ('Confirmed' alias -> 'Approved') & user sees consistency
    const adminConfirm = await request(app)
      .patch(`/api/v1/bookings/${bookingId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Confirmed', adminNotes: 'Slot confirmed.' });
    expect(adminConfirm.status).toBe(200);
    expect(adminConfirm.body.data.booking.status).toBe('Approved');

    const myBookings2 = await request(app)
      .get('/api/v1/users/me/bookings')
      .set('Authorization', `Bearer ${userToken}`);
    expect(myBookings2.body.data[0].status).toBe('Approved');

    const myEnquiries = await request(app)
      .get('/api/v1/users/me/enquiries')
      .set('Authorization', `Bearer ${userToken}`);
    expect(myEnquiries.status).toBe(200);
    expect(myEnquiries.body.data).toHaveLength(1);
    expect(myEnquiries.body.data[0].projectType).toBe('Residential');
    expect(myEnquiries.body.data[0].internalNotes).toBeUndefined();

    // User exists in Users collection cleanly
    const userCount = await User.countDocuments({ email: 'riya.deshmukh@example.com' });
    expect(userCount).toBe(1);
  });

  it('persists newsletter subscriptions, media metadata queries/updates, and archived blog filtering', async () => {
    const { accessToken: adminToken } = await loginTestAdmin(app);

    // Newsletter subscription & idempotency
    const sub1 = await request(app)
      .post('/api/v1/newsletter/subscribe')
      .send({ email: 'Reader@Example.com', source: 'journal' });
    expect(sub1.status).toBe(201);
    expect(sub1.body.data.subscriber.email).toBe('reader@example.com');

    const sub2 = await request(app)
      .post('/api/v1/newsletter/subscribe')
      .send({ email: 'reader@example.com' });
    expect(sub2.status).toBe(200);
    expect(sub2.body.data.alreadySubscribed).toBe(true);

    const adminSubs = await request(app)
      .get('/api/v1/newsletter')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminSubs.status).toBe(200);
    expect(adminSubs.body.data).toHaveLength(1);

    // Media catalog list & metadata edit in MongoDB
    const asset = await MediaAsset.create({
      publicId: 'architecture-studio/projects/sample-facade',
      url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      fileName: 'facade.jpg',
      altText: 'Limestone facade',
      mimeType: 'image/jpeg',
      resourceType: 'image',
      folder: 'architecture-studio/projects',
      format: 'jpg',
      bytes: 204800,
    });

    const mediaList = await request(app)
      .get('/api/v1/uploads?folder=projects')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(mediaList.status).toBe(200);
    expect(mediaList.body.data).toHaveLength(1);
    expect(mediaList.body.data[0].fileName).toBe('facade.jpg');

    const mediaUpdate = await request(app)
      .patch(`/api/v1/uploads/${asset._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ fileName: 'south-facade-updated.jpg', altText: 'South limestone elevation' });
    expect(mediaUpdate.status).toBe(200);
    expect(mediaUpdate.body.data.fileName).toBe('south-facade-updated.jpg');
    expect(mediaUpdate.body.data.altText).toBe('South limestone elevation');

    // Archived blog state stays hidden from public API
    const archivedBlog = await request(app)
      .post('/api/v1/blogs')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Archived Material Study',
        shortDescription: 'Historical timber study.',
        content: 'Long-form historical architecture notes.',
        category: 'Architecture & Design',
        publicationStatus: 'archived',
      });
    expect(archivedBlog.status).toBe(201);
    expect(archivedBlog.body.data.publicationStatus).toBe('archived');

    const pubBlogs = await request(app).get('/api/v1/blogs');
    expect(pubBlogs.status).toBe(200);
    expect(pubBlogs.body.data).toHaveLength(0);
  });

  it('TEST 12: handles database disconnection gracefully with HTTP 503 instead of false success', async () => {
    const uri = process.env.MONGODB_URI;
    await mongoose.disconnect();

    const healthDown = await request(app).get('/health');
    expect(healthDown.status).toBe(503);
    expect(healthDown.body.success).toBe(false);
    expect(healthDown.body.data.database).toBe('disconnected');

    const apiDown = await request(app).get('/api/v1/projects');
    expect(apiDown.status).toBe(503);
    expect(apiDown.body.success).toBe(false);

    // Reconnect cleanly for test teardown
    await mongoose.connect(uri);
  });
});
