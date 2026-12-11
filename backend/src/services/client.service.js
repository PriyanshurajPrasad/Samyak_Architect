import Client from '../models/Client.js';

export const normalizePhone = (phone = '') => String(phone).replace(/[^\d+]/g, '').trim();

/**
 * Create or update a client record from a booking or enquiry, avoiding duplicates
 * using normalized email and normalized phone matching.
 */
export const upsertClientFromSubmission = async ({
  fullName,
  email,
  phone,
  address = '',
  bookingId = null,
  enquiryId = null,
}) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedPhone = normalizePhone(phone);

  const matchConditions = [{ email: normalizedEmail }];
  if (normalizedPhone.length >= 7) {
    matchConditions.push({ normalizedPhone });
  }

  let client = await Client.findOne({ $or: matchConditions });

  if (!client) {
    client = new Client({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      normalizedPhone,
      address: address.trim(),
      enquiries: enquiryId ? [enquiryId] : [],
      bookings: bookingId ? [bookingId] : [],
      status: 'lead',
    });
    await client.save();
    return client;
  }

  if (fullName && !client.fullName) {
    client.fullName = fullName.trim();
  }
  if (address && !client.address) {
    client.address = address.trim();
  }
  if (phone && !client.phone) {
    client.phone = phone.trim();
    client.normalizedPhone = normalizedPhone;
  }

  if (bookingId && !client.bookings.some((id) => id.toString() === bookingId.toString())) {
    client.bookings.push(bookingId);
  }
  if (enquiryId && !client.enquiries.some((id) => id.toString() === enquiryId.toString())) {
    client.enquiries.push(enquiryId);
  }

  await client.save();
  return client;
};
