export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

// JavaScript's built-in Error class provides properties such as message, name and stack.

//Our custom class adds an HTTP status code.
