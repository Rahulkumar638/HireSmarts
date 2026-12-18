
import {
  APP_NAME,
  PORT,
  NODE_ENV
} from "./config/env.js";

import app from "./app.js";

app.listen(PORT, "127.0.0.1", () => {
  console.log(
    `${APP_NAME} server running at http://localhost:${PORT}`
  );

  console.log(`Environment: ${NODE_ENV}`);
});
