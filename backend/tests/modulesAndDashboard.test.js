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

describe('Clients, Testimonials, Blogs, Settings & Dashboard Analytics', () => {
  it('enforces testimonial moderation, blog draft/publish rules, settings privacy, and real dashboard analytics', async () => {
    const { accessToken } = await loginTestAdmin(app);

    // 1. Public testimonial submission cannot self-approve
    const pubTestimonial = await request(app).post('/api/v1/testimonials').send({
      clientName: 'Vikram Singh',
      clientDesignation: 'Homeowner',
      content: 'Exceptional spatial layout and punctual project delivery.',
      rating: 5,
      approvalStatus: 'approved',
      isFeatured: true,
    });
    expect(pubTestimonial.status).toBe(201);
    expect(pubTestimonial.body.data.approvalStatus).toBe('pending');
    expect(pubTestimonial.body.data.isFeatured).toBe(false);

    // Public testimonials list only shows approved
    const pubTestList1 = await request(app).get('/api/v1/testimonials');
    expect(pubTestList1.body.data).toHaveLength(0);

    // Admin approves testimonial
    const approveTest = await request(app)
      .put(`/api/v1/testimonials/${pubTestimonial.body.data._id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ approvalStatus: 'approved', isFeatured: true });
    expect(approveTest.status).toBe(200);

    const pubTestList2 = await request(app).get('/api/v1/testimonials');
    expect(pubTestList2.body.data).toHaveLength(1);

    // 2. Blog CRUD and draft visibility
    const draftBlog = await request(app)
      .post('/api/v1/blogs')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        title: 'Passive Cooling in Tropical Architecture',
        shortDescription: 'Design strategies for lowering indoor heat gain naturally.',
        content: 'Detailed architectural guide covering courtyards, jaali screens, and thermal mass.',
        category: 'Sustainability',
        tags: ['passive-design', 'tropical'],
        publicationStatus: 'draft',
      });
    expect(draftBlog.status).toBe(201);

    const pubBlogs1 = await request(app).get('/api/v1/blogs');
    expect(pubBlogs1.body.data).toHaveLength(0);

    const publishBlog = await request(app)
      .put(`/api/v1/blogs/${draftBlog.body.data._id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ publicationStatus: 'published' });
    expect(publishBlog.status).toBe(200);

    const pubBlogDetail = await request(app).get(
      `/api/v1/blogs/${draftBlog.body.data.slug}`
    );
    expect(pubBlogDetail.status).toBe(200);
    expect(pubBlogDetail.body.data.title).toBe('Passive Cooling in Tropical Architecture');

    // 3. Website settings public vs admin
    const unauthSettings = await request(app).get('/api/v1/settings/admin');
    expect(unauthSettings.status).toBe(401);

    const updateSettings = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        companyName: 'Atelier Forma Architects',
        contactEmail: 'studio@atelierforma.example',
        whatsappNumber: '+919800000000',
        internalAdminNotes: 'Sensitive internal operations note',
      });
    expect(updateSettings.status).toBe(200);

    const publicSettings = await request(app).get('/api/v1/settings/public');
    expect(publicSettings.status).toBe(200);
    expect(publicSettings.body.data.companyName).toBe('Atelier Forma Architects');
    expect(publicSettings.body.data.internalAdminNotes).toBeUndefined();

    // 4. Create project & enquiry to verify real DB counts in dashboard and client CRM
    await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        title: 'Linear Glass Pavilion',
        shortDescription: 'Minimalist commercial pavilion.',
        fullDescription: 'Steel and low-E glass pavilion.',
        category: 'Commercial',
        location: 'Hyderabad, India',
        areaSqFt: 8500,
        publicationStatus: 'published',
        isFeatured: true,
      });

    await request(app).post('/api/v1/enquiries').send({
      fullName: 'Ananya Rao',
      email: 'ananya@example.com',
      phone: '+91 9000112233',
      subject: 'Office Interior',
      serviceCategory: 'Interior Designing',
      projectLocation: 'Hyderabad',
      projectDescription: 'Need interior architecture for a 5000 sq ft studio.',
    });

    // Public cannot access clients or dashboard
    expect((await request(app).get('/api/v1/clients')).status).toBe(401);
    expect((await request(app).get('/api/v1/dashboard/overview')).status).toBe(401);

    // Client endpoint shows created lead
    const clientsRes = await request(app)
      .get('/api/v1/clients')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(clientsRes.status).toBe(200);
    expect(clientsRes.body.data).toHaveLength(1);

    // Dashboard overview returns real counts
    const overviewRes = await request(app)
      .get('/api/v1/dashboard/overview')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(overviewRes.status).toBe(200);
    expect(overviewRes.body.data.totalProjects).toBe(1);
    expect(overviewRes.body.data.publishedProjects).toBe(1);
    expect(overviewRes.body.data.totalEnquiries).toBe(1);
    expect(overviewRes.body.data.totalClients).toBe(1);
    expect(overviewRes.body.data.approvedTestimonials).toBe(1);
    expect(overviewRes.body.data.publishedBlogs).toBe(1);

    const analyticsRes = await request(app)
      .get('/api/v1/dashboard/analytics')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.data.projectsByCategory).toEqual([
      { category: 'Commercial', count: 1, published: 1 },
    ]);
    expect(analyticsRes.body.data.monthlyEnquiries).toHaveLength(1);

    const activityRes = await request(app)
      .get('/api/v1/dashboard/recent-activity')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(activityRes.status).toBe(200);
    expect(activityRes.body.data.recentEnquiries).toHaveLength(1);
    expect(activityRes.body.data.recentProjects).toHaveLength(1);
  });
});
