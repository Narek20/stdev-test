import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import type { HttpError } from "../types/http-error";

export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Validation error",
      details: err.flatten(),
    });
  }

  const e = err as HttpError;

  if (typeof e.status === "number") {
    return res.status(e.status).json({
      message: e.message ?? "Error",
    });
  }

  if (e.code === "23505") {
    return res.status(409).json({ message: "Conflict" });
  }

  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
}
