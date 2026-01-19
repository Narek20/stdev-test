import cookieParser from "cookie-parser";
import fs from "fs";
import path from "path";
import YAML from "yaml";
import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";

import env from "./environment/env";
import { errorMiddleware } from "./middlewares/error.middleware";
import Router from "./middlewares/router.middleware";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.use(
    cors({
      origin: env.clientBaseUrl ? env.clientBaseUrl.split(",").map((s) => s.trim()) : true,
      credentials: true,
    }),
  );

  app.get("/health", (_req, res) => res.json({ ok: true }));

  const openapiPath = path.join(__dirname, "docs", "openapi.yaml");
  const openapiYaml = fs.readFileSync(openapiPath, "utf8");
  const openapiDoc = YAML.parse(openapiYaml);

  app.get("/api/openapi.json", (_req, res) => res.json(openapiDoc));
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapiDoc));

  app.use("/api", Router);

  // error handler
  app.use(errorMiddleware);

  return app;
}
