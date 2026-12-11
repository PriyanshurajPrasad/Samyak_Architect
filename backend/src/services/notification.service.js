import WebsiteSettings from '../models/WebsiteSettings.js';
import { sendTransactionalEmail } from './email.service.js';
import env from '../config/env.js';

const getStudioContext = async () => {
  const settings = await WebsiteSettings.findOne({ singletonKey: 'default' }).lean();
  return {
    companyName: settings?.companyName || 'Architecture & Interior Studio',
    adminEmail:
      process.env.ADMIN_NOTIFICATION_EMAIL ||
      settings?.contactEmail ||
      env.adminNotificationEmail ||
      process.env.ADMIN_EMAIL ||
      '',
  };
};

const formatDate = (dateValue) => {
  if (!dateValue) return '';
  return new Date(dateValue).toISOString().split('T')[0];
};

export const notifyBookingSubmitted = async (booking) => {
  const { companyName, adminEmail } = await getStudioContext();
  const formattedDate = formatDate(booking.preferredDate);

  const customerEmail = await sendTransactionalEmail({
    to: booking.email,
    subject: `Consultation Request Received (${booking.referenceNumber})`,
    templateName: 'bookingConfirmation.html',
    variables: {
      companyName,
      fullName: booking.fullName,
      referenceNumber: booking.referenceNumber,
      serviceName: booking.serviceName,
      projectType: booking.projectType,
      preferredDate: formattedDate,
      preferredTime: booking.preferredTime,
      meetingType: booking.meetingType,
    },
  });

  const adminNotification = adminEmail
    ? await sendTransactionalEmail({
        to: adminEmail,
        subject: `New Consultation Booking: ${booking.referenceNumber}`,
        templateName: 'adminNotification.html',
        variables: {
          companyName,
          eventTitle: 'New Consultation Booking Submitted',
          summary: `A new ${booking.meetingType} consultation request has been submitted and awaits review.`,
          referenceNumber: booking.referenceNumber,
          fullName: booking.fullName,
          email: booking.email,
          phone: booking.phone,
          topic: `${booking.serviceName} (${booking.projectType})`,
          scheduleOrLocation: `${formattedDate} at ${booking.preferredTime}`,
          details: booking.projectDescription,
        },
      })
    : { sent: false, error: 'Admin notification email is not configured' };

  return { customerEmail, adminNotification };
};

export const notifyBookingApproved = async (booking) => {
  const { companyName } = await getStudioContext();
  return sendTransactionalEmail({
    to: booking.email,
    subject: `Consultation Approved (${booking.referenceNumber})`,
    templateName: 'bookingApproved.html',
    variables: {
      companyName,
      fullName: booking.fullName,
      referenceNumber: booking.referenceNumber,
      serviceName: booking.serviceName,
      preferredDate: formatDate(booking.preferredDate),
      preferredTime: booking.preferredTime,
      meetingType: booking.meetingType,
      adminNotes: booking.adminNotes || 'We look forward to speaking with you.',
    },
  });
};

export const notifyBookingRejected = async (booking) => {
  const { companyName } = await getStudioContext();
  return sendTransactionalEmail({
    to: booking.email,
    subject: `Consultation Request Update (${booking.referenceNumber})`,
    templateName: 'bookingRejected.html',
    variables: {
      companyName,
      fullName: booking.fullName,
      referenceNumber: booking.referenceNumber,
      serviceName: booking.serviceName,
      preferredDate: formatDate(booking.preferredDate),
      preferredTime: booking.preferredTime,
      rejectionReason: booking.rejectionReason || booking.adminNotes || 'The requested slot is unavailable.',
    },
  });
};

export const notifyBookingRescheduled = async (booking) => {
  const { companyName } = await getStudioContext();
  return sendTransactionalEmail({
    to: booking.email,
    subject: `Consultation Rescheduled (${booking.referenceNumber})`,
    templateName: 'bookingRescheduled.html',
    variables: {
      companyName,
      fullName: booking.fullName,
      referenceNumber: booking.referenceNumber,
      serviceName: booking.serviceName,
      preferredDate: formatDate(booking.preferredDate),
      preferredTime: booking.preferredTime,
      meetingType: booking.meetingType,
      adminNotes: booking.adminNotes || 'Your schedule has been updated by our team.',
    },
  });
};

export const notifyEnquirySubmitted = async (enquiry) => {
  const { companyName, adminEmail } = await getStudioContext();

  const customerEmail = await sendTransactionalEmail({
    to: enquiry.email,
    subject: `Enquiry Received (${enquiry.referenceNumber})`,
    templateName: 'enquiryReceived.html',
    variables: {
      companyName,
      fullName: enquiry.fullName,
      referenceNumber: enquiry.referenceNumber,
      subject: enquiry.subject,
      serviceCategory: enquiry.serviceCategory,
      projectLocation: enquiry.projectLocation,
      preferredContactMethod: enquiry.preferredContactMethod,
    },
  });

  const adminNotification = adminEmail
    ? await sendTransactionalEmail({
        to: adminEmail,
        subject: `New Project Enquiry: ${enquiry.referenceNumber}`,
        templateName: 'adminNotification.html',
        variables: {
          companyName,
          eventTitle: 'New Customer Enquiry Received',
          summary: `Subject: ${enquiry.subject}`,
          referenceNumber: enquiry.referenceNumber,
          fullName: enquiry.fullName,
          email: enquiry.email,
          phone: enquiry.phone,
          topic: enquiry.serviceCategory,
          scheduleOrLocation: enquiry.projectLocation,
          details: enquiry.projectDescription,
        },
      })
    : { sent: false, error: 'Admin notification email is not configured' };

  return { customerEmail, adminNotification };
};
