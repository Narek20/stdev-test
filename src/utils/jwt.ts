import jwt from "jsonwebtoken";

import env from "../environment/env";

export type AccessTokenPayload = {
  sub: string; // userId
};

export function signAccessToken(userId: string) {
  const payload: AccessTokenPayload = { sub: userId };
  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn,
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.jwtAccessSecret) as AccessTokenPayload;
}
