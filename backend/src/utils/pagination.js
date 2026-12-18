
import {
  createHttpError
} from "./routeUtils.js";

export const paginate = (items, page, limit) => {
  const totalItems = items.length;

  const totalPages = Math.ceil(
    totalItems / limit
  );

  const offset = (page - 1) * limit;

  if (
    !Number.isSafeInteger(offset) ||
    !Number.isSafeInteger(offset + limit)
  ) {
    throw createHttpError(
      400,
      "Page is too large"
    );
  }

  const data = items.slice(
    offset,
    offset + limit
  );

  const hasNextPage = page < totalPages;

  const hasPreviousPage =
    page > 1 && totalPages > 0;

  return {
    data,

    pagination: {
      page,
      limit,
      totalItems,
      totalPages,

      hasNextPage,
      hasPreviousPage,

      // NEW
      nextPage: hasNextPage
        ? page + 1
        : null,

      previousPage: hasPreviousPage
        ? Math.min(page - 1, totalPages)
        : null
    }
  };
};
