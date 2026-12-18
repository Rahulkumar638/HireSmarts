
import {
  createHttpError
} from "../utils/routeUtils.js";

export const notFound = (req, res, next) => {
  const error = createHttpError(
    404,
    "Route not found"
  );

  next(error);
};
