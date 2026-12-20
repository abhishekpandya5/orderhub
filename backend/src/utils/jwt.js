import jwt from "jsonwebtoken";

import { jwtSecret } from "../config/env.js";

const secret = Buffer.from(jwtSecret, "hex");

export function generateAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user.id)
    },
    secret,
    {
      algorithm: "HS256",
      expiresIn: "30m",
      issuer: "orderhub-api",
      audience: "orderhub-client"
    }
  );
}

export function verifyAccessToken(token) {
  const payload = jwt.verify(token, secret, {
    algorithms: ["HS256"],
    issuer: "orderhub-api",
    audience: "orderhub-client"
  });

  if (
    typeof payload !== "object" ||
    typeof payload.sub !== "string" ||
    !/^[1-9]\d*$/.test(payload.sub) ||
    !Number.isInteger(payload.exp)
  ) {
    throw new Error("Invalid token");
  }

  const userId = Number(payload.sub);

  if (!Number.isSafeInteger(userId) || userId > 2147483647) {
    throw new Error("Invalid user ID");
  }

  return userId;
}
