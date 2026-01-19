import { createApp } from "./app";
import dataSource from "./database/dataSource";
import env from "./environment/env";

async function bootstrap() {
  await dataSource.initialize();

  const app = createApp();

  const server = app.listen(env.port, () => {
    console.log(`API listening on :${env.port} (${env.nodeEnv})`);
  });

  const shutdown = () => {
    server.close(() => {
      // Close DB pool (don’t re-initialize it)
      void dataSource.destroy().catch((e) => {
        console.error("Database destroy failed:", e);
      });

      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

bootstrap().catch((e) => {
  console.error("Failed to start:", e);
  process.exit(1);
});
