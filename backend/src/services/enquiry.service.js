import Admin from '../models/Admin.js';
import Enquiry from '../models/Enquiry.js';
import ApiError from '../utils/ApiError.js';
import generateReference from '../utils/generateReference.js';
import { upsertClientFromSubmission } from './client.service.js';
import { notifyEnquirySubmitted } from './notification.service.js';

export const createEnquiry = async (payload, userId = null) => {
  const enquiry = new Enquiry({
    referenceNumber: generateReference('ENQ'),
    user: userId || null,
    fullName: payload.fullName,
    email: payload.email,
    phone: payload.phone,
    subject: payload.subject,
    serviceCategory: payload.serviceCategory,
    projectType: payload.projectType || '',
    projectLocation: payload.projectLocation,
    projectDescription: payload.projectDescription,
    budgetRange: payload.budgetRange || '',
    preferredStartDate: payload.preferredStartDate || '',
    preferredContactMethod: payload.preferredContactMethod || 'Email',
    status: 'New',
  });

  const client = await upsertClientFromSubmission({
    fullName: enquiry.fullName,
    email: enquiry.email,
    phone: enquiry.phone,
    address: enquiry.projectLocation,
    enquiryId: enquiry._id,
  });

  enquiry.client = client._id;
  await enquiry.save();

  const notifications = await notifyEnquirySubmitted(enquiry);

  return { enquiry, notifications };
};

export const updateEnquiryStatus = async (enquiryId, payload, currentAdminId) => {
  const enquiry = await Enquiry.findById(enquiryId);
  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found.');
  }

  if (payload.status) {
    enquiry.status = payload.status;
  }

  if (payload.assignedTo) {
    let assigneeAdmin = null;
    if (payload.assignedTo.adminId) {
      assigneeAdmin = await Admin.findById(payload.assignedTo.adminId).select('name email status');
      if (!assigneeAdmin) {
        throw new ApiError(404, 'Assigned team member account not found.');
      }
    }

    enquiry.assignedTo = {
      admin: assigneeAdmin?._id || null,
      assigneeName: payload.assignedTo.assigneeName || assigneeAdmin?.name || '',
      assigneeEmail: payload.assignedTo.assigneeEmail || assigneeAdmin?.email || '',
      assignedAt: new Date(),
    };
  }

  if (payload.responseMessage) {
    enquiry.responses.push({
      message: payload.responseMessage.trim(),
      channel: payload.responseChannel || 'Email',
      respondedBy: currentAdminId,
      respondedAt: new Date(),
    });
  }

  await enquiry.save();
  return enquiry;
};

export const addEnquiryNote = async (enquiryId, note, adminId) => {
  const enquiry = await Enquiry.findById(enquiryId);
  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found.');
  }

  enquiry.internalNotes.push({
    note: note.trim(),
    addedBy: adminId,
    createdAt: new Date(),
  });

  await enquiry.save();
  return enquiry;
};
