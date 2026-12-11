import NewsletterSubscriber from '../models/NewsletterSubscriber.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';

/**
 * POST /api/v1/newsletter/subscribe (Public)
 */
export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const normalizedEmail = String(req.body?.email || '').trim().toLowerCase();
  const source = String(req.body?.source || 'journal').trim().slice(0, 60) || 'journal';

  if (!normalizedEmail) {
    throw new ApiError(422, 'Email address is required.');
  }

  const existing = await NewsletterSubscriber.findOne({ email: normalizedEmail });
  if (existing) {
    if (existing.status === 'subscribed') {
      return sendResponse(res, 200, 'This email is already subscribed to The Journal Dispatch.', {
        subscriber: {
          id: existing._id,
          email: existing.email,
          status: existing.status,
          subscribedAt: existing.subscribedAt,
        },
        alreadySubscribed: true,
      });
    }

    existing.status = 'subscribed';
    existing.source = source;
    existing.subscribedAt = new Date();
    await existing.save();

    return sendResponse(res, 200, 'Subscription reactivated successfully.', {
      subscriber: {
        id: existing._id,
        email: existing.email,
        status: existing.status,
        subscribedAt: existing.subscribedAt,
      },
      alreadySubscribed: false,
    });
  }

  const subscriber = await NewsletterSubscriber.create({
    email: normalizedEmail,
    source,
    status: 'subscribed',
    subscribedAt: new Date(),
  });

  return sendResponse(res, 201, 'Subscribed to The Journal Dispatch successfully.', {
    subscriber: {
      id: subscriber._id,
      email: subscriber.email,
      status: subscriber.status,
      subscribedAt: subscriber.subscribedAt,
    },
    alreadySubscribed: false,
  });
});

/**
 * GET /api/v1/newsletter (Admin)
 */
export const getNewsletterSubscribers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 25 });

  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }

  const [subscribers, total] = await Promise.all([
    NewsletterSubscriber.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    NewsletterSubscriber.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Newsletter subscribers fetched successfully',
    subscribers,
    buildPagination(total, page, limit)
  );
});
