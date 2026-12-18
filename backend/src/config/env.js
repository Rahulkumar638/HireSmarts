
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

// Load environment variables
dotenv.config({
  path: fileURLToPath(
    new URL("../../.env", import.meta.url)
  )
});

const APP_NAME =
  process.env.APP_NAME?.trim() || "HireSmarts";

const PORT = Number(process.env.PORT ?? 3000);

const NODE_ENV =
  process.env.NODE_ENV ?? "development";

// Validate port configuration
if (
  !Number.isInteger(PORT) ||
  PORT < 1 ||
  PORT > 65535
) {
  throw new Error("Invalid PORT configuration");
}

export { APP_NAME, PORT, NODE_ENV };
