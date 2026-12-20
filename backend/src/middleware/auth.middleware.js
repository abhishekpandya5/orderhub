import { verifyAccessToken } from "../utils/jwt.js";

import * as userRepository from "../modules/user/user.repository.js";

import { AppError } from "../utils/AppError.js";

export async function authenticate(req, res, next) {
  const authorization = req.headers.authorization;

  res.set("WWW-Authenticate", "Bearer");

  const match = authorization?.match(/^Bearer (\S+)$/i);

  if (!match) {
    throw new AppError("Authentication required", 401);
  }

  const token = match[1];

  let userId;

  try {
    userId = verifyAccessToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  const user = await userRepository.findById(userId);

  if (!user || !user.is_active) {
    throw new AppError("Authentication required", 401);
  }

  res.removeHeader("WWW-Authenticate");

  req.user = user;

  next();
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      res.set("WWW-Authenticate", "Bearer");

      return next(new AppError("Authentication required", 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError("Access denied", 403));
    }

    next();
  };
}
