import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { HttpError } from "../lib/http-error.js";

export const TOKEN_COOKIE = "sportnest_token";

export function verifyToken(req, res, next) {
  try {
    const { email } = jwt.verify(req.cookies[TOKEN_COOKIE], config.jwtSecret, {
      algorithms: ["HS256"],
    });
    req.userEmail = email;
  } catch {
    throw new HttpError(401, "Log in to continue.");
  }
  next();
}
