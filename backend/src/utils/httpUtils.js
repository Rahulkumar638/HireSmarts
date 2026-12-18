
export const sendJSON = (res, statusCode, data) => {
  res.statusCode = statusCode;

  res.setHeader(
    "Content-Type",
    "application/json; charset=utf-8"
  );

  res.end(JSON.stringify(data));
};

export const readJSONBody = async (req) => {
  const contentType = req.headers["content-type"]
    ?.split(";")[0].trim().toLowerCase();

  if (contentType !== "application/json") {
    const error = new Error(
      "Content-Type must be application/json"
    );

    error.statusCode = 415;
    throw error;
  }

  const chunks = [];
  let size = 0;
  const maxSize = 1024 * 1024;
  let tooLarge = false;

  for await (const chunk of req) {
    size += chunk.length;

    if (size > maxSize) {
      tooLarge = true;
    }

    if (!tooLarge) {
      chunks.push(chunk);
    }
  }

  if (tooLarge) {
    const error = new Error("Request body too large");

    error.statusCode = 413;
    throw error;
  }

  const body = Buffer.concat(chunks).toString("utf8");

  try {
    return JSON.parse(body);
  } catch {
    const error = new Error("Invalid JSON body");

    error.statusCode = 400;
    throw error;
  }
};
