import Project from '../models/Project.js';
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
import logSecurityEvent from '../services/securityAudit.service.js';

const PROJECT_MEDIA_FIELDS = [
  'coverImage',
  'galleryImages',
  'videos',
  'beforeImages',
  'afterImages',
];

/**
 * GET /api/v1/projects
 */
export const getProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parsePagination(req.query, {
    defaultLimit: 12,
    defaultSort: '-isFeatured,-createdAt',
  });

  const filter = {};
  const isAdmin = Boolean(req.admin);

  if (!isAdmin) {
    filter.publicationStatus = 'published';
  } else if (req.query.publicationStatus) {
    filter.publicationStatus = req.query.publicationStatus;
  }

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (req.query.projectStatus) {
    filter.projectStatus = req.query.projectStatus;
  }

  if (req.query.featured !== undefined) {
    filter.isFeatured = req.query.featured === 'true';
  }

  if (req.query.completionYear) {
    const year = Number.parseInt(req.query.completionYear, 10);
    if (Number.isFinite(year)) filter.completionYear = year;
  }

  if (req.query.search && String(req.query.search).trim()) {
    const regex = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: regex },
      { shortDescription: regex },
      { fullDescription: regex },
      { location: regex },
      { 'specifications.architecturalStyle': regex },
    ];
  }

  const [projects, total] = await Promise.all([
    Project.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Project.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Projects fetched successfully',
    projects,
    buildPagination(total, page, limit)
  );
});

/**
 * GET /api/v1/projects/featured
 */
export const getFeaturedProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 6 });

  const filter = { publicationStatus: 'published', isFeatured: true };
  const [projects, total] = await Promise.all([
    Project.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Project.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Featured projects fetched successfully',
    projects,
    buildPagination(total, page, limit)
  );
});

/**
 * GET /api/v1/projects/:slug
 */
export const getProjectBySlug = asyncHandler(async (req, res) => {
  const filter = { slug: req.params.slug.toLowerCase() };
  if (!req.admin) {
    filter.publicationStatus = 'published';
  }

  const project = await Project.findOne(filter).lean();
  if (!project) {
    throw new ApiError(404, 'Project not found.');
  }

  return sendResponse(res, 200, 'Project fetched successfully', project);
});

/**
 * POST /api/v1/projects
 */
export const createProject = asyncHandler(async (req, res) => {
  const slugSource = req.body.slug || req.body.title;
  const slug = await generateUniqueSlug(Project, slugSource);

  const project = await Project.create({
    title: req.body.title,
    slug,
    shortDescription: req.body.shortDescription,
    fullDescription: req.body.fullDescription,
    category: req.body.category,
    location: req.body.location,
    areaSqFt: req.body.areaSqFt,
    completionYear: req.body.completionYear,
    projectStatus: req.body.projectStatus || 'completed',
    publicationStatus: req.body.publicationStatus || 'draft',
    isFeatured: Boolean(req.body.isFeatured),
    coverImage: req.body.coverImage || null,
    galleryImages: req.body.galleryImages || [],
    videos: req.body.videos || [],
    beforeImages: req.body.beforeImages || [],
    afterImages: req.body.afterImages || [],
    specifications: req.body.specifications || {},
    seo: req.body.seo || {},
    createdBy: req.admin._id,
    updatedBy: req.admin._id,
  });

  return sendResponse(res, 201, 'Project created successfully', project);
});

/**
 * PUT /api/v1/projects/:id
 */
export const updateProject = asyncHandler(async (req, res) => {
  const existing = await Project.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Project not found.');
  }

  const oldMedia = extractMediaItems(existing, PROJECT_MEDIA_FIELDS);

  const updatableFields = [
    'title',
    'shortDescription',
    'fullDescription',
    'category',
    'location',
    'areaSqFt',
    'completionYear',
    'projectStatus',
    'publicationStatus',
    'isFeatured',
    'coverImage',
    'galleryImages',
    'videos',
    'beforeImages',
    'afterImages',
    'specifications',
    'seo',
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      existing[field] = req.body[field];
    }
  }

  if (req.body.slug) {
    existing.slug = await generateUniqueSlug(Project, req.body.slug, existing._id);
  } else if (req.body.title && req.body.regenerateSlug === true) {
    existing.slug = await generateUniqueSlug(Project, req.body.title, existing._id);
  }

  existing.updatedBy = req.admin._id;
  await existing.save();

  const newMedia = extractMediaItems(existing, PROJECT_MEDIA_FIELDS);
  await cleanupReplacedMedia(oldMedia, newMedia);

  return sendResponse(res, 200, 'Project updated successfully', existing);
});

/**
 * DELETE /api/v1/projects/:id
 */
export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new ApiError(404, 'Project not found.');
  }

  const mediaItems = extractMediaItems(project, PROJECT_MEDIA_FIELDS);
  await project.deleteOne();
  await cleanupDocumentMedia(mediaItems);

  await logSecurityEvent({
    req,
    actorType: 'admin',
    actorId: req.admin._id,
    actorIdentifier: req.admin.email,
    action: 'project_deleted',
    resourceType: 'project',
    resourceId: req.params.id,
    outcome: 'success',
    statusCode: 200,
  });

  return sendResponse(res, 200, 'Project deleted successfully', { id: req.params.id });
});
