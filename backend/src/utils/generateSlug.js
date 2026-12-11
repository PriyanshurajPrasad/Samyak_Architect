import slugify from 'slugify';

/**
 * Generate a URL-safe slug from text.
 * @param {string} text
 * @returns {string}
 */
export const toSlug = (text) => {
  return slugify(String(text || ''), {
    lower: true,
    strict: true,
    trim: true,
  });
};

/**
 * Generate a unique slug against a Mongoose model.
 * @param {import('mongoose').Model} Model Mongoose model with a `slug` field
 * @param {string} sourceText Text to slugify (e.g., title or name)
 * @param {string|import('mongoose').Types.ObjectId|null} excludeId Optional document ID to exclude on update
 * @returns {Promise<string>}
 */
export const generateUniqueSlug = async (Model, sourceText, excludeId = null) => {
  const baseSlug = toSlug(sourceText) || `item-${Date.now()}`;
  let candidate = baseSlug;
  let counter = 2;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Model.exists(query);
    if (!existing) {
      return candidate;
    }
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
};

export default generateUniqueSlug;
