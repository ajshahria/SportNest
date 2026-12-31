import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { HttpError } from "../lib/http-error.js";

export const TOKEN_COOKIE = "sportnest_token";

export function verifyToken(req, res, next) {
  try {
    const { email, demo_expires_at } = jwt.verify(req.cookies[TOKEN_COOKIE], config.jwtSecret, {
      algorithms: ["HS256"],
    });
    req.userEmail = email;
    // Only set for demo accounts: the marks that everything they save must carry.
    if (demo_expires_at) {
      req.demo = { demo_user: email, demo_expires_at: new Date(demo_expires_at) };
    }
  } catch {
    throw new HttpError(401, "Log in to continue.");
  }
  next();
}
