import crypto from 'crypto';

/**
 * Generate a collision-resistant human-readable reference code.
 * Example: BK-20261209-4F8A2C
 * @param {string} prefix Short uppercase prefix (e.g., 'BK', 'ENQ')
 * @returns {string}
 */
export const generateReference = (prefix = 'REF') => {
  const now = new Date();
  const datePart = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, '0'),
    String(now.getUTCDate()).padStart(2, '0'),
  ].join('');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix.toUpperCase()}-${datePart}-${randomPart}`;
};

export default generateReference;
