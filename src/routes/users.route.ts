import { Router } from "express";

import { UsersController } from "../controllers/users.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
const c = new UsersController();

router.get("/search", authMiddleware, asyncHandler(c.search));

export default router;
