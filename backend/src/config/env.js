const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid application port");
}

export const config = Object.freeze({
  port,
  host: process.env.HOST ?? "127.0.0.1",
  environment: process.env.NODE_ENV ?? "development"
});

export const jwtSecret = process.env.JWT_SECRET;

if (!/^[a-fA-F0-9]{64}$/.test(jwtSecret ?? "")) {
  throw new Error("Invalid JWT_SECRET");
}
