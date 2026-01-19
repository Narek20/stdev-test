import express from "express";

import env from "../environment/env";
import AuthRouter from "../routes/auth.route";
import FriendShipsRouter from "../routes/friendships.route";
import UsersRouter from "../routes/users.route";

const router = express.Router();

router.use((req, _, next) => {
  if (!env.isProduction) {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  }
  next();
});
const routers = [
  { segment: "/auth", router: AuthRouter },
  {
    segment: "/users",
    router: UsersRouter,
  },
  {
    segment: "/friendships",
    router: FriendShipsRouter,
  },
];

routers.forEach((elem) => {
  router.use(elem.segment, elem.router);
});

export default router;
