import fs from "fs";
import path from "path";

import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";

import env from "./environment/env";
import { errorMiddleware } from "./middlewares/error.middleware";
import Router from "./middlewares/router.middleware";

type JsonPrimitive = string | number | boolean | null;
type JsonValue = JsonPrimitive;
type JsonObject = Record<string, JsonValue>;

function isJsonObject(v: unknown): v is JsonObject {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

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

  const parsed: unknown = YAML.parse(openapiYaml);
  if (!isJsonObject(parsed)) {
    throw new Error("Invalid OpenAPI document: expected an object at root");
  }
  const openapiDoc: JsonObject = parsed;

  app.get("/api/openapi.json", (_req, res) => res.json(openapiDoc));

  app.use(
    "/api/docs",
    swaggerUi.serve,
    swaggerUi.setup(openapiDoc, {
      swaggerOptions: { url: "/api/openapi.json" },
    }),
  );

  app.use("/api", Router);

  // error handler
  app.use(errorMiddleware);

  return app;
}
