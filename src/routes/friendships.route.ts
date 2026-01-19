import { Router } from "express";

import { FriendshipsController } from "../controllers/friendships.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
const c = new FriendshipsController();

router.post("/requests", authMiddleware, asyncHandler(c.sendRequest));
router.get("/requests/incoming", authMiddleware, asyncHandler(c.incoming));
router.get("/requests/outgoing", authMiddleware, asyncHandler(c.outgoing));

router.post("/requests/:id/accept", authMiddleware, asyncHandler(c.accept));
router.post("/requests/:id/decline", authMiddleware, asyncHandler(c.decline));

router.get("/", authMiddleware, asyncHandler(c.friends));

export default router;
