import type { NextFunction, Response } from "express";

import { UsersService } from "../services/users.service";
import type { AuthedRequest } from "../types/middleware.type";
import { usersSearchSchema } from "../validations/users.validation";

export class UsersController {
  constructor(private service = new UsersService()) {}

  search = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const q = usersSearchSchema.parse(req.query);
      const result = await this.service.search({
        ...q,
        excludeUserId: req.user?.id,
      });
      return res.json(result);
    } catch (e) {
      next(e);
    }
  };
}
