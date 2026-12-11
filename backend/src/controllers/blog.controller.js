import Blog from '../models/Blog.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateUniqueSlug from '../utils/generateSlug.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import {
  extractMediaItems,
  cleanupReplacedMedia,
  cleanupDocumentMedia,
} from '../services/cloudinary.service.js';

const BLOG_MEDIA_FIELDS = ['featuredImage', 'video'];

/**
 * GET /api/v1/blogs
 */
export const getBlogs = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parsePagination(req.query, {
    defaultLimit: 10,
    defaultSort: '-publishedAt,-createdAt',
  });

  const filter = {};
  if (!req.admin) {
    filter.publicationStatus = 'published';
  } else if (req.query.publicationStatus) {
    filter.publicationStatus = req.query.publicationStatus;
  }

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (req.query.tag) {
    filter.tags = req.query.tag;
  }

  if (req.query.search && String(req.query.search).trim()) {
    const regex = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { shortDescription: regex }, { content: regex }, { tags: regex }];
  }

  const [blogs, total] = await Promise.all([
    Blog.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Blog.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Blog posts fetched successfully',
    blogs,
    buildPagination(total, page, limit)
  );
});

/**
 * GET /api/v1/blogs/:slug
 */
export const getBlogBySlug = asyncHandler(async (req, res) => {
  const filter = { slug: req.params.slug.toLowerCase() };
  if (!req.admin) {
    filter.publicationStatus = 'published';
  }

  const blog = await Blog.findOne(filter).lean();
  if (!blog) {
    throw new ApiError(404, 'Blog post not found.');
  }

  return sendResponse(res, 200, 'Blog post fetched successfully', blog);
});

/**
 * POST /api/v1/blogs (Admin)
 */
export const createBlog = asyncHandler(async (req, res) => {
  const slug = await generateUniqueSlug(Blog, req.body.slug || req.body.title);

  const blog = await Blog.create({
    title: req.body.title,
    slug,
    shortDescription: req.body.shortDescription,
    content: req.body.content,
    featuredImage: req.body.featuredImage || null,
    video: req.body.video || null,
    author: {
      name: req.body.author?.name || req.admin.name,
      role: req.body.author?.role || 'Editorial Team',
      admin: req.admin._id,
    },
    category: req.body.category,
    tags: req.body.tags || [],
    seo: req.body.seo || {},
    publicationStatus: req.body.publicationStatus || 'draft',
    publishedAt: req.body.publicationStatus === 'published' ? req.body.publishedAt || new Date() : null,
  });

  return sendResponse(res, 201, 'Blog post created successfully', blog);
});

/**
 * PUT /api/v1/blogs/:id (Admin)
 */
export const updateBlog = asyncHandler(async (req, res) => {
  const existing = await Blog.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Blog post not found.');
  }

  const oldMedia = extractMediaItems(existing, BLOG_MEDIA_FIELDS);

  const fields = [
    'title',
    'shortDescription',
    'content',
    'featuredImage',
    'video',
    'author',
    'category',
    'tags',
    'seo',
    'publicationStatus',
    'publishedAt',
  ];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      existing[field] = req.body[field];
    }
  }

  if (req.body.slug) {
    existing.slug = await generateUniqueSlug(Blog, req.body.slug, existing._id);
  }

  await existing.save();

  const newMedia = extractMediaItems(existing, BLOG_MEDIA_FIELDS);
  await cleanupReplacedMedia(oldMedia, newMedia);

  return sendResponse(res, 200, 'Blog post updated successfully', existing);
});

/**
 * DELETE /api/v1/blogs/:id (Admin)
 */
export const deleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) {
    throw new ApiError(404, 'Blog post not found.');
  }

  const mediaItems = extractMediaItems(blog, BLOG_MEDIA_FIELDS);
  await blog.deleteOne();
  await cleanupDocumentMedia(mediaItems);

  return sendResponse(res, 200, 'Blog post deleted successfully', { id: req.params.id });
});
