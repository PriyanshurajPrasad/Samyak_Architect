import Project from '../models/Project.js';
import Service from '../models/Service.js';
import Client from '../models/Client.js';
import Booking from '../models/Booking.js';
import Enquiry from '../models/Enquiry.js';
import Blog from '../models/Blog.js';
import Testimonial from '../models/Testimonial.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * GET /api/v1/dashboard/overview
 */
export const getOverview = asyncHandler(async (_req, res) => {
  const [
    projectStats,
    serviceStats,
    totalClients,
    bookingStats,
    enquiryStats,
    blogStats,
    testimonialStats,
  ] = await Promise.all([
    Project.aggregate([
      {
        $group: {
          _id: null,
          totalProjects: { $sum: 1 },
          publishedProjects: {
            $sum: { $cond: [{ $eq: ['$publicationStatus', 'published'] }, 1, 0] },
          },
          featuredProjects: {
            $sum: { $cond: [{ $eq: ['$isFeatured', true] }, 1, 0] },
          },
        },
      },
    ]),
    Service.aggregate([
      {
        $group: {
          _id: null,
          totalServices: { $sum: 1 },
          activeServices: {
            $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] },
          },
        },
      },
    ]),
    Client.countDocuments(),
    Booking.aggregate([
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          pendingBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
          },
          approvedBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] },
          },
          rejectedBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] },
          },
          completedBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
        },
      },
    ]),
    Enquiry.aggregate([
      {
        $group: {
          _id: null,
          totalEnquiries: { $sum: 1 },
          newEnquiries: {
            $sum: { $cond: [{ $eq: ['$status', 'New'] }, 1, 0] },
          },
          convertedEnquiries: {
            $sum: { $cond: [{ $eq: ['$status', 'Converted'] }, 1, 0] },
          },
        },
      },
    ]),
    Blog.aggregate([
      {
        $group: {
          _id: null,
          totalBlogs: { $sum: 1 },
          publishedBlogs: {
            $sum: { $cond: [{ $eq: ['$publicationStatus', 'published'] }, 1, 0] },
          },
        },
      },
    ]),
    Testimonial.aggregate([
      {
        $group: {
          _id: null,
          totalTestimonials: { $sum: 1 },
          approvedTestimonials: {
            $sum: { $cond: [{ $eq: ['$approvalStatus', 'approved'] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const projects = projectStats[0] || { totalProjects: 0, publishedProjects: 0, featuredProjects: 0 };
  const services = serviceStats[0] || { totalServices: 0, activeServices: 0 };
  const bookings = bookingStats[0] || {
    totalBookings: 0,
    pendingBookings: 0,
    approvedBookings: 0,
    rejectedBookings: 0,
    completedBookings: 0,
  };
  const enquiries = enquiryStats[0] || {
    totalEnquiries: 0,
    newEnquiries: 0,
    convertedEnquiries: 0,
  };
  const blogs = blogStats[0] || { totalBlogs: 0, publishedBlogs: 0 };
  const testimonials = testimonialStats[0] || { totalTestimonials: 0, approvedTestimonials: 0 };

  return sendResponse(res, 200, 'Dashboard overview fetched successfully', {
    totalProjects: projects.totalProjects,
    publishedProjects: projects.publishedProjects,
    featuredProjects: projects.featuredProjects,
    totalServices: services.totalServices,
    activeServices: services.activeServices,
    totalClients,
    totalBookings: bookings.totalBookings,
    pendingBookings: bookings.pendingBookings,
    approvedBookings: bookings.approvedBookings,
    rejectedBookings: bookings.rejectedBookings,
    completedBookings: bookings.completedBookings,
    totalEnquiries: enquiries.totalEnquiries,
    newEnquiries: enquiries.newEnquiries,
    convertedEnquiries: enquiries.convertedEnquiries,
    totalBlogs: blogs.totalBlogs,
    publishedBlogs: blogs.publishedBlogs,
    totalTestimonials: testimonials.totalTestimonials,
    approvedTestimonials: testimonials.approvedTestimonials,
  });
});

/**
 * GET /api/v1/dashboard/analytics
 */
export const getAnalytics = asyncHandler(async (req, res) => {
  const months = Math.min(24, Math.max(1, Number.parseInt(req.query.months || '12', 10) || 12));
  const sinceDate = new Date();
  sinceDate.setUTCMonth(sinceDate.getUTCMonth() - months + 1);
  sinceDate.setUTCDate(1);
  sinceDate.setUTCHours(0, 0, 0, 0);

  const [monthlyBookings, monthlyEnquiries, projectsByCategory, enquiriesByService] = await Promise.all([
    Booking.aggregate([
      { $match: { createdAt: { $gte: sinceDate } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          period: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              {
                $cond: [
                  { $lt: ['$_id.month', 10] },
                  { $concat: ['0', { $toString: '$_id.month' }] },
                  { $toString: '$_id.month' },
                ],
              },
            ],
          },
          total: 1,
          pending: 1,
          approved: 1,
          rejected: 1,
          completed: 1,
        },
      },
    ]),
    Enquiry.aggregate([
      { $match: { createdAt: { $gte: sinceDate } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: 1 },
          newCount: { $sum: { $cond: [{ $eq: ['$status', 'New'] }, 1, 0] } },
          converted: { $sum: { $cond: [{ $eq: ['$status', 'Converted'] }, 1, 0] } },
          closed: { $sum: { $cond: [{ $eq: ['$status', 'Closed'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          period: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              {
                $cond: [
                  { $lt: ['$_id.month', 10] },
                  { $concat: ['0', { $toString: '$_id.month' }] },
                  { $toString: '$_id.month' },
                ],
              },
            ],
          },
          total: 1,
          new: '$newCount',
          converted: 1,
          closed: 1,
        },
      },
    ]),
    Project.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          published: {
            $sum: { $cond: [{ $eq: ['$publicationStatus', 'published'] }, 1, 0] },
          },
        },
      },
      { $project: { _id: 0, category: '$_id', count: 1, published: 1 } },
    ]),
    Enquiry.aggregate([
      {
        $group: {
          _id: '$serviceCategory',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $project: { _id: 0, serviceCategory: '$_id', count: 1 } },
    ]),
  ]);

  return sendResponse(res, 200, 'Dashboard analytics fetched successfully', {
    monthlyBookings,
    monthlyEnquiries,
    projectsByCategory,
    enquiriesByService,
  });
});

/**
 * GET /api/v1/dashboard/recent-activity
 */
export const getRecentActivity = asyncHandler(async (req, res) => {
  const limit = Math.min(25, Math.max(1, Number.parseInt(req.query.limit || '10', 10) || 10));

  const [recentBookings, recentEnquiries, recentProjects] = await Promise.all([
    Booking.find()
      .select('referenceNumber fullName serviceName preferredDate preferredTime status createdAt')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean(),
    Enquiry.find()
      .select('referenceNumber fullName subject serviceCategory status createdAt')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean(),
    Project.find()
      .select('title slug category publicationStatus updatedAt')
      .sort({ updatedAt: -1 })
      .limit(limit)
      .lean(),
  ]);

  return sendResponse(res, 200, 'Recent activity fetched successfully', {
    recentBookings,
    recentEnquiries,
    recentProjects,
  });
});
