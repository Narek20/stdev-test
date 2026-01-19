import type { NextFunction, Response } from "express";

import type { AuthedRequest } from "../types/middleware.type";
import { verifyAccessToken } from "../utils/jwt";

export function authMiddleware(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ message: "Unauthorized" });

  const token = header.slice("Bearer ".length).trim();
  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub };
    next();
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
}
