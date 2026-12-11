/**
 * Parse pagination and sorting options from query parameters.
 * @param {object} query Express req.query
 * @param {object} options Defaults and allowlist
 * @returns {{ page: number, limit: number, skip: number, sort: object }}
 */
export const parsePagination = (
  query = {},
  {
    defaultLimit = 10,
    maxLimit = 100,
    defaultSort = '-createdAt',
    allowedSortFields = ['createdAt', 'updatedAt', 'title', 'name', 'publishedAt', 'preferredDate', 'completionYear', 'rating'],
  } = {}
) => {
  const rawPage = Number.parseInt(query.page, 10);
  const rawLimit = Number.parseInt(query.limit, 10);

  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, maxLimit) : defaultLimit;
  const skip = (page - 1) * limit;

  const sortParam = typeof query.sort === 'string' && query.sort.trim() ? query.sort.trim() : defaultSort;
  const sort = {};

  for (const fieldToken of sortParam.split(',')) {
    const trimmed = fieldToken.trim();
    if (!trimmed) continue;
    const isDesc = trimmed.startsWith('-');
    const fieldName = isDesc ? trimmed.slice(1) : trimmed;
    if (allowedSortFields.includes(fieldName)) {
      sort[fieldName] = isDesc ? -1 : 1;
    }
  }

  if (Object.keys(sort).length === 0) {
    sort.createdAt = -1;
  }

  return { page, limit, skip, sort };
};

/**
 * Build standardized pagination metadata object.
 */
export const buildPagination = (total, page, limit) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};
