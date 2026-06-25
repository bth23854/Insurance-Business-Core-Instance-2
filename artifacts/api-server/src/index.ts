import { app } from "./app.js";
import { logger } from "./lib/logger.js";

const PORT = parseInt(process.env.PORT ?? "8080");

app.listen(PORT, () => {
  logger.info({ port: PORT }, "InsuranceCore API démarrée");
});
