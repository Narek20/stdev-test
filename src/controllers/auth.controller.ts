import type { NextFunction, Request, Response } from "express";

import { AuthService } from "../services/auth.service";
import { loginSchema, registerSchema } from "../validations/auth.validation";

export class AuthController {
  constructor(private service = new AuthService()) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = registerSchema.parse(req.body);
      const user = await this.service.register(body);
      return res.status(201).json(user);
    } catch (e) {
      next(e);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = loginSchema.parse(req.body);
      const result = await this.service.login(body);
      return res.json(result);
    } catch (e) {
      next(e);
    }
  };
}
