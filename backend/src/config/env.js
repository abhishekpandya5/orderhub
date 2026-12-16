const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid application port");
}

export const config = Object.freeze({
  port,
  host: process.env.HOST ?? "127.0.0.1",
  environment: process.env.NODE_ENV ?? "development"
});
