import Client from '../models/Client.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import { normalizePhone } from '../services/client.service.js';

/**
 * GET /api/v1/clients (Admin)
 */
export const getClients = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parsePagination(req.query, {
    defaultLimit: 15,
    defaultSort: '-createdAt',
  });

  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.query.search && String(req.query.search).trim()) {
    const regex = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { fullName: regex },
      { email: regex },
      { phone: regex },
      { address: regex },
      { company: regex },
    ];
  }

  const [clients, total] = await Promise.all([
    Client.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Client.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Clients fetched successfully',
    clients,
    buildPagination(total, page, limit)
  );
});

/**
 * GET /api/v1/clients/:id (Admin)
 */
export const getClientById = asyncHandler(async (req, res) => {
  const client = await Client.findById(req.params.id)
    .populate('bookings', 'referenceNumber serviceName preferredDate preferredTime status meetingType createdAt')
    .populate('enquiries', 'referenceNumber subject serviceCategory status createdAt')
    .populate('notes.addedBy', 'name email')
    .lean();

  if (!client) {
    throw new ApiError(404, 'Client not found.');
  }

  return sendResponse(res, 200, 'Client fetched successfully', client);
});

/**
 * PATCH /api/v1/clients/:id (Admin)
 */
export const updateClient = asyncHandler(async (req, res) => {
  const client = await Client.findById(req.params.id);
  if (!client) {
    throw new ApiError(404, 'Client not found.');
  }

  const fields = ['fullName', 'email', 'phone', 'address', 'company', 'status'];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      client[field] = req.body[field];
    }
  }
  if (req.body.phone !== undefined) {
    client.normalizedPhone = normalizePhone(req.body.phone);
  }
  if (req.body.note) {
    client.notes.push({
      content: req.body.note,
      addedBy: req.admin._id,
      createdAt: new Date(),
    });
  }

  await client.save();
  return sendResponse(res, 200, 'Client updated successfully', client);
});

/**
 * DELETE /api/v1/clients/:id (Admin)
 */
export const deleteClient = asyncHandler(async (req, res) => {
  const client = await Client.findById(req.params.id);
  if (!client) {
    throw new ApiError(404, 'Client not found.');
  }

  await client.deleteOne();
  return sendResponse(res, 200, 'Client deleted successfully', { id: req.params.id });
});
