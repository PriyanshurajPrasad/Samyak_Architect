import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import Client from '../src/models/Client.js';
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

const futureDateString = (daysAhead = 10) => {
  const d = new Date(Date.now() + daysAhead * 86400000);
  return d.toISOString().split('T')[0];
};

describe('Consultation Booking API', () => {
  it('submits booking in Pending status, prevents past dates, handles approval/rejection & slot conflicts', async () => {
    const { accessToken } = await loginTestAdmin(app);

    // Create a service first
    const serviceRes = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Architectural Planning',
        shortDescription: 'End-to-end site planning.',
        detailedDescription: 'Comprehensive architectural spatial planning.',
      });

    const serviceId = serviceRes.body.data._id;
    const slotDate = futureDateString(14);

    // Past date rejected
    const pastRes = await request(app).post('/api/v1/bookings').send({
      fullName: 'Aarav Mehta',
      email: 'aarav@example.com',
      phone: '+91 9876543210',
      selectedService: serviceId,
      preferredDate: '2020-01-15',
      preferredTime: '11:00',
      meetingType: 'Online',
      projectType: 'Residential Villa',
      projectDescription: 'Planning a 3500 sq ft contemporary residence.',
    });
    expect(pastRes.status).toBe(422);

    // Valid booking 1
    const b1 = await request(app).post('/api/v1/bookings').send({
      fullName: 'Aarav Mehta',
      email: 'aarav@example.com',
      phone: '+91 9876543210',
      selectedService: serviceId,
      preferredDate: slotDate,
      preferredTime: '11:00',
      meetingType: 'Online',
      projectType: 'Residential Villa',
      projectDescription: 'Planning a 3500 sq ft contemporary residence.',
      budgetRange: '50L - 80L',
    });

    expect(b1.status).toBe(201);
    expect(b1.body.data.booking.status).toBe('Pending');
    expect(b1.body.data.booking.referenceNumber).toMatch(/^BK-/);
    expect(b1.body.data.emailDelivery.customerEmail.sent).toBe(false); // SMTP not configured in test

    // Public cannot list bookings
    const unauthList = await request(app).get('/api/v1/bookings');
    expect(unauthList.status).toBe(401);

    // Second pending booking at the same slot is allowed until one is approved
    const b2 = await request(app).post('/api/v1/bookings').send({
      fullName: 'Neha Kapoor',
      email: 'neha@example.com',
      phone: '+91 9123456789',
      selectedService: serviceId,
      preferredDate: slotDate,
      preferredTime: '11:00',
      meetingType: 'Offline',
      projectType: 'Interior Remodel',
      projectDescription: 'Complete luxury penthouse interior redesign.',
    });
    expect(b2.status).toBe(201);

    // Admin approves booking 1
    const approve1 = await request(app)
      .patch(`/api/v1/bookings/${b1.body.data.booking._id}/status`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ status: 'Approved', adminNotes: 'Confirmed with senior architect.' });
    expect(approve1.status).toBe(200);
    expect(approve1.body.data.booking.status).toBe('Approved');

    // Admin trying to approve booking 2 in same confirmed slot gets 409 conflict
    const approveConflict = await request(app)
      .patch(`/api/v1/bookings/${b2.body.data.booking._id}/status`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ status: 'Approved' });
    expect(approveConflict.status).toBe(409);

    // Public trying to submit into an already confirmed slot also gets 409
    const submitConflict = await request(app).post('/api/v1/bookings').send({
      fullName: 'Rohan Sharma',
      email: 'rohan@example.com',
      phone: '+91 9988776655',
      selectedService: serviceId,
      preferredDate: slotDate,
      preferredTime: '11:00',
      meetingType: 'Online',
      projectType: 'Commercial',
      projectDescription: 'Boutique office architectural feasibility consultation.',
    });
    expect(submitConflict.status).toBe(409);

    // Admin rejects booking 2
    const reject2 = await request(app)
      .patch(`/api/v1/bookings/${b2.body.data.booking._id}/status`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ status: 'Rejected', rejectionReason: 'Slot already reserved.' });
    expect(reject2.status).toBe(200);
    expect(reject2.body.data.booking.status).toBe('Rejected');

    // Admin reschedules booking 1
    const newDate = futureDateString(20);
    const reschedule1 = await request(app)
      .patch(`/api/v1/bookings/${b1.body.data.booking._id}/reschedule`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ preferredDate: newDate, preferredTime: '15:30', adminNotes: 'Moved per client call.' });
    expect(reschedule1.status).toBe(200);
    expect(reschedule1.body.data.booking.preferredTime).toBe('15:30');
    expect(reschedule1.body.data.booking.history.length).toBeGreaterThanOrEqual(3);

    // Client deduplication: second booking with same email/phone links to existing client
    const b3 = await request(app).post('/api/v1/bookings').send({
      fullName: 'Aarav Mehta',
      email: 'aarav@example.com',
      phone: '+91 9876543210',
      selectedService: serviceId,
      preferredDate: futureDateString(25),
      preferredTime: '16:00',
      meetingType: 'Online',
      projectType: 'Landscape Architecture',
      projectDescription: 'Adding courtyard landscape architecture consultation.',
    });
    expect(b3.status).toBe(201);
    const clientCount = await Client.countDocuments({ email: 'aarav@example.com' });
    expect(clientCount).toBe(1);
  });
});
