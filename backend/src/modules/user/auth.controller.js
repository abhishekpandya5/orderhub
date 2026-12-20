import * as authService from "./auth.service.js";

export async function register(req, res) {
  const user = await authService.register(req.validated.body);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user
  });
}

export async function login(req, res) {
  const result = await authService.login(req.validated.body);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result
  });
}

export async function getMe(req, res) {
  res.status(200).json({
    success: true,
    data: req.user
  });
}
