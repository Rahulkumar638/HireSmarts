
import {
  createHttpError
} from "./routeUtils.js";

export const paginate = (items, page, limit) => {
  const totalItems = items.length;

  const totalPages = Math.ceil(
    totalItems / limit
  );

  const offset = (page - 1) * limit;

  if (!Number.isSafeInteger(offset)) {
    throw createHttpError(400, "Page is too large");
  }

  const data = items.slice(
    offset,
    offset + limit
  );

  return {
    data,

    pagination: {
      page,
      limit,
      totalItems,
      totalPages,

      hasNextPage: page < totalPages,

      hasPreviousPage:
        page > 1 && totalPages > 0
    }
  };
};
