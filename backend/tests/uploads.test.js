import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { PassThrough } from 'stream';
import cloudinary from '../src/config/cloudinary.js';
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
  vi.restoreAllMocks();
});

describe('Media Upload Validation & Cloudinary Integration', () => {
  it('blocks unauthenticated uploads and invalid MIME types', async () => {
    const unauth = await request(app)
      .post('/api/v1/uploads/image')
      .attach('image', Buffer.from('fake-image'), { filename: 'test.png', contentType: 'image/png' });
    expect(unauth.status).toBe(401);

    const { accessToken } = await loginTestAdmin(app);

    // Invalid MIME type (text/plain for image endpoint)
    const badMime = await request(app)
      .post('/api/v1/uploads/image')
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('image', Buffer.from('not-an-image'), { filename: 'note.txt', contentType: 'text/plain' });
    expect(badMime.status).toBe(400);

    // Missing file
    const noFile = await request(app)
      .post('/api/v1/uploads/image')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(noFile.status).toBe(400);
  });

  it('uploads valid image to configured Cloudinary folder and deletes asset by publicId', async () => {
    process.env.CLOUDINARY_CLOUD_NAME = 'demo-cloud';
    process.env.CLOUDINARY_API_KEY = 'demo-key';
    process.env.CLOUDINARY_API_SECRET = 'demo-secret';

    const uploadStreamSpy = vi
      .spyOn(cloudinary.uploader, 'upload_stream')
      .mockImplementation((_options, callback) => {
        const stream = new PassThrough();
        stream.on('finish', () => {
          callback(null, {
            public_id: 'architecture-studio/projects/mock_asset_1',
            secure_url: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/mock_asset_1.png',
            resource_type: 'image',
            format: 'png',
            bytes: 128,
            width: 800,
            height: 600,
          });
        });
        return stream;
      });

    const destroySpy = vi
      .spyOn(cloudinary.uploader, 'destroy')
      .mockResolvedValue({ result: 'ok' });

    const { accessToken } = await loginTestAdmin(app);

    const uploadRes = await request(app)
      .post('/api/v1/uploads/image')
      .set('Authorization', `Bearer ${accessToken}`)
      .field('folder', 'projects')
      .attach('image', Buffer.from([0x89, 0x50, 0x4e, 0x47]), {
        filename: 'villa.png',
        contentType: 'image/png',
      });

    expect(uploadRes.status).toBe(201);
    expect(uploadStreamSpy).toHaveBeenCalledTimes(1);
    expect(uploadRes.body.data.publicId).toBe('architecture-studio/projects/mock_asset_1');

    // Invalid folder is rejected
    const badFolder = await request(app)
      .post('/api/v1/uploads/image')
      .set('Authorization', `Bearer ${accessToken}`)
      .field('folder', 'invalid-folder')
      .attach('image', Buffer.from([0x89, 0x50, 0x4e, 0x47]), {
        filename: 'villa.png',
        contentType: 'image/png',
      });
    expect(badFolder.status).toBe(400);

    // Delete asset
    const deleteRes = await request(app)
      .delete(`/api/v1/uploads/${encodeURIComponent('architecture-studio/projects/mock_asset_1')}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(deleteRes.status).toBe(200);
    expect(destroySpy).toHaveBeenCalledWith('architecture-studio/projects/mock_asset_1', {
      resource_type: 'image',
      invalidate: true,
    });
  });
});
