import { Router } from "express";

import { AuthController } from "../controllers/auth.controller";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
const c = new AuthController();

router.post("/register", asyncHandler(c.register));
router.post("/login", asyncHandler(c.login));

export default router;
