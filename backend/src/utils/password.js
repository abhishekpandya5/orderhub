import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);

const options = {
  N: 32768,
  r: 8,
  p: 3,
  maxmem: 64 * 1024 * 1024
};

export async function hashPassword(password) {
  const salt = randomBytes(16);

  const hash = await scryptAsync(password, salt, 64, options);

  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function verifyPassword(password, storedHash) {
  const [saltHex, hashHex] = storedHash.split(":");

  if (
    !/^[a-f0-9]{32}$/i.test(saltHex ?? "") ||
    !/^[a-f0-9]{128}$/i.test(hashHex ?? "")
  ) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");

  const originalHash = Buffer.from(hashHex, "hex");

  const newHash = await scryptAsync(password, salt, 64, options);

  return timingSafeEqual(originalHash, newHash);
}
