import * as userRepository from "./user.repository.js";

import {
  hashPassword,
  verifyPassword
} from "../../utils/password.js";

import {
  generateAccessToken
} from "../../utils/jwt.js";

import { AppError } from "../../utils/AppError.js";

const DUMMY_HASH =
  `${"0".repeat(32)}:${"0".repeat(128)}`;


// Register
export async function register(data) {
  const passwordHash = await hashPassword(
    data.password
  );

  const user = await userRepository.create({
    name: data.name,
    email: data.email,
    passwordHash: passwordHash
  });

  return user;
}


// Login
export async function login(data) {
  const user = await userRepository.findByEmail(
    data.email
  );

  const isPasswordCorrect = await verifyPassword(
    data.password,
    user?.password_hash ?? DUMMY_HASH
  );

  if (
    !user ||
    !isPasswordCorrect ||
    !user.is_active
  ) {
    throw new AppError(
      "Invalid email or password",
      401
    );
  }

  const accessToken = generateAccessToken(user);

  return {
    accessToken: accessToken,

    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
}