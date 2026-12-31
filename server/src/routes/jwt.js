import { fromNodeHeaders } from "better-auth/node";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { auth } from "../lib/auth.js";
import { HttpError } from "../lib/http-error.js";
import { TOKEN_COOKIE } from "../middleware/verify-token.js";

const ONE_HOUR = 60 * 60;

const cookieOptions = {
  httpOnly: true,
  secure: config.isProduction,
  sameSite: "lax",
  path: "/api",
};

export const jwtRouter = Router();

// Trade a valid Better Auth session for a short-lived API token.
jwtRouter.post("/", async (req, res) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (!session) throw new HttpError(401, "Log in to continue.");

  const token = jwt.sign({ email: session.user.email }, config.jwtSecret, {
    expiresIn: ONE_HOUR,
  });
  res
    .cookie(TOKEN_COOKIE, token, { ...cookieOptions, maxAge: ONE_HOUR * 1000 })
    .json({ ok: true });
});

jwtRouter.delete("/", (req, res) => {
  res.clearCookie(TOKEN_COOKIE, cookieOptions).json({ ok: true });
});
